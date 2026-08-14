import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Discover from "./pages/Discover";
import Genre from "./pages/Genre";
import Movies from "./pages/Movies";
import MovieDetails from "./pages/MovieDetails";
import Search from "./pages/Search";
import Favorites from "./pages/Favorites";
import Watchlist from "./pages/Watchlist";

function App() {
  return (
    <div className="app">
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/movies" element={<Movies />} />

          <Route path="/popular" element={<Movies category="popular" />} />

          <Route path="/top-rated" element={<Movies category="top-rated" />} />

          <Route path="/now-playing" element={<Movies category="now-playing" />} />

          <Route path="/upcoming" element={<Movies category="upcoming" />} />

          <Route path="/discover" element={<Discover />} />

          <Route path="/genre/:genreId" element={<Genre />} />

          <Route path="/search" element={<Search />} />

          <Route path="/movie/:id" element={<MovieDetails />} />

          <Route path="/favorites" element={<Favorites />} />

          <Route path="/watchlist" element={<Watchlist />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
