# AI Chat App

A mobile chat application powered by local LLMs via Ollama.

## Project Structure

```
ai-chat-app/
├── mobile/          # React Native (Expo) mobile app
│   ├── app/         # Screens (expo-router)
│   ├── components/  # Reusable UI components
│   ├── store/       # Zustand state management
│   └── utils/       # API utilities
├── server/          # Express.js backend
│   └── src/         # TypeScript source
└── package.json     # Root scripts
```

## Prerequisites

- Node.js >= 18
- [Ollama](https://ollama.ai/) installed and running
- Expo Go app (for mobile development)

## Setup

### 1. Install Dependencies

```bash
npm run install:all
```

Or install separately:

```bash
cd server && npm install
cd ../mobile && npm install
```

### 2. Configure Ollama

Make sure Ollama is running:

```bash
ollama serve
```

Pull a model (e.g., Mistral):

```bash
ollama pull mistral
```

### 3. Configure Server

Copy the example environment file:

```bash
cp server/.env.example server/.env
```

Edit `server/.env` as needed:

```env
PORT=3001
CORS_ORIGIN=*
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=mistral
```

## Running the App

### Start the Server

```bash
npm run dev:server
```

The server runs at `http://localhost:3001`.

### Start the Mobile App

```bash
npm run dev:mobile
```

Scan the QR code with Expo Go or press `a` for Android / `i` for iOS.

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/api/chat` | POST | Send messages to LLM |

### Chat Request

```json
POST /api/chat
{
  "messages": [
    { "role": "user", "content": "Hello!" },
    { "role": "assistant", "content": "Hi there!" },
    { "role": "user", "content": "How are you?" }
  ]
}
```

### Chat Response

```json
{
  "content": "I'm doing well, thank you!",
  "model": "mistral",
  "usage": {
    "prompt_tokens": 25,
    "completion_tokens": 10
  },
  "stopReason": "stop"
}
```

## Tech Stack

**Mobile:**
- React Native (Expo 51)
- TypeScript
- Expo Router
- Zustand (state management)

**Server:**
- Express.js
- TypeScript
- Helmet (security)
- Rate limiting

**AI:**
- Ollama (local LLM inference)

## Scripts

| Script | Description |
|--------|-------------|
| `npm run install:all` | Install all dependencies |
| `npm run dev:server` | Start server in dev mode |
| `npm run dev:mobile` | Start Expo dev server |
| `npm run build:server` | Build server for production |
| `npm run start:server` | Run production server |
