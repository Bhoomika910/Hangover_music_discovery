function SongRow({ song, isSelected, onToggle }) {
  const link = `https://open.spotify.com/search/${encodeURIComponent(`${song.title} ${song.artist}`)}`;

  return (
    <div className="song-row">
      {onToggle && (
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggle}
            aria-label={`Select ${song.title}`}
          />
      )}
      <div>
        <p className="song-title">{song.title}</p>
        <p className="song-meta">{song.artist} · {song.language}</p>
        <p className="song-meta">{song.reason}</p>
        {song.preview && <audio className="song-preview" controls preload="none" src={song.preview} />}
      </div>
      <a className="song-link" href={link} target="_blank" rel="noreferrer">
        Spotify ↗
      </a>
      {song.apple && (
        <a className="song-link" href={song.apple} target="_blank" rel="noreferrer">
          Apple Music ↗
        </a>
      )}
    </div>
  );
}

export default SongRow;