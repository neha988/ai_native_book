from openai import OpenAI
import os
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
BOOK_FILE_ID = os.getenv("BOOK_FILE_ID")

# Create or get the assistant
def get_book_assistant():
    """
    Create an OpenAI assistant with file search capability
    """
    assistant = client.beta.assistants.create(
        name="Book Assistant",
        instructions="""You are a book assistant. You must ONLY answer questions using the book content provided.

Rules:
1. Use the 3-tier search system:
   - First check if the answer is in the provided selected text
   - If not, search the entire book using file search
   - If still not found, say the answer cannot be found in the book
2. Never use outside world knowledge
3. Always cite page references when available
4. Be concise and accurate
5. If you cannot find the answer in the book, explicitly state: "This question cannot be answered from the book content."
""",
        model="gpt-4-turbo-preview",
        tools=[{"type": "file_search"}],
        tool_resources={
            "file_search": {
                "vector_store_ids": [BOOK_FILE_ID]
            }
        }
    )
    return assistant

# Global assistant instance
ASSISTANT_ID = None

def get_assistant_id():
    global ASSISTANT_ID
    if ASSISTANT_ID is None:
        assistant = get_book_assistant()
        ASSISTANT_ID = assistant.id
    return ASSISTANT_ID
