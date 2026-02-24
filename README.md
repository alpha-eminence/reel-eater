# Reel Eater

Social media video analyzer and content breakdown tool. Takes a video URL (Instagram Reels, TikTok, YouTube Shorts, X/Twitter, Facebook), downloads it, extracts audio and frames, transcribes speech, analyzes visual content with Claude Vision, and produces a structured content breakdown.

## Architecture

```
URL Input → yt-dlp Download → ffmpeg Extract → Whisper Transcribe → Claude Vision Analyze → Claude Synthesize → Structured Results
```

- **Backend**: Fastify + TypeScript, SQLite (better-sqlite3), BullMQ + Redis
- **Frontend**: React + TypeScript + Vite + TailwindCSS
- **AI**: Anthropic Claude (vision + synthesis), OpenAI Whisper (transcription)
- **Tools**: yt-dlp (download), ffmpeg (audio/frame extraction)

## Quick Start

### Prerequisites

- Node.js 20+
- Redis server
- ffmpeg
- yt-dlp (`pip install yt-dlp`)

### Setup

```bash
# Install dependencies
npm install
cd frontend && npm install && cd ..

# Configure environment
cp .env.example .env
# Edit .env with your ANTHROPIC_API_KEY and OPENAI_API_KEY

# Start Redis
redis-server

# Start the API server (terminal 1)
npm run dev

# Start the worker (terminal 2)
npm run dev:worker

# Start the frontend (terminal 3)
cd frontend && npm run dev
```

### With Docker

```bash
cp .env.example .env
# Edit .env with your API keys
docker compose up --build
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/analyze` | POST | Submit a URL for analysis |
| `/api/jobs/:id` | GET | Check job status and get results |
| `/api/jobs/:id/frames` | GET | Get frame analysis details |
| `/api/jobs/:id/frames/:index` | GET | Serve a frame image |

## Testing

```bash
npm test        # Watch mode
npm run test:run # Single run
```

## Project Structure

```
├── src/
│   ├── server.ts              # Fastify app entry point
│   ├── config.ts              # Environment configuration
│   ├── db/                    # SQLite database layer
│   ├── api/                   # API routes and validators
│   ├── queue/                 # BullMQ queue and worker
│   ├── pipeline/              # Processing pipeline steps
│   │   ├── download.ts        # yt-dlp video download
│   │   ├── extract-audio.ts   # ffmpeg audio extraction
│   │   ├── extract-frames.ts  # ffmpeg frame extraction
│   │   ├── transcribe.ts      # Whisper transcription
│   │   ├── analyze-frames.ts  # Claude Vision frame analysis
│   │   └── synthesize.ts      # Claude content synthesis
│   ├── prompts/               # LLM system prompts
│   └── utils/                 # Subprocess runner, cleanup
├── frontend/                  # React + Vite frontend
├── docker-compose.yml
└── Dockerfile
```

## License

MIT
