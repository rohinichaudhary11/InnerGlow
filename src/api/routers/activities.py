"""Wellness studio activity history."""

from datetime import datetime, timezone
from typing import Dict

from fastapi import APIRouter, Depends, HTTPException, Query, status

from src.api.deps import get_current_user
from src.api.schemas import ActivityLog, UserPublic
from src.db import get_db

router = APIRouter(prefix="/api", tags=["Wellness Studio"])


def _public(doc: Dict[str, object]) -> Dict[str, object]:
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id", doc.get("id", "")))
    doc.pop("user_id", None)
    return doc


@router.post("/activities", status_code=status.HTTP_201_CREATED)
async def record_activity(activity: ActivityLog, current_user: UserPublic = Depends(get_current_user)):
    document = activity.model_dump(exclude={"id", "user_id"})
    document.update({"user_id": current_user.id, "created_at": datetime.now(timezone.utc)})
    try:
        result = await get_db()["activity_logs"].insert_one(document)
        document["_id"] = result.inserted_id
        return _public(document)
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Unable to record this activity right now.") from exc


@router.get("/activities")
async def list_activities(
    current_user: UserPublic = Depends(get_current_user),
    limit: int = Query(100, ge=1, le=500),
):
    try:
        docs = await get_db()["activity_logs"].find({"user_id": current_user.id}).sort("created_at", -1).limit(limit).to_list(length=limit)
        return {"items": [_public(doc) for doc in docs], "count": len(docs)}
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Unable to load activity history right now.") from exc
