import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ThemeProvider } from '@/context/ThemeContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import Navbar from '@/components/layout/Navbar';
import Home from '@/pages/Home';
import Movies from '@/pages/Movies';
import MovieDetails from '@/pages/MovieDetails';
import Search from '@/pages/Search';
import Favorites from '@/pages/Favorites';
import Genres from '@/pages/Genres';
import Profile from '@/pages/Profile';
import NotFound from '@/pages/NotFound';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/movies" element={<Movies />} />
        <Route path="/movie/:id" element={<MovieDetails />} />
        <Route path="/search" element={<Search />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/genres" element={<Genres />} />
        <Route path="/genres/:genreId" element={<Genres />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <FavoritesProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-background">
            <Navbar />
            <AnimatedRoutes />
          </div>
        </BrowserRouter>
      </FavoritesProvider>
    </ThemeProvider>
  );
}
