import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./pokedex.css";

const LIMIT = 20;

function pad3(n) {
  return String(n).padStart(3, "0");
}

export default function PokemonListPage() {
  const [page, setPage] = useState(1);
  const [pokemons, setPokemons] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  const searchQuery = useMemo(() => search.trim(), [search]);
  const isSearching = searchQuery.length > 0;

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  useEffect(() => {
    let cancelled = false;
    const q = search.trim();

    const timeout = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const url =
          q.length > 0
            ? `/api/pokemons/search?q=${encodeURIComponent(q)}`
            : `/api/pokemons?page=${page}&limit=${LIMIT}`;

        const res = await fetch(url);
        if (!res.ok) throw new Error("Erreur API");

        const json = await res.json();
        if (cancelled) return;

        if (q.length > 0) {
          setPokemons(Array.isArray(json) ? json : []);
          setPagination(null);
        } else {
          setPokemons(Array.isArray(json?.data) ? json.data : []);
          setPagination(json?.pagination ?? null);
        }
      } catch (e) {
        if (!cancelled) setError(e?.message || "Erreur");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [page, search]);

  return (
    <div className="dexApp">
      {/* Top bar Pokédex */}
      <header className="dexTopbar">
        <div className="dexLights">
          <div className="dexBigLight" />
          <div className="dexSmallLights">
            <span className="dexDot red" />
            <span className="dexDot yellow" />
            <span className="dexDot green" />
          </div>
        </div>

        <input
          className="dexSearch"
          type="text"
          placeholder="Ex: pikachu, bulbasaur, 25..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button className="dexVersus" type="button" onClick={() => navigate("/battle")}>
          ⚔️ Versus
        </button>
      </header>

      <main className="dexMain">
        <div className="dexContainer">
          {error && <div className="dexAlert error">{error}</div>}
          {loading && <div className="dexAlert">Chargement…</div>}

          {!loading && pokemons.length === 0 && (
            <div className="dexEmpty">
              {isSearching ? "Aucun résultat." : "Aucun Pokémon à afficher."}
            </div>
          )}

          {/* Grid cartes */}
          <div className="dexGrid">
            {pokemons.map((p) => (
              <article
                key={p.id}
                className="dexCard"
                onClick={() => navigate(`/pokemon/${p.id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") navigate(`/pokemon/${p.id}`);
                }}
              >
                <div className="dexCardHeader">
                  <span className="dexId">#{pad3(p.id)}</span>
                  <span className="dexName">{p?.name?.french || "???"}</span>
                </div>

                <div className="dexSpriteFrame">
                  <img
                    className="dexSprite"
                    src={p.image}
                    alt={p?.name?.french || "pokemon"}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.opacity = "0.25";
                    }}
                  />
                </div>

<div className="dexTypes">
  {Array.isArray(p?.type) &&
    p.type.map((t) => (
      <img
        key={t}
        className="dexTypeIcon"
        src={`/types/${t}.png`}   // Fire.png, Water.png, etc.
        alt={t}
        title={t}
      />
    ))}
</div>




                <div className="dexCardActions">
                  <span className="dexAction">Voir détails</span>
                  <span className="dexAction ghost">→</span>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination uniquement si pas de recherche */}
          {pagination && !isSearching && (
            <div className="dexPager">
              <button
                className="dexBtn"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1 || loading}
              >
                Précédent
              </button>

              <div className="dexPageInfo">
                Page <b>{pagination.page}</b> / <b>{pagination.totalPages}</b>
              </div>

              <button
                className="dexBtn"
                onClick={() => setPage((p) => Math.min(p + 1, pagination.totalPages))}
                disabled={page === pagination.totalPages || loading}
              >
                Suivant
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
