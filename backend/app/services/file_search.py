from openai import OpenAI
import os
from typing import Dict, Optional
from ..agents.book_agent import get_assistant_id
from .tier_logic import extract_page_reference, format_not_found_response
import time

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def search_in_book(question: str, selected_text: str = "") -> Dict:
    """
    Tier 2: Search using OpenAI File Search
    """
    try:
        assistant_id = get_assistant_id()

        # Create a thread with the question
        context = f"Selected text context: {selected_text}\n\n" if selected_text else ""
        thread = client.beta.threads.create(
            messages=[
                {
                    "role": "user",
                    "content": f"{context}Question: {question}"
                }
            ]
        )

        # Run the assistant
        run = client.beta.threads.runs.create(
            thread_id=thread.id,
            assistant_id=assistant_id
        )

        # Wait for completion
        while run.status in ["queued", "in_progress"]:
            time.sleep(0.5)
            run = client.beta.threads.runs.retrieve(
                thread_id=thread.id,
                run_id=run.id
            )

        if run.status == "completed":
            # Get messages
            messages = client.beta.threads.messages.list(thread_id=thread.id)

            if messages.data:
                assistant_message = messages.data[0]
                answer_text = assistant_message.content[0].text.value

                # Check if assistant says it cannot find the answer
                not_found_indicators = [
                    "cannot be answered from the book content",
                    "not found in the book",
                    "cannot find",
                    "not available in the book"
                ]

                if any(indicator in answer_text.lower() for indicator in not_found_indicators):
                    return format_not_found_response()

                # Extract page reference
                page_ref = extract_page_reference(assistant_message.content[0].text)

                return {
                    "answer": answer_text,
                    "source": "book_search",
                    "pageReference": page_ref
                }

        return format_not_found_response()

    except Exception as e:
        print(f"Error in book search: {e}")
        return format_not_found_response()
