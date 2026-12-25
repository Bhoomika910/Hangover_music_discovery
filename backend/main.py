import time
import os
import secrets
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from pydantic import BaseModel
from fastapi import Cookie, FastAPI, Header, HTTPException
from fastapi import Cookie, FastAPI, Header, HTTPException, Request
from pydantic import BaseModel, Field
from urllib.parse import urlencode

from fastapi.responses import RedirectResponse

load_dotenv()
client = genai.Client()
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:5173")],
    allow_methods=["*"],
    allow_headers=["*"],
)


class DiscoverRequest(BaseModel):
    prompt: str = Field(max_length=300)
    languages: list[str] = []


class SearchPlan(BaseModel):
    artists: list[str]
    mood: str
    title: str


class Pick(BaseModel):
    number: int
    language: str
    reason: str


class Ranking(BaseModel):
    picks: list[Pick]


def ask_gemini(contents, schema):
    for model in ["gemini-3.5-flash-lite", "gemini-3.8-flash"]:
        for attempt in range(2):
            try:
                response = client.models.generate_content(
                    model=model,
                    contents=contents,
                    config={"response_mime_type": "application/json", "response_schema": schema},
                )
                return response.parsed
            except Exception as error:
                print("Gemini error:", model, error)
                time.sleep(2)
    raise HTTPException(status_code=502, detail="The AI is busy. Try again.")


def understand(prompt):
    return ask_gemini(
        "Choose up to 3 artists for this request. If it asks for songs of or by "
        "an artist, return only that artist. Add similar artists only for requests "
        "like 'vibe of'. Also give the mood, and a playlist title of at most "
        "5 words. Request: " + prompt,
        SearchPlan,
    )


def rank(prompt, songs):
    listing = "\n".join(f"{i}. {s['title']} - {s['artist']}" for i, s in enumerate(songs))
    ranking = ask_gemini(
        f"Request: {prompt}\nChoose up to 10 songs from this list that truly match "
        "the requested mood, best first. A sad or romantic song is not a mass song. "
        "Never pad the list; return none if nothing fits. Skip remixes and live "
        "versions. Give each number, language (or Unknown) and a one-line reason.\n" + listing,
        Ranking,
    )
    chosen = {}
    for pick in ranking.picks:
        if 0 <= pick.number < len(songs):
            song = songs[pick.number]
            chosen[song["id"]] = {**song, "language": pick.language, "reason": pick.reason}
    return list(chosen.values())[:10]

@app.get("/")
def home():
    return {"message": "HANGOVER backend is running"}

visits = []


def check_limit(ip):
    now = time.time()
    visits[:] = [v for v in visits if now - v[1] < 86400]
    recent = [v for v in visits if v[0] == ip and now - v[1] < 60]
    if len(recent) >= 20 or len(visits) >= 100:
        raise HTTPException(status_code=429, detail="Search limit reached. Try again later.")
    visits.append((ip, now))



@app.post("/discover")
def discover(request: DiscoverRequest, http_request: Request):
    check_limit(http_request.client.host)
    wanted = request.prompt
    if request.languages:
        wanted += (". If the request names no language, prefer songs in: "
                   + ", ".join(request.languages))
    plan = understand(wanted)

    songs = []
    seen_titles = set()
    for name in plan.artists[:3]:
        try:
            result = httpx.get(
                "https://itunes.apple.com/search",
                params={"term": name, "attribute": "artistTerm", "media": "music",
                        "entity": "song", "country": "IN", "limit": 200},
                timeout=20,
            )
            result.raise_for_status()
        except httpx.HTTPError as error:
            print("iTunes error:", error)
            continue

        for item in result.json()["results"]:
            key = item["trackName"].split(" (")[0].lower()
            if key not in seen_titles:
                seen_titles.add(key)
                songs.append({"id": str(item["trackId"]), "title": item["trackName"],
                              "artist": item["artistName"],
                              "preview": item.get("previewUrl"),
                              "apple": item.get("trackViewUrl")})

    if not songs:
        raise HTTPException(status_code=502, detail="No songs found. Try again shortly.")

    print("Songs to choose from:", len(songs))
    return {"prompt": request.prompt, "title": plan.title, "songs": rank(wanted, songs)}

REDIRECT_URI = os.getenv("REDIRECT_URI", "http://127.0.0.1:8000/callback")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
sessions = {}


@app.get("/login")
def login():
    state = secrets.token_urlsafe(16)
    query = urlencode({"client_id": os.getenv("SPOTIFY_CLIENT_ID"), "response_type": "code",
                       "redirect_uri": REDIRECT_URI, "scope": "playlist-modify-private",
                       "state": state})
    response = RedirectResponse("https://accounts.spotify.com/authorize?" + query)
    response.set_cookie("oauth_state", state, httponly=True, max_age=600, samesite="lax")
    return response


@app.get("/callback")
def callback(code: str = "", state: str = "", oauth_state: str = Cookie("")):
    if not code or not state or state != oauth_state:
        raise HTTPException(status_code=400, detail="Login failed. Try again.")
    result = httpx.post("https://accounts.spotify.com/api/token",
                        data={"grant_type": "authorization_code", "code": code,
                              "redirect_uri": REDIRECT_URI},
                        auth=(os.getenv("SPOTIFY_CLIENT_ID"), os.getenv("SPOTIFY_CLIENT_SECRET")),
                        timeout=20)
    if result.status_code != 200:
        raise HTTPException(status_code=502, detail="Spotify login failed.")
    session_id = secrets.token_urlsafe(32)
    sessions[session_id] = result.json()["access_token"]
    return RedirectResponse(f"{FRONTEND_URL}/#spotify={session_id}")

class PlaylistRequest(BaseModel):
    name: str
    songs: list[dict]


@app.post("/spotify/playlist")
def create_spotify_playlist(request: PlaylistRequest, x_session: str = Header("")):
    # print("Got ID:", bool(x_session), "| Known:", x_session in sessions, "| Logins:", len(sessions))
    token = sessions.get(x_session)
    if not token:
        raise HTTPException(status_code=401, detail="Connect Spotify first.")
    headers = {"Authorization": "Bearer " + token}

    uris = []
    for song in request.songs:
        title = song["title"].split(" (")[0]
        artist = song["artist"].split(",")[0].split("&")[0]
        result = httpx.get("https://api.spotify.com/v1/search", headers=headers,
                           params={"q": f"{title} {artist}", "type": "track", "limit": 1},
                           timeout=20)
        if result.status_code == 401:
            sessions.pop(x_session, None)
            raise HTTPException(status_code=401, detail="Login expired. Connect again.")
        if result.status_code != 200:
            print("Spotify search error:", result.text)
            continue
        items = result.json()["tracks"]["items"]
        if items:
            uris.append(items[0]["uri"])

    if not uris:
        raise HTTPException(status_code=404, detail="No songs found on Spotify.")

    created = httpx.post("https://api.spotify.com/v1/me/playlists", headers=headers,
                         json={"name": request.name, "public": False}, timeout=20)
    if created.status_code not in (200, 201):
        print("Spotify create error:", created.text)
        raise HTTPException(status_code=502, detail="Could not create the playlist.")

    added = httpx.post(f"https://api.spotify.com/v1/playlists/{created.json()['id']}/items",
                       headers=headers, json={"uris": uris}, timeout=20)
    if added.status_code not in (200, 201):
        print("Spotify add error:", added.text)
        raise HTTPException(status_code=502, detail="Playlist made, but songs weren't added.")

    return {"added": len(uris), "total": len(request.songs)}