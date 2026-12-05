"""Authenticated mood tracking endpoints."""

import logging
from datetime import datetime, timedelta, timezone
from typing import Dict, Optional

from bson import ObjectId
from pymongo import ReturnDocument
from fastapi import APIRouter, Depends, HTTPException, Query, status

from src.api.deps import get_current_user
from src.api.schemas import MoodLog, UserPublic
from src.db import get_db

logger = logging.getLogger("innerglow_api")
router = APIRouter(prefix="/api", tags=["Mood"])
MOOD_LOGS = []  # kept for backwards-compatible imports in analytics


def _public(doc: Dict[str, object]) -> Dict[str, object]:
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id", doc.get("id", "")))
    doc.pop("user_id", None)
    return doc


@router.post("/mood-log", status_code=status.HTTP_201_CREATED)
async def log_mood(entry: MoodLog, current_user: UserPublic = Depends(get_current_user)):
    now = datetime.now(timezone.utc)
    document = entry.model_dump(exclude={"id", "user_id"})
    document.update({"user_id": current_user.id, "created_at": entry.created_at or now, "updated_at": now})
    try:
        result = await get_db()["mood_logs"].insert_one(document)
        document["_id"] = result.inserted_id
        return _public(document)
    except Exception as exc:
        logger.error("Failed to save mood entry: %s", exc)
        raise HTTPException(status_code=503, detail="Unable to save your mood entry right now.")


@router.get("/mood-log")
async def get_mood_logs(
    current_user: UserPublic = Depends(get_current_user),
    limit: int = Query(100, ge=1, le=500),
    period: Optional[str] = None,
):
    since = None
    if (period or "").lower() in {"week", "weekly", "7d", "7days"}:
        since = datetime.now(timezone.utc) - timedelta(days=7)
    elif (period or "").lower() in {"month", "monthly", "30d", "30days"}:
        since = datetime.now(timezone.utc) - timedelta(days=30)
    query: Dict[str, object] = {"user_id": current_user.id}
    if since:
        query["created_at"] = {"$gte": since}
    try:
        docs = await get_db()["mood_logs"].find(query).sort("created_at", -1).limit(limit).to_list(length=limit)
        items = [_public(doc) for doc in docs]
        return {"items": items, "count": len(items)}
    except Exception as exc:
        logger.error("Failed to read mood entries: %s", exc)
        raise HTTPException(status_code=503, detail="Unable to load your mood history right now.")


@router.patch("/mood-log/{entry_id}")
async def update_mood(entry_id: str, entry: MoodLog, current_user: UserPublic = Depends(get_current_user)):
    if not ObjectId.is_valid(entry_id):
        raise HTTPException(status_code=404, detail="Mood entry not found.")
    update = entry.model_dump(exclude={"id", "user_id", "created_at", "updated_at"})
    update["updated_at"] = datetime.now(timezone.utc)
    result = await get_db()["mood_logs"].find_one_and_update(
        {"_id": ObjectId(entry_id), "user_id": current_user.id}, {"$set": update}, return_document=ReturnDocument.AFTER
    )
    if not result:
        raise HTTPException(status_code=404, detail="Mood entry not found.")
    return _public(result)


@router.delete("/mood-log/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_mood(entry_id: str, current_user: UserPublic = Depends(get_current_user)):
    if not ObjectId.is_valid(entry_id):
        raise HTTPException(status_code=404, detail="Mood entry not found.")
    result = await get_db()["mood_logs"].delete_one({"_id": ObjectId(entry_id), "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Mood entry not found.")
