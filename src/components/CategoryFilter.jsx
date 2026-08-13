function CategoryFilter({
  selectedGenre,
  setSelectedGenre,
  selectedYear,
  setSelectedYear,
  genres,
  years,
}) {
  return (
    <div className="filter-container">
      {/* Genre */}

      <div className="filter-group">
        <label>Genre</label>

        <select
          value={selectedGenre}
          onChange={(event) => {
            setSelectedGenre(event.target.value);
          }}
        >
          <option value="All">All Genres</option>

          {genres.map((genre) => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
        </select>
      </div>

      {/* Year */}

      <div className="filter-group">
        <label>Release Year</label>

        <select
          value={selectedYear}
          onChange={(event) => {
            setSelectedYear(event.target.value);
          }}
        >
          <option value="All">All Years</option>

          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default CategoryFilter;
