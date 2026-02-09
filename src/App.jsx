import { Routes, Route, Link, useLocation } from "react-router-dom";
import PokemonListPage from "./pages/PokemonListPage";
import PokemonDetailPage from "./pages/PokemonDetailPage";
import PokemonCreatePage from "./pages/PokemonCreatePage.jsx";
import BattlePage from "./pages/BattlePage.jsx";

export default function App() {
  const { pathname } = useLocation();

  // Cache la nav sur la page détail + battle (ex)
  const hideNav =
    pathname.startsWith("/pokemon/") || pathname.startsWith("/battle");

  return (
    <div style={{ padding: 20 }}>
      {!hideNav && (
        <nav style={{ display: "flex", gap: 10, marginBottom: 14, opacity: 0.7, fontSize: 14 }}>
          <Link to="/">Liste</Link>
          <Link to="/create">➕ Ajouter</Link>
          <Link to="/battle">⚔️ Versus</Link>
        </nav>
      )}

      <Routes>
        <Route path="/" element={<PokemonListPage />} />
        <Route path="/pokemon/:id" element={<PokemonDetailPage />} />
        <Route path="/create" element={<PokemonCreatePage />} />
        <Route path="/battle" element={<BattlePage />} />
      </Routes>
    </div>
  );
}
