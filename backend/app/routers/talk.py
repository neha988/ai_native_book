from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional
from ..services.voice_handler import process_voice_query

router = APIRouter()

class TalkResponse(BaseModel):
    answer: str
    source: str  # "selected_text" | "book_search" | "not_found"
    pageReference: Optional[int] = None
    audioResponse: str  # base64 encoded audio
    transcription: str

@router.post("/talk", response_model=TalkResponse)
async def talk_mode(
    audio: UploadFile = File(...),
    selected_text: str = Form("")
):
    """
    Handle talk mode requests with voice input/output
    """
    try:
        # Read audio data
        audio_data = await audio.read()

        # Process voice query with 3-tier logic
        result = await process_voice_query(audio_data, selected_text)

        return TalkResponse(**result)

    except Exception as e:
        print(f"Error in talk endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))
