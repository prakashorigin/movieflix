import { getImageUrl } from "../services/movieApi";

function CastList({ cast = [], crew = [] }) {
  const featuredCrew = crew.filter((member) => ["Director", "Writer", "Screenplay", "Producer", "Director of Photography", "Original Music Composer", "Editor"].includes(member.job));

  return (
    <section className="credits-section" aria-labelledby="credits-heading">
      <div className="credits-heading">
        <p className="section-label">The people behind the story</p>
        <h2 id="credits-heading">Cast & crew</h2>
      </div>

      {cast.length > 0 && (
        <div className="cast-track" aria-label="Cast">
          {cast.map((person) => (
            <article className="cast-card" key={person.credit_id || person.id}>
              <img src={getImageUrl(person.profile_path, "w342", "No photo")} alt={`${person.name} portrait`} loading="lazy" />
              <h3>{person.name}</h3>
              <p>{person.character || "Cast"}</p>
            </article>
          ))}
        </div>
      )}

      {featuredCrew.length > 0 && (
        <div className="crew-list" aria-label="Crew">
          {featuredCrew.map((person) => (
            <p key={`${person.credit_id || person.id}-${person.job}`}>
              <strong>{person.job}</strong>
              <span>{person.name}</span>
            </p>
          ))}
        </div>
      )}
    </section>
  );
}

export default CastList;
