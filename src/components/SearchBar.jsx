function SearchBar({ searchTerm, setSearchTerm }) {
  return (
    <div className="search-bar-wrapper">
      <span className="search-icon">🔍</span>

      <input
        type="search"
        placeholder="Search movies..."
        value={searchTerm}
        aria-label="Search movie titles"
        onChange={(event) => {
          setSearchTerm(event.target.value);
        }}
      />

      {searchTerm && (
        <button
          type="button"
          className="clear-search"
          onClick={() => setSearchTerm("")}
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
}

export default SearchBar;
