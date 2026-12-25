import { useState } from "react";
import SongRow from "./SongRow.jsx";
import { API_URL } from "../config.js";

function PlaylistStudio({ songs, onToggle, onBack, onSave, defaultName }) {

    const [name, setName] = useState(defaultName || "My HANGOVER Mix");
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);

    async function saveToSpotify() {
        setSending(true);
        setMessage("");
        try {
            const response = await fetch(`${API_URL}/spotify/playlist`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Session": localStorage.getItem("spotifySession") || "",
            },
            body: JSON.stringify({ name: name, songs: songs }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.detail);
            setMessage(`Added ${data.added} of ${data.total} songs to Spotify.`);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setSending(false);
        }
    }
  return (
    <section className="results">
      <button className="mood-button" onClick={onBack}>
        ← Back
      </button>
      <p className="moods-title">PLAYLIST DRAFT · {songs.length} SONGS</p>
      <input
        className="playlist-name"
        aria-label="Playlist name"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      {songs.map((song) => (
        <SongRow
          key={song.id}
          song={song}
          isSelected={true}
          onToggle={() => onToggle(song.id)}
        />
      ))}
        <button
            className="discover-button playlist-button"
            disabled={songs.length === 0 || name.trim() === ""}
            onClick={() => onSave(name)}
            >
            Save playlist
        </button>

        <button
            className="discover-button playlist-button"
            disabled={sending || songs.length === 0 || name.trim() === ""}
            onClick={saveToSpotify}
            >
            {sending ? "Saving..." : "Save to Spotify"}
        </button>
        <button
            className="mood-button"
            onClick={() => {
                localStorage.setItem("spotifyPopup", "1");
                window.open(`${API_URL}/login`, "spotify", "width=500,height=700");
            }}
            >
            Connect Spotify
        </button>
        <p className="song-meta">{message}</p>

    </section>
  );
}

export default PlaylistStudio;