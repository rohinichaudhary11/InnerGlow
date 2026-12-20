"""Private, authenticated journal CRUD and model-backed reflection."""

import logging
from datetime import datetime, timezone
from typing import Dict, List

from bson import ObjectId
from pymongo import ReturnDocument
from fastapi import APIRouter, Depends, HTTPException, Query, status
from starlette.concurrency import run_in_threadpool

import src.api.state as state
from src.api.deps import get_current_user
from src.api.schemas import JournalEntry, JournalInsight, UserPublic
from src.db import get_db

logger = logging.getLogger("innerglow_api")
router = APIRouter(prefix="/api", tags=["Journal"])
JOURNAL_ENTRIES = []  # kept for backwards-compatible imports in analytics


def _public(doc: Dict[str, object]) -> Dict[str, object]:
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id", doc.get("id", "")))
    doc.pop("user_id", None)
    return doc


async def _entries(user_id: str, limit: int = 100) -> List[Dict[str, object]]:
    docs = await get_db()["journal_entries"].find({"user_id": user_id}).sort("created_at", -1).limit(limit).to_list(length=limit)
    return docs


def _insight(entries: List[Dict[str, object]]) -> JournalInsight:
    emotions: List[str] = []
    confidences: List[float] = []
    for entry in entries:
        if state.model_loaded and state.classifier is not None:
            try:
                prediction = state.classifier.predict(str(entry.get("content", "")), return_probs=False)
                emotions.append(prediction["emotion"])
                confidences.append(float(prediction["confidence"]))
            except Exception as exc:
                logger.warning("Journal emotion analysis failed: %s", exc)
    counts: Dict[str, int] = {}
    for emotion in emotions:
        counts[emotion] = counts.get(emotion, 0) + 1
    dominant = max(counts, key=counts.get) if counts else "mixed"
    confidence = sum(confidences) / len(confidences) if confidences else 0.0
    patterns: List[str] = []
    if dominant in {"sadness", "fear", "anxious"}:
        patterns.append("Your recent writing includes moments of worry or lower mood. Gentle routines may help.")
    if dominant == "joy":
        patterns.append("Joy appears often in your writing. Notice what supports those moments.")
    return JournalInsight(
        dominant_emotions=list(counts) or ["mixed"],
        summary=f"Your recent entries have a mostly {dominant} emotional tone. This is an estimate, not a diagnosis.",
        patterns=patterns,
        timeframe="across your saved entries",
    )


@router.get("/journal/entries")
async def list_journal_entries(
    current_user: UserPublic = Depends(get_current_user),
    search: str = Query("", max_length=120),
    limit: int = Query(100, ge=1, le=500),
):
    query: Dict[str, object] = {"user_id": current_user.id}
    if search.strip():
        query["$or"] = [{"title": {"$regex": search.strip(), "$options": "i"}}, {"content": {"$regex": search.strip(), "$options": "i"}}]
    try:
        docs = await get_db()["journal_entries"].find(query).sort("created_at", -1).limit(limit).to_list(length=limit)
        return {"items": [_public(doc) for doc in docs], "count": len(docs)}
    except Exception as exc:
        logger.error("Failed to load journal entries: %s", exc)
        raise HTTPException(status_code=503, detail="Unable to load your journal right now.")


@router.post("/journal", status_code=status.HTTP_201_CREATED)
async def save_journal(entry: JournalEntry, current_user: UserPublic = Depends(get_current_user)):
    now = datetime.now(timezone.utc)
    document = entry.model_dump(exclude={"id", "user_id"})
    document.update({"user_id": current_user.id, "created_at": entry.created_at or now, "updated_at": now})
    try:
        result = await get_db()["journal_entries"].insert_one(document)
        document["_id"] = result.inserted_id
        all_entries = await _entries(current_user.id)
        insight = await run_in_threadpool(_insight, all_entries)
        return {**insight.model_dump(), "entry": _public(document)}
    except Exception as exc:
        logger.error("Failed to save journal entry: %s", exc)
        raise HTTPException(status_code=503, detail="Unable to save your journal entry right now.")


@router.patch("/journal/{entry_id}")
async def update_journal(entry_id: str, entry: JournalEntry, current_user: UserPublic = Depends(get_current_user)):
    if not ObjectId.is_valid(entry_id):
        raise HTTPException(status_code=404, detail="Journal entry not found.")
    update = entry.model_dump(exclude={"id", "user_id", "created_at", "updated_at"})
    update["updated_at"] = datetime.now(timezone.utc)
    result = await get_db()["journal_entries"].find_one_and_update(
        {"_id": ObjectId(entry_id), "user_id": current_user.id}, {"$set": update}, return_document=ReturnDocument.AFTER
    )
    if not result:
        raise HTTPException(status_code=404, detail="Journal entry not found.")
    return _public(result)


@router.delete("/journal/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_journal(entry_id: str, current_user: UserPublic = Depends(get_current_user)):
    if not ObjectId.is_valid(entry_id):
        raise HTTPException(status_code=404, detail="Journal entry not found.")
    result = await get_db()["journal_entries"].delete_one({"_id": ObjectId(entry_id), "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Journal entry not found.")
