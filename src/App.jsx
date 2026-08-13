import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Movies from "./pages/Movies";
import MovieDetails from "./pages/MovieDetails";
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
