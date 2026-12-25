# HANGOVER

**Find the song that stays with you.**

HANGOVER is an AI music discovery web app. Describe what you want to hear in everyday words, get ranked songs with a short reason for each, preview them and turn your picks into a Spotify playlist.

![Home page](screenshots/home.png)

## Features

- Natural-language search combining artists, moods and languages
- AI ranking with a one-line reason for each song
- 30-second previews and links to Spotify and Apple Music
- Artist Explorer
- Playlist Studio with AI-suggested playlist names
- My Library: saved playlists kept in your browser
- Profile with preferred languages that shape results
- Save a playlist to your own Spotify account

![Search results](screenshots/results.png)

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Python, FastAPI, httpx |
| AI | Google Gemini API |
| Music data | iTunes Search API |
| Playlists | Spotify Web API (OAuth) |

## How it works

1. Gemini reads the request and picks up to three artists, a mood and a playlist title.
2. The backend fetches those artists' songs from iTunes.
3. Gemini chooses up to ten matches from that list and explains each one.
4. Selected songs can be searched on Spotify and added to a private playlist.

## Run it locally

You need Node.js, Python 3.10 or newer, a Gemini API key and, for saving playlists, a Spotify developer app (its owner needs Spotify Premium).

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS or Linux: source .venv/bin/activate
pip install -r requirements.txt
```

Create `backend/.env`:

```
GEMINI_API_KEY=your_key
SPOTIFY_CLIENT_ID=your_id
SPOTIFY_CLIENT_SECRET=your_secret
```

In the Spotify dashboard, add the redirect URI `http://127.0.0.1:8000/callback`. Then start the server:

```bash
fastapi dev main.py
```

### Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The backend address defaults to `http://127.0.0.1:8000`; set `VITE_API_URL` in `frontend/.env` to change it.

## Limitations

- Mood and language are the AI's judgement, not an analysis of the audio, so some results miss.
- Spotify development mode allows only a few users, added by hand.
- Spotify logins are held in server memory and are lost on restart.
- Searches are limited to 20 a minute per visitor and 100 a day in total.
- Library and profile data stay in one browser; there is no database or account system yet.
- This is a non-commercial student project. It is not affiliated with Spotify, Apple or Google.

## Planned

- Database and user accounts
- Deployment
- Better mood and language matching
