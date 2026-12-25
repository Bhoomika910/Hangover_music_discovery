const languages = ["Kannada", "Tamil", "Hindi", "Telugu", "Malayalam", "English"];

function Profile({ profile, setProfile }) {
  function toggleLanguage(language) {
    const chosen = profile.languages.includes(language)
      ? profile.languages.filter((item) => item !== language)
      : [...profile.languages, language];
    setProfile({ ...profile, languages: chosen });
  }

  return (
    <section className="results">
      <p className="moods-title">PROFILE & SETTINGS</p>
      <input
        className="playlist-name"
        aria-label="Your name"
        placeholder="Your name"
        value={profile.name}
        onChange={(event) => setProfile({ ...profile, name: event.target.value })}
      />
      <p className="moods-title">PREFERRED LANGUAGES</p>
      <div className="mood-list">
        {languages.map((language) => (
          <button
            key={language}
            className={profile.languages.includes(language) ? "mood-button chosen" : "mood-button"}
            onClick={() => toggleLanguage(language)}
          >
            {language}
          </button>
        ))}
      </div>
    </section>
  );
}

export default Profile;