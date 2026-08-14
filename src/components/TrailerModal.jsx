import { useEffect } from "react";

function TrailerModal({ video, movieTitle, onClose }) {
  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  if (!video?.key) return null;

  return (
    <div className="trailer-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="trailer-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`${movieTitle} trailer`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="trailer-modal-header">
          <h2>{movieTitle} trailer</h2>
          <button type="button" onClick={onClose} aria-label="Close trailer">×</button>
        </div>
        <div className="trailer-frame">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.key}?autoplay=1&rel=0`}
            title={`${movieTitle} trailer`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </section>
    </div>
  );
}

export default TrailerModal;
