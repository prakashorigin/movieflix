function SearchBar({ searchTerm, setSearchTerm }) {
  return (
    <div className="search-bar-wrapper">
      <span className="search-icon">🔍</span>

      <input
        type="text"
        placeholder="Search movies..."
        value={searchTerm}
        onChange={(event) => {
          setSearchTerm(event.target.value);
        }}
      />

      {searchTerm && (
        <button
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
