import re
from typing import Dict, Optional

def check_tier1_selected_text(selected_text: str, question: str) -> Optional[Dict]:
    """
    Tier 1: Check if the answer exists in the selected text
    Uses simple keyword matching and context relevance
    """
    if not selected_text or not question:
        return None

    # Simple heuristic: if the selected text contains relevant keywords from the question
    # and is substantial enough, it might contain the answer
    question_keywords = set(re.findall(r'\w+', question.lower()))
    text_keywords = set(re.findall(r'\w+', selected_text.lower()))

    # Remove common stop words
    stop_words = {'what', 'when', 'where', 'who', 'why', 'how', 'is', 'are', 'the', 'a', 'an'}
    question_keywords -= stop_words

    # If there's significant overlap and text is long enough, consider it relevant
    overlap = len(question_keywords & text_keywords)

    if overlap >= 2 and len(selected_text.split()) > 10:
        return {
            "found": True,
            "confidence": "high" if overlap >= 3 else "medium"
        }

    return None

def extract_page_reference(message_content) -> Optional[int]:
    """
    Extract page reference from OpenAI file search annotations
    """
    try:
        if hasattr(message_content, 'annotations'):
            for annotation in message_content.annotations:
                if hasattr(annotation, 'file_citation'):
                    # Try to extract page number from quote or citation
                    quote = getattr(annotation.file_citation, 'quote', '')
                    # Look for page numbers in the quote
                    page_match = re.search(r'page\s+(\d+)', quote, re.IGNORECASE)
                    if page_match:
                        return int(page_match.group(1))
        return None
    except:
        return None

def format_not_found_response() -> Dict:
    """
    Tier 3: Format response when answer is not found
    """
    return {
        "answer": "This question cannot be answered from the book content.",
        "source": "not_found",
        "pageReference": None
    }
