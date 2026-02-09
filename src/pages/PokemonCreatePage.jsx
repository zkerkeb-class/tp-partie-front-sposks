import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./pokedex-create.css";

const DEFAULT_BASE = {
  HP: 50,
  Attack: 50,
  Defense: 50,
  SpecialAttack: 50,
  SpecialDefense: 50,
  Speed: 50,
};

const ALL_TYPES = [
  "Normal","Fire","Water","Grass","Electric","Ice","Fighting","Poison","Ground","Flying",
  "Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"
];

function clamp(n, min, max) {
  const x = Number(n);
  if (Number.isNaN(x)) return min;
  return Math.max(min, Math.min(max, x));
}

export default function PokemonCreatePage() {
  const navigate = useNavigate();

  const [nameFr, setNameFr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [types, setTypes] = useState(["Normal"]);
  const [base, setBase] = useState(DEFAULT_BASE);

  // Image: soit URL, soit upload local (preview only)
  const [imageUrl, setImageUrl] = useState("");
  const [localPreview, setLocalPreview] = useState(""); // blob url
  const [loading, setLoading] = useState(false);

  const finalPreview = localPreview || imageUrl || "";

  const totalPower = useMemo(() => {
    return Object.values(base).reduce((sum, v) => sum + Number(v || 0), 0);
  }, [base]);

  const toggleType = (t) => {
    setTypes((prev) => {
      const has = prev.includes(t);
      if (has) {
        const next = prev.filter((x) => x !== t);
        return next.length ? next : ["Normal"];
      }
      // limite à 2 types (comme dans Pokémon)
      if (prev.length >= 2) return prev;
      return prev.includes("Normal") && t !== "Normal" ? [t] : [...prev, t];
    });
  };

  const setStat = (key, value) => {
    setBase((prev) => ({ ...prev, [key]: clamp(value, 1, 255) }));
  };

  const onPickFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // preview only (pas upload)
    const url = URL.createObjectURL(file);
    setLocalPreview(url);
  };

  const clearLocalPreview = () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview("");
  };

  const handleCreate = async () => {
    const fr = nameFr.trim();
    const en = (nameEn.trim() || fr);

    if (!fr) return alert("Mets un nom français");
    if (!types.length) return alert("Choisis au moins un type");

    try {
      setLoading(true);

      const payload = {
        id: Date.now(),
        name: { french: fr, english: en },
        type: types,
        base,
        // On stocke une URL. Si tu utilises l’upload réel, ça changera.
        image: imageUrl.trim() || "", 
      };

      const res = await fetch("/api/pokemons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Erreur création");
      navigate("/");
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="createApp">
      <header className="createTopbar">
        <button className="createBack" onClick={() => navigate("/")}>← Pokédex</button>
        <div className="createTitle">Créer un Pokémon</div>
        <div className="createSpacer" />
      </header>

      <main className="createMain">
        <div className="createLayout">
          {/* LEFT: preview card */}
          <aside className="createLeft">
            <div className="previewCard">
              <div className="previewSpriteFrame">
                {finalPreview ? (
                  <img className="previewSprite" src={finalPreview} alt="preview" />
                ) : (
                  <div className="previewEmpty">Aperçu image</div>
                )}
              </div>

              <div className="previewName">
                {(nameFr.trim() || "Nouveau Pokémon").toLowerCase()}
              </div>

              <div className="previewTypes">
                {types.map((t) => (
                  <img
                    key={t}
                    className="typeIcon"
                    src={`/types/${t}.png`}
                    alt={t}
                    title={t}
                    onError={(e) => (e.currentTarget.style.display = "none")}
                  />
                ))}
              </div>

              <div className="previewMeta">
                Power total: <b>{totalPower}</b>
              </div>
            </div>
          </aside>

          {/* RIGHT: form */}
          <section className="createRight">
            <div className="formCard">
              <h2 className="sectionTitle">Infos</h2>

              <div className="fieldRow">
                <label className="label">Nom français</label>
                <input
                  className="input"
                  placeholder="Ex: Dracaufeu"
                  value={nameFr}
                  onChange={(e) => setNameFr(e.target.value)}
                />
              </div>

              <div className="fieldRow">
                <label className="label">Nom anglais (optionnel)</label>
                <input
                  className="input"
                  placeholder="Ex: Charizard"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                />
              </div>

              <h3 className="sectionTitle" style={{ marginTop: 18 }}>Types (max 2)</h3>
              <div className="typeGrid">
                {ALL_TYPES.map((t) => {
                  const active = types.includes(t);
                  const disabled = !active && types.length >= 2;
                  return (
                    <button
                      key={t}
                      type="button"
                      className={`typeBtn ${active ? "active" : ""}`}
                      onClick={() => toggleType(t)}
                      disabled={disabled}
                      title={disabled ? "Max 2 types" : t}
                    >
                      <img
                        className="typeBtnIcon"
                        src={`/types/${t}.png`}
                        alt={t}
                        onError={(e) => (e.currentTarget.style.display = "none")}
                      />
                      <span>{t}</span>
                    </button>
                  );
                })}
              </div>

              <h3 className="sectionTitle" style={{ marginTop: 18 }}>Stats</h3>
              <div className="statsGrid">
                {Object.keys(DEFAULT_BASE).map((k) => (
                  <div className="statRow" key={k}>
                    <div className="statTop">
                      <span className="statName">{k}</span>
                      <input
                        className="statNumber"
                        type="number"
                        min={1}
                        max={255}
                        value={base[k]}
                        onChange={(e) => setStat(k, e.target.value)}
                      />
                    </div>
                    <input
                      className="statRange"
                      type="range"
                      min={1}
                      max={255}
                      value={base[k]}
                      onChange={(e) => setStat(k, e.target.value)}
                    />
                  </div>
                ))}
              </div>

              <h3 className="sectionTitle" style={{ marginTop: 18 }}>Image</h3>
              <div className="fieldRow">
                <label className="label">URL image (recommandé)</label>
                <input
                  className="input"
                  placeholder="https://..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  disabled={!!localPreview}
                />
                {localPreview && (
                  <div className="hint">Upload local actif: l’URL est désactivée.</div>
                )}
              </div>

              <div className="uploadRow">
                <label className="uploadLabel">
                  📁 Choisir un fichier (preview)
                  <input type="file" accept="image/*" onChange={onPickFile} />
                </label>

                {localPreview && (
                  <button className="clearBtn" type="button" onClick={clearLocalPreview}>
                    Retirer l’upload
                  </button>
                )}
              </div>

              <div className="actions">
                <button className="btn primary" onClick={handleCreate} disabled={loading}>
                  {loading ? "Création..." : "Créer"}
                </button>
                <button className="btn" onClick={() => navigate("/")}>
                  Annuler
                </button>
              </div>

              <div className="footnote">
                Note: l’upload fichier est un aperçu local. Pour stocker réellement une image, il faut une route backend (multer) ou un stockage cloud.
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
