import { useState } from "react";
import SongRow from "./SongRow.jsx";

function Library({ playlists, onDelete, onBack }) {
  const [openId, setOpenId] = useState(null);
  const open = playlists.find((playlist) => playlist.id === openId);

  if (open) {
    return (
      <section className="results">
        <button className="mood-button" onClick={() => setOpenId(null)}>
          ← Back
        </button>
        <p className="moods-title">{open.name}</p>
        {open.songs?.map((song) => (
          <SongRow key={song.id} song={song} />
        ))}
      </section>
    );
  }

  return (
    <section className="results">
    <button className="mood-button" onClick={onBack}>
        ← Back
    </button>
      <p className="moods-title">MY LIBRARY</p>
      {playlists.length === 0 && <p className="song-meta">No playlists yet.</p>}
      {playlists.map((playlist) => (
        <div className="song-row" key={playlist.id}>
          <div>
            <p className="song-title">{playlist.name}</p>
            <p className="song-meta">{playlist.songs?.length ?? playlist.count} songs</p>
          </div>
          <button className="mood-button" onClick={() => setOpenId(playlist.id)}>
            Open
          </button>
          <button
                className="mood-button"
                onClick={() => onDelete(playlist.id)}
                >
                Delete
            </button>
        </div>
      ))}
    </section>
  );
}

export default Library;