function Hero({ prompt, setPrompt, handleDiscover, loading }) {
  return (
    <section className="hero">
        <p className="hero-tagline">
          YOUR MOOD. YOUR ARTISTS. YOUR SOUND.
        </p>
        <h1 className="hero-title">
            Find the song that
            <br />
            <em>stays with you.</em>
        </h1>
        <p className="hero-description">
          Describe your mood, favourite artists and language.
          HANGOVER finds songs that match and tells you why.
        </p>
        <div className="prompt-bar">
            <textarea
              className="prompt-box"
              rows={3}
              aria-label="Describe the music you want"
              placeholder="Dreamy Kannada songs with the emotion"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
            />
            <button
                className="discover-button"
                onClick={handleDiscover}
                disabled={loading || prompt.trim() === ""}
                >
                {loading ? "Searching..." : "Discover"}
            </button>
        </div>
        
      </section>

  );
}

export default Hero;