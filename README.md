# AI Book Assistant - Full Stack System

A complete AI-powered book assistant with text and voice interaction modes, featuring intelligent 3-tier answer logic.

## Features

- **Explain Mode**: Text-based Q&A with chat interface
- **Talk Mode**: Voice-based interaction with real-time transcription and TTS
- **3-Tier Answer Logic**:
  1. Selected text search (fastest)
  2. Full book search using OpenAI File Search
  3. Not found response (no hallucination)

## Tech Stack

### Backend
- Python 3.9+
- FastAPI
- OpenAI API (GPT-4 + Whisper + TTS)
- Pydantic for data validation

### Frontend
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Axios for API calls

## Project Structure

```
book-source/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── routers/
│   │   │   ├── explain.py
│   │   │   └── talk.py
│   │   ├── services/
│   │   │   ├── tier_logic.py
│   │   │   ├── file_search.py
│   │   │   └── voice_handler.py
│   │   └── agents/
│   │       └── book_agent.py
│   ├── .env
│   └── requirements.txt
│
└── frontend/
    ├── app/
    │   ├── page.tsx
    │   ├── layout.tsx
    │   └── globals.css
    ├── components/
    │   ├── TextSelectionToolbar.tsx
    │   ├── ExplainPanel.tsx
    │   └── TalkPanel.tsx
    ├── lib/
    │   └── audio.ts
    └── .env.local
```

## Setup Instructions

### Prerequisites

- Python 3.9 or higher
- Node.js 18 or higher
- OpenAI API key
- OpenAI Vector Store ID for your book

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
```

3. Activate the virtual environment:
- Windows:
  ```bash
  venv\Scripts\activate
  ```
- macOS/Linux:
  ```bash
  source venv/bin/activate
  ```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Configure environment variables:
Edit `backend/.env` and add your credentials:
```env
OPENAI_API_KEY=your_actual_openai_api_key
BOOK_FILE_ID=vs_691c654c77808191ae89c90686db64f2
```

6. Run the backend server:
```bash
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will start at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
The `.env.local` file is already configured with:
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

4. Run the development server:
```bash
npm run dev
```

The frontend will start at `http://localhost:3000`

## Usage

1. Open your browser to `http://localhost:3000`
2. Select any text on the page
3. Two buttons will appear:
   - **Explain**: Opens a text chat panel for Q&A
   - **Talk**: Opens a voice interaction panel

### Explain Mode
- Type questions about the selected text
- Receive answers with source attribution
- See page references when available

### Talk Mode
- Press and hold the microphone button
- Ask your question
- Release to stop recording
- Receive spoken and text responses

## API Endpoints

### POST /api/explain
Request:
```json
{
  "selected_text": "string",
  "question": "string"
}
```

Response:
```json
{
  "answer": "string",
  "source": "selected_text | book_search | not_found",
  "pageReference": number | null
}
```

### POST /api/talk
Request:
- Form data with `audio` file and `selected_text` string

Response:
```json
{
  "answer": "string",
  "source": "selected_text | book_search | not_found",
  "pageReference": number | null,
  "audioResponse": "base64_encoded_audio",
  "transcription": "string"
}
```

## How It Works

### 3-Tier Answer Logic

**Tier 1: Selected Text Search**
- Analyzes the selected text for relevant keywords
- Uses GPT-4 to generate concise answers from the selection
- Returns immediately if answer is found
- Source: `"selected_text"`

**Tier 2: Book Search**
- Uses OpenAI Assistant with File Search
- Searches the entire book vector store
- Extracts page references from citations
- Source: `"book_search"`

**Tier 3: Not Found**
- Returns when no relevant answer exists
- Prevents hallucination
- Source: `"not_found"`
- Response: "This question cannot be answered from the book content."

## Development

### Backend Development
- The backend uses FastAPI with automatic API documentation
- Visit `http://localhost:8000/docs` for interactive API docs

### Frontend Development
- Hot reload is enabled for development
- Modify components in `frontend/components/`
- Update styles in `frontend/app/globals.css`

## Troubleshooting

### Backend Issues

**Import errors:**
```bash
# Make sure you're in the backend directory and venv is activated
cd backend
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

**OpenAI API errors:**
- Check your API key in `backend/.env`
- Ensure you have sufficient credits
- Verify the vector store ID is correct

### Frontend Issues

**Module not found errors:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**CORS errors:**
- Ensure backend is running on port 8000
- Check `NEXT_PUBLIC_BACKEND_URL` in `.env.local`

### Audio Issues

**Microphone not working:**
- Grant microphone permissions in browser
- Use HTTPS or localhost (required for mic access)
- Check browser console for errors

## Browser Support

- Chrome 90+ (recommended)
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT License - feel free to use this project as you wish.

## Credits

Built with:
- OpenAI API (GPT-4, Whisper, TTS)
- FastAPI
- Next.js
- React
- Tailwind CSS

