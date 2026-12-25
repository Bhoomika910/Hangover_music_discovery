import { useState, useEffect } from "react";
import "./App.css";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Hero from "./components/Hero.jsx";
import Moods from "./components/Moods.jsx";
import SongRow from "./components/SongRow.jsx";
import PlaylistStudio from "./components/PlaylistStudio.jsx";
import ArtistExplorer from "./components/ArtistExplorer.jsx";
import Library from "./components/Library.jsx";
import Profile from "./components/Profile.jsx";
import { API_URL } from "./config.js";

const match = window.location.hash.match(/^#spotify=(.+)$/);
if (match) {
  localStorage.setItem("spotifySession", match[1]);
  window.history.replaceState(null, "", "/");
  if (localStorage.getItem("spotifyPopup")) {
    localStorage.removeItem("spotifyPopup");
    window.close();
  }
}

function createPlaylist(name, songs) {
  return { id: Date.now(), name: name, songs: songs };
}

function App(){
  const [prompt, setPrompt] = useState("");
  const [page, setPage] = useState("home");
  const [songs, setSongs] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  async function handleDiscover() {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/discover`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt, languages: profile.languages }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail);
      setSongs(data.songs);
      setTitle(data.title);
      setSelected([]);
      setPage("results");
    } catch (error) {
      alert(error.message);
    } finally {
    setLoading(false);
    }
  }
  const [selected, setSelected] = useState([]);

  function toggleSong(id) {
    if (selected.includes(id)) {
      setSelected(selected.filter((item) => item !== id));
    } else {
      setSelected([...selected, id]);
    }
  }
  function pickArtist(name) {
    setPrompt(`Songs like ${name}`);
    setPage("home");
  }
  const [playlists, setPlaylists] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("playlists")) || [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem("playlists", JSON.stringify(playlists));
  }, [playlists]);

  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("profile")) || { name: "", languages: [] };
    } catch {
      return { name: "", languages: [] };
    }
  });

  useEffect(() => {
    localStorage.setItem("profile", JSON.stringify(profile));
  }, [profile]);

  
  function savePlaylist(name) {
    const newPlaylist = createPlaylist(name, songs.filter((song) => selected.includes(song.id)));
    setPlaylists([...playlists, newPlaylist]);
    setSelected([]);
    setPage("library");
  }

  function deletePlaylist(id) {
    setPlaylists(playlists.filter((playlist) => playlist.id !== id));
  }

  return(
    <div className="home-page">
      <Navbar page={page} setPage={setPage} />
      {page === "home" ? (
        <>
          <Hero
            prompt={prompt}
            setPrompt={setPrompt}
            handleDiscover={handleDiscover}
            loading={loading}
          />
          <Moods setPrompt={setPrompt} />
        </>
        ) : page === "artists" ? (
          <ArtistExplorer onPick={pickArtist} />
        ) : page === "library" ? (
          <Library playlists={playlists} onDelete={deletePlaylist} onBack={() => setPage(songs.length ? "results" : "home")}/>
        ) : page === "profile" ? (
          <Profile profile={profile} setProfile={setProfile} />
) : page === "results" ? (
        <section className="results">
          <button className="mood-button" onClick={() => setPage("home")}>
            ← Back
          </button>
          <p className="moods-title">RESULTS FOR: {prompt}</p>
          {songs.length === 0 && <p className="song-meta">No good match found. Try another mood.</p>}
          {songs.map((song) => (
            <SongRow
              key={song.id}
              song={song}
              isSelected={selected.includes(song.id)}
              onToggle={() => toggleSong(song.id)}
            />
          ))}
          <button
            className="discover-button playlist-button"
            disabled={selected.length === 0}
            onClick={() => setPage("playlist")}
          >
            Create playlist ({selected.length})
          </button>
        </section>
        ) : (
        <PlaylistStudio
          songs={songs.filter((song) => selected.includes(song.id))}
          onToggle={toggleSong}
          onBack={() => setPage("results")}
          onSave={savePlaylist}
          defaultName={title}
        />
      )}
      <Footer />
    </div>
  );
}

export default App;