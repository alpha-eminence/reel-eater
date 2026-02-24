# ReelEater

Social media video ingestion and analysis pipeline.

## Purpose

Accept shared links from Instagram and other social platforms, download videos, extract transcriptions, and analyze content for research pipeline integration.

## Architecture

- **Input:** Social media links (Instagram Reels, TikTok, YouTube Shorts, etc.)
- **Processing:** Download → Transcribe → Analyze → Store
- **Output:** Structured research data for downstream consumption

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm test
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ingest` | POST | Submit a URL for processing |
| `/api/jobs/:id` | GET | Check job status |
| `/api/jobs/:id/result` | GET | Get processed results |

## Environment Variables

```bash
# Required
DATABASE_URL=          # Postgres connection string
REDIS_URL=             # Redis for job queue

# Optional
OPENAI_API_KEY=        # For transcription/analysis
YTDLP_PATH=            # Path to yt-dlp binary
```

## Project Structure

```
├── src/
│   ├── api/            # API routes
│   ├── lib/            # Core logic
│   │   ├── downloader/ # Video downloaders
│   │   ├── extractor/  # Audio/text extraction
│   │   ├── analyzer/   # Content analysis
│   │   └── db/         # Database layer
│   ├── jobs/           # Queue job handlers
│   └── types/          # TypeScript types
├── scripts/            # Utility scripts
└── docs/               # Documentation
```

## License

MIT
