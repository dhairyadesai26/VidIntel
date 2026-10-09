# VidIntel: AI-Powered Video Intelligence

**Tagline**: Extract actionable insights from any video in seconds.

## 📖 Project Overview
**VidIntel** is a full-stack, production-ready AI application designed to transform long, tedious videos and meeting recordings into structured, actionable knowledge. Instead of manually watching hours of footage, users can input a public video URL (e.g., Instagram, TikTok, Twitter) or upload a local file. Within seconds, VidIntel transcribes the audio, generates an executive summary, extracts key decisions and action items, and creates a Vector Database to allow users to **chat directly with their video** context.

## ✨ Value Proposition / Problem Solved
- **Time Saving**: Automates the extraction of key meeting minutes, action items, and decisions.
- **Accessibility**: Native support for English (via Groq Whisper) and Hinglish (via Sarvam AI), bridging regional language gaps.
- **Interactivity**: The Retrieval-Augmented Generation (RAG) chat allows users to ask specific questions (e.g., "What did John say about Q3 metrics?") and get precise answers based on the video's context.

## 🛠️ Technology Stack

### Frontend (Client-Side)
- **Framework**: React 19 + Vite
- **Routing**: React Router DOM v6
- **Styling**: Vanilla CSS featuring a premium dark-mode, glassmorphism design system, and micro-animations.
- **Icons & UI**: Lucide React, Markdown rendering for LLM outputs.
- **Deployment**: Vercel

### Backend (Server-Side)
- **Framework**: FastAPI (Python)
- **Audio/Video Processing**: `yt-dlp` (for web URL extraction), `imageio-ffmpeg`, `pydub`.
- **Database**: Appwrite (Cloud NoSQL Database for user history and analysis caching).
- **Deployment**: Render

### Artificial Intelligence & Machine Learning
- **Transcription (STT)**: Groq API (ultra-fast Whisper models) and Sarvam AI API (Hinglish/Indian languages).
- **LLM Orchestration**: LangChain (LCEL) connected to Google Gemini (`gemini-3.8-flash`).
- **Vector Search / RAG**: ChromaDB (Local vector store) and Google Gemini Embeddings.
- **Prompts & Extraction**: Custom parallelized extraction pipelines for summaries, action items, decisions, and open questions.

## 🚀 Key Features to Highlight in Portfolio
1. **Universal Input Processing**: Dynamically handles both web URLs and local file uploads (MP4, MP3, WAV, M4A) seamlessly.
2. **Real-time Event Streaming**: Utilizes Server-Sent Events (SSE) in FastAPI to stream progress updates (Downloading -> Transcribing -> Analyzing -> Indexing) to the frontend, ensuring a highly responsive UX.
3. **Advanced RAG Architecture**: Embeds transcribed text into ChromaDB, allowing the Gemini LLM to retrieve exact context when users ask questions in the chat interface.
4. **Smart Caching**: Implements a caching layer using Appwrite; if a previously analyzed video is uploaded, it bypasses the LLM pipeline and reconstructs the search index instantly.
5. **Premium UX/UI**: "Feels like a SaaS product." Built with a responsive, glass-paneled design that is visually striking and intuitive.

## 🏗️ Architecture Flow
1. **Input**: User submits URL/File on the React frontend.
2. **Ingestion**: FastAPI receives the payload. If a URL, `yt-dlp` extracts the audio.
3. **Transcription**: Audio is chunked and sent to Groq/Sarvam for text conversion.
4. **Analysis (Parallelized)**: The transcript is passed to Google Gemini via LangChain to concurrently generate a summary, title, and extract key points.
5. **Vectorization**: The transcript is embedded and stored in an in-memory ChromaDB instance for the session.
6. **Persistence**: The structured JSON result is saved to the Appwrite Cloud database.
7. **Interactive Phase**: The user views the dashboard and can query the ChromaDB vector store via the chat UI.

## 📈 Potential Impact & Learnings
- **Learnings**: Mastered integrating disparate AI models (Groq for speed, Gemini for reasoning, Sarvam for localization), managing async Python tasks, streaming responses via SSE, and building a cohesive RAG pipeline from scratch.
- **Impact**: Demonstrated ability to build a complete, end-to-end AI product that goes beyond a simple wrapper, handling complex state, file processing, and interactive LLM chat.
