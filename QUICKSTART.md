# Quick Start Guide

## 1. Backend Setup (5 minutes)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Verify .env file has your OpenAI API key
# Edit backend/.env if needed

# Start backend server
python -m uvicorn app.main:app --reload
```

Backend will run at: http://localhost:8000

## 2. Frontend Setup (5 minutes)

Open a NEW terminal:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run at: http://localhost:3000

## 3. Test the System

1. Open browser to http://localhost:3000
2. Select any text on the page
3. Click "Explain" or "Talk" buttons
4. Try asking questions!

## Common Issues

**Backend won't start?**
- Make sure virtual environment is activated
- Check Python version: `python --version` (need 3.9+)
- Verify OpenAI API key in `backend/.env`

**Frontend won't start?**
- Check Node version: `node --version` (need 18+)
- Delete `node_modules` and run `npm install` again

**Talk mode not working?**
- Grant microphone permissions in browser
- Make sure you're using localhost (required for mic access)

## Running Both Services

You need TWO terminal windows:

**Terminal 1 (Backend):**
```bash
cd backend
venv\Scripts\activate
python -m uvicorn app.main:app --reload
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

## Next Steps

- Replace the sample content in `frontend/app/page.tsx` with your book content
- Customize the UI colors and styling in `frontend/app/globals.css`
- Add your own book PDF to OpenAI and update the vector store ID
- Deploy to production (Vercel for frontend, Railway/Render for backend)

Enjoy your AI Book Assistant!
