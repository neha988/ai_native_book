from openai import OpenAI
import os
import base64
from typing import Dict
from .file_search import search_in_book
from .tier_logic import check_tier1_selected_text

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

async def transcribe_audio(audio_data: bytes) -> str:
    """
    Transcribe audio using OpenAI Whisper
    """
    try:
        # Create a temporary file-like object
        import io
        audio_file = io.BytesIO(audio_data)
        audio_file.name = "audio.webm"

        transcript = client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file
        )

        return transcript.text
    except Exception as e:
        print(f"Error transcribing audio: {e}")
        return ""

async def text_to_speech(text: str) -> bytes:
    """
    Convert text to speech using OpenAI TTS
    """
    try:
        response = client.audio.speech.create(
            model="tts-1",
            voice="alloy",
            input=text
        )

        return response.content
    except Exception as e:
        print(f"Error in text to speech: {e}")
        return b""

async def process_voice_query(audio_data: bytes, selected_text: str = "") -> Dict:
    """
    Process voice query with 3-tier logic
    """
    # Step 1: Transcribe audio to text
    question = await transcribe_audio(audio_data)

    if not question:
        return {
            "answer": "Could not transcribe audio.",
            "source": "error",
            "pageReference": None,
            "audioResponse": None,
            "transcription": ""
        }

    # Step 2: Apply 3-tier logic
    # Tier 1: Check selected text
    tier1_result = check_tier1_selected_text(selected_text, question)

    if tier1_result and tier1_result.get("found"):
        # Use OpenAI to generate a concise answer from selected text
        try:
            response = client.chat.completions.create(
                model="gpt-4-turbo-preview",
                messages=[
                    {
                        "role": "system",
                        "content": "You are a helpful assistant. Answer the question using ONLY the provided text. Be concise."
                    },
                    {
                        "role": "user",
                        "content": f"Text: {selected_text}\n\nQuestion: {question}"
                    }
                ]
            )
            answer = response.choices[0].message.content

            # Convert to speech
            audio_response = await text_to_speech(answer)

            return {
                "answer": answer,
                "source": "selected_text",
                "pageReference": None,
                "audioResponse": base64.b64encode(audio_response).decode('utf-8'),
                "transcription": question
            }
        except:
            pass

    # Tier 2: Search in book
    result = search_in_book(question, selected_text)

    # Convert answer to speech
    audio_response = await text_to_speech(result["answer"])

    return {
        **result,
        "audioResponse": base64.b64encode(audio_response).decode('utf-8'),
        "transcription": question
    }
