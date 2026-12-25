const moods = ["Dreamy", "Melancholy", "Romantic", "Energetic", "Late Night"];

function Moods({ setPrompt }) {
  return (

     <section className="moods">
        <p className="moods-title">OR START WITH A MOOD</p>
        <div className="mood-list">
          {moods.map((mood) => (
            <button
              key={mood}
              className="mood-button"
              onClick={() => setPrompt(`${mood} songs`)}
            >
              {mood}
            </button>
          ))}
        </div>
      </section>

  );
}

export default Moods;