"""Private personal growth goals."""

from datetime import datetime, timezone
from typing import Dict, Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from pymongo import ReturnDocument

from src.api.deps import get_current_user
from src.api.schemas import UserPublic
from src.db import get_db

router = APIRouter(prefix="/api/goals", tags=["Goals"])


class GoalCreate(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    reason: str = Field(default="", max_length=500)
    duration_days: int = Field(default=30, ge=1, le=365)
    daily_action: str = Field(default="", max_length=240)


class GoalUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=120)
    reason: Optional[str] = Field(default=None, max_length=500)
    duration_days: Optional[int] = Field(default=None, ge=1, le=365)
    daily_action: Optional[str] = Field(default=None, max_length=240)
    progress: Optional[int] = Field(default=None, ge=0, le=100)
    status: Optional[str] = Field(default=None, pattern="^(active|completed|paused)$")


def _public(doc: Dict[str, object]) -> Dict[str, object]:
    result = dict(doc)
    result["id"] = str(result.pop("_id", result.get("id", "")))
    result.pop("user_id", None)
    return result


@router.get("")
async def list_goals(current_user: UserPublic = Depends(get_current_user)):
    docs = await get_db()["goals"].find({"user_id": current_user.id}).sort("created_at", -1).to_list(length=200)
    return {"items": [_public(doc) for doc in docs], "count": len(docs)}


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_goal(goal: GoalCreate, current_user: UserPublic = Depends(get_current_user)):
    now = datetime.now(timezone.utc)
    document = {**goal.model_dump(), "user_id": current_user.id, "progress": 0, "status": "active", "created_at": now, "updated_at": now}
    result = await get_db()["goals"].insert_one(document)
    document["_id"] = result.inserted_id
    return _public(document)


@router.patch("/{goal_id}")
async def update_goal(goal_id: str, update: GoalUpdate, current_user: UserPublic = Depends(get_current_user)):
    if not ObjectId.is_valid(goal_id):
        raise HTTPException(status_code=404, detail="Goal not found.")
    changes = {key: value for key, value in update.model_dump().items() if value is not None}
    changes["updated_at"] = datetime.now(timezone.utc)
    result = await get_db()["goals"].find_one_and_update({"_id": ObjectId(goal_id), "user_id": current_user.id}, {"$set": changes}, return_document=ReturnDocument.AFTER)
    if not result:
        raise HTTPException(status_code=404, detail="Goal not found.")
    return _public(result)


@router.delete("/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_goal(goal_id: str, current_user: UserPublic = Depends(get_current_user)):
    if not ObjectId.is_valid(goal_id):
        raise HTTPException(status_code=404, detail="Goal not found.")
    result = await get_db()["goals"].delete_one({"_id": ObjectId(goal_id), "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Goal not found.")
