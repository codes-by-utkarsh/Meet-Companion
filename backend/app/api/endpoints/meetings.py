from fastapi import APIRouter
from pydantic import BaseModel
from app.services.summarization import generate_summary
from typing import List

router = APIRouter()

class MeetingEndRequest(BaseModel):
    meeting_id: str
    transcript: str

class MeetingResponse(BaseModel):
    meeting_title: str
    participants: List[str]
    summary: str
    action_items: List[str]
    decisions: List[str]
    risks: List[str]
    follow_ups: List[str]
    timeline: List[str]
    keywords: List[str]

@router.post("/end", response_model=MeetingResponse)
async def end_meeting(req: MeetingEndRequest):
    # Here we trigger the summarization AI pipeline
    summary_data = await generate_summary(req.transcript)
    return summary_data
