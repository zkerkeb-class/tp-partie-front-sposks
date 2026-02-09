import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./pokedex-detail.css";

function getShinyUrl(imageUrl) {
  try {
    const u = new URL(imageUrl);
    const parts = u.pathname.split("/");
    const file = parts[parts.length - 1];
    u.pathname = `/assets/pokemons/shiny/${file}`;
    return u.toString();
  } catch {
    const file = String(imageUrl).split("/").pop();
    return `/assets/pokemons/shiny/${file}`;
  }
}

export default function PokemonDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pokemon, setPokemon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showShiny, setShowShiny] = useState(false);
  const [imageOk, setImageOk] = useState({ normal: true, shiny: true });

  useEffect(() => {
    setLoading(true);
    setError("");
    fetch(`/api/pokemons/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Pokémon introuvable");
        return res.json();
      })
      .then((data) => {
        setPokemon(data);
        setShowShiny(false);
        setImageOk({ normal: true, shiny: true });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const imgNormal = pokemon?.image;
  const imgShiny = useMemo(() => (imgNormal ? getShinyUrl(imgNormal) : ""), [imgNormal]);
  const currentImg = showShiny ? imgShiny : imgNormal;

  const handleDelete = async () => {
    if (!confirm("Supprimer ce Pokémon ?")) return;
    await fetch(`/api/pokemons/${id}`, { method: "DELETE" });
    navigate("/");
  };

  const handleUpdate = async () => {
    const res = await fetch(`/api/pokemons/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: { ...pokemon.name, french: pokemon.name.french },
      }),
    });

    if (!res.ok) {
      alert("Erreur modification");
      return;
    }

    const updated = await res.json();
    setPokemon(updated);
    alert("Pokémon modifié ✅");
  };

  if (loading) return <p className="dexMsg">Chargement...</p>;
  if (error) return <p className="dexMsg error">{error}</p>;
  if (!pokemon) return null;

  return (
    <div className="dexDetailApp">
      <header className="dexDetailTopbar">
        <button className="dexBackLink" onClick={() => navigate("/")}>
          ← POKÉDEX
        </button>
      </header>

      <main className="dexDetailMain">
        <div className="dexDetailLayout">
          {/* LEFT PANEL */}
          <aside className="dexLeftPanel">
            <div className="dexLeftCard">
              {/* IMAGE CLIQUABLE POUR SHINY */}
              <div 
  className="dexSpriteFrame" 
  onClick={() => {
    console.log("Switch Shiny !"); // Pour vérifier dans ta console
    setShowShiny(prev => !prev);
  }}
  style={{ cursor: 'pointer', zIndex: 10 }} // On s'assure qu'il est cliquable
>
  <img
    className="dexSprite"
    src={currentImg}
    alt={pokemon.name?.french}
    style={{
      pointerEvents: 'none', // L'image ne doit pas bloquer le clic sur le parent
      opacity: (showShiny && !imageOk.shiny) || (!showShiny && !imageOk.normal) ? 0.25 : 1,
    }}
  />
</div>

              <div className="dexNamePlate">{pokemon.name?.french}</div>

              <div className="dexTypeIcons">
                {Array.isArray(pokemon?.type) &&
                  pokemon.type.map((t) => (
                    <img
                      key={t}
                      className="dexTypeIconBig"
                      src={`/types/${t}.png`}
                      alt={t}
                    />
                  ))}
              </div>

              <div className="dexDescBox">
                <div className="dexDescText">
                  SÉQUENCE GÉNÉTIQUE #{pokemon.id} RÉPERTORIÉE. 
                  TYPE {Array.isArray(pokemon.type) ? pokemon.type.join("/") : "INCONNU"}.
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT PANEL */}
          <section className="dexRightPanel">
            <div className="dexPanelCard">
              <div className="dexSectionTitle">STATISTIQUES DE BASE</div>
              <div className="dexStatsGrid">
                {pokemon?.base &&
                  Object.entries(pokemon.base).map(([k, v]) => (
                    <div key={k} className="dexStatRow">
                      <span className="k">{k}</span>
                      <span className="v">{v}</span>
                      <div className="statBarBg">
                        <div 
                          className="statBarFill" 
                          style={{ width: `${Math.min((v / 150) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="dexSectionTitle">MODIFIER LES DONNÉES</div>
              <label className="dexLabel">NOM DU SPÉCIMEN (FR)</label>
              <input
                className="dexInput"
                value={pokemon.name?.french || ""}
                onChange={(e) =>
                  setPokemon({
                    ...pokemon,
                    name: { ...pokemon.name, french: e.target.value },
                  })
                }
              />

              <div className="dexActions">
                <button className="dexBtn primary" onClick={handleUpdate}>
                  <span>Modifier</span>
                </button>
                <button className="dexBtn danger" onClick={handleDelete}>
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}