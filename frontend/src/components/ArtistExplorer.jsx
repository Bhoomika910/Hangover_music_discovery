import { useState } from "react";
import artists from "../data/artists.js";

function ArtistExplorer({ onPick }) {
  const [search, setSearch] = useState("");
  const matches = artists.filter((artist) =>
    artist.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section className="results">
      <p className="moods-title">ARTIST EXPLORER</p>
      <input
        className="playlist-name"
        aria-label="Search artists"
        placeholder="Search artists"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {matches.map((artist) => (
        <div className="song-row" key={artist.id}>
          <div>
            <p className="song-title">{artist.name}</p>
            <p className="song-meta">{artist.about}</p>
          </div>
          <button className="mood-button" onClick={() => onPick(artist.name)}>
            Explore
          </button>
        </div>
      ))}
    </section>
  );
}

export default ArtistExplorer;