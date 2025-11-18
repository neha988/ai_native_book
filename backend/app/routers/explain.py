from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from ..services.tier_logic import check_tier1_selected_text
from ..services.file_search import search_in_book
from openai import OpenAI
import os

router = APIRouter()
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

class ExplainRequest(BaseModel):
    selected_text: str
    question: str

class ExplainResponse(BaseModel):
    answer: str
    source: str  # "selected_text" | "book_search" | "not_found"
    pageReference: Optional[int] = None

@router.post("/explain", response_model=ExplainResponse)
async def explain_text(request: ExplainRequest):
    """
    Handle explain mode requests with 3-tier logic
    """
    try:
        # TIER 1: Check if answer is in selected text
        tier1_result = check_tier1_selected_text(request.selected_text, request.question)

        if tier1_result and tier1_result.get("found"):
            # Generate answer from selected text using GPT
            try:
                response = client.chat.completions.create(
                    model="gpt-4-turbo-preview",
                    messages=[
                        {
                            "role": "system",
                            "content": "You are a helpful assistant. Answer the question using ONLY the provided text. If the text doesn't contain enough information to answer, say so. Be concise and accurate."
                        },
                        {
                            "role": "user",
                            "content": f"Text: {request.selected_text}\n\nQuestion: {request.question}"
                        }
                    ],
                    max_tokens=500
                )

                answer = response.choices[0].message.content

                # Check if GPT says it can't answer from the text
                cant_answer_indicators = [
                    "doesn't contain",
                    "not enough information",
                    "cannot answer",
                    "not provided in the text"
                ]

                if any(indicator in answer.lower() for indicator in cant_answer_indicators):
                    # Fall through to Tier 2
                    pass
                else:
                    return ExplainResponse(
                        answer=answer,
                        source="selected_text",
                        pageReference=None
                    )
            except Exception as e:
                print(f"Error in Tier 1 GPT call: {e}")

        # TIER 2: Search entire book using file search
        result = search_in_book(request.question, request.selected_text)

        return ExplainResponse(**result)

    except Exception as e:
        print(f"Error in explain endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))
