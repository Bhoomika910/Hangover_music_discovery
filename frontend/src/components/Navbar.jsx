function Navbar({ page, setPage }) {
  return (

    <nav className="navbar">
        <a href="/" className="brand">
          <img src="/brand/hangover-logo-horizontal.svg" alt="HANGOVER" className="brand-logo" />
        </a>

        <div className="nav-links">
            <button
                className={page === "home" ? "nav-link active" : "nav-link"}
                onClick={() => setPage("home")}
            >
                Home
            </button>
            <button
                className={page === "results" ? "nav-link active" : "nav-link"}
                onClick={() => setPage("results")}
            >
                AI Discover
            </button>
            <button
                className={page === "artists" ? "nav-link active" : "nav-link"}
                onClick={() => setPage("artists")}
                >
                Artists
            </button>
            <button
                className={page === "library" ? "nav-link active" : "nav-link"}
                onClick={() => setPage("library")}
                >
                My Library
            </button>
        </div>

        <button className="profile-button" onClick={() => setPage("profile")}>
            Profile
        </button>
      </nav>

  );
}

export default Navbar;