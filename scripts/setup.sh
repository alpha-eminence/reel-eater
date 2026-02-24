#!/usr/bin/env bash
set -euo pipefail

echo "=== Reel Eater Setup ==="

# Check for required system tools
check_command() {
  if ! command -v "$1" &> /dev/null; then
    echo "ERROR: $1 is not installed."
    echo "  Install with: $2"
    return 1
  else
    echo "  [OK] $1 found: $(command -v "$1")"
  fi
}

echo ""
echo "Checking system dependencies..."
check_command ffmpeg "apt install ffmpeg / brew install ffmpeg"
check_command yt-dlp "pip install yt-dlp / brew install yt-dlp"
check_command node "https://nodejs.org"
check_command redis-server "apt install redis-server / brew install redis"

echo ""
echo "Installing backend dependencies..."
npm install

echo ""
echo "Installing frontend dependencies..."
cd frontend && npm install && cd ..

echo ""
echo "Setting up environment..."
if [ ! -f .env ]; then
  cp .env.example .env
  echo "  Created .env from .env.example — edit it with your API keys."
else
  echo "  .env already exists."
fi

echo ""
echo "Creating data directory..."
mkdir -p data

echo ""
echo "=== Setup complete! ==="
echo ""
echo "To run locally:"
echo "  1. Edit .env with your ANTHROPIC_API_KEY and OPENAI_API_KEY"
echo "  2. Start Redis: redis-server"
echo "  3. Start the API server: npm run dev"
echo "  4. Start the worker: npm run dev:worker"
echo "  5. Start the frontend: cd frontend && npm run dev"
echo ""
echo "Or with Docker:"
echo "  docker compose up --build"
