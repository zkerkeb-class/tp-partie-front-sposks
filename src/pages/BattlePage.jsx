import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./pokedex-battle.css";

const LIMIT = 1000;

function pad3(n) {
  return String(n).padStart(3, "0");
}

function calcPower(p) {
  const b = p?.base || {};
  const HP = Number(b.HP ?? 0);
  const Attack = Number(b.Attack ?? 0);
  const Defense = Number(b.Defense ?? 0);
  const SpecialAttack = Number(b.SpecialAttack ?? 0);
  const SpecialDefense = Number(b.SpecialDefense ?? 0);
  const Speed = Number(b.Speed ?? 0);

  // Score simple, stable, compréhensible à l’oral
  return HP * 1.1 + Attack * 1.0 + Defense * 0.9 + SpecialAttack * 1.0 + SpecialDefense * 0.9 + Speed * 0.8;
}

function typeBonus(attackerTypes = [], defenderTypes = []) {
  // Bonus minimaliste (TP-friendly): triangle de base
  // Fire > Grass, Grass > Water, Water > Fire
  const A = attackerTypes.map(String);
  const D = defenderTypes.map(String);

  const has = (arr, t) => arr.includes(t);

  let bonus = 0;

  const fireWins = has(A, "Fire") && has(D, "Grass");
  const grassWins = has(A, "Grass") && has(D, "Water");
  const waterWins = has(A, "Water") && has(D, "Fire");

  const fireLoses = has(A, "Fire") && has(D, "Water");
  const grassLoses = has(A, "Grass") && has(D, "Fire");
  const waterLoses = has(A, "Water") && has(D, "Grass");

  if (fireWins || grassWins || waterWins) bonus += 0.12; // +12%
  if (fireLoses || grassLoses || waterLoses) bonus -= 0.12; // -12%

  return bonus;
}

export default function BattlePage() {
  const navigate = useNavigate();

  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [aId, setAId] = useState("");
  const [bId, setBId] = useState("");

  const [result, setResult] = useState(null); // { winner, aScore, bScore, log[] }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`/api/pokemons?page=1&limit=${LIMIT}`);
        if (!res.ok) throw new Error("Erreur API");

        const json = await res.json();
        const data = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
        if (cancelled) return;

        setAll(data);

        // pré-sélection random si vide
        if (data.length >= 2 && !aId && !bId) {
          const first = data[Math.floor(Math.random() * data.length)];
          let second = data[Math.floor(Math.random() * data.length)];
          while (second.id === first.id) second = data[Math.floor(Math.random() * data.length)];
          setAId(String(first.id));
          setBId(String(second.id));
        }
      } catch (e) {
        if (!cancelled) setError(e?.message || "Erreur");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const A = useMemo(() => all.find((p) => String(p.id) === String(aId)) || null, [all, aId]);
  const B = useMemo(() => all.find((p) => String(p.id) === String(bId)) || null, [all, bId]);

  const canFight = A && B && A.id !== B.id && !loading;

  const fight = () => {
    if (!canFight) return;

    const baseA = calcPower(A);
    const baseB = calcPower(B);

    const bonusA = typeBonus(A.type, B.type);
    const bonusB = typeBonus(B.type, A.type);

    const finalA = baseA * (1 + bonusA);
    const finalB = baseB * (1 + bonusB);

    const log = [
      `Score brut A: ${baseA.toFixed(1)}`,
      `Score brut B: ${baseB.toFixed(1)}`,
      `Bonus type A: ${(bonusA * 100).toFixed(0)}%`,
      `Bonus type B: ${(bonusB * 100).toFixed(0)}%`,
      `Score final A: ${finalA.toFixed(1)}`,
      `Score final B: ${finalB.toFixed(1)}`,
    ];

    let winner = "draw";
    if (finalA > finalB) winner = "A";
    if (finalB > finalA) winner = "B";

    setResult({
      winner,
      aScore: finalA,
      bScore: finalB,
      log,
    });
  };

  const reset = () => setResult(null);

  const pickRandom = (side) => {
    if (all.length < 2) return;
    const pick = all[Math.floor(Math.random() * all.length)];
    if (side === "A") {
      if (String(pick.id) === String(bId)) return pickRandom("A");
      setAId(String(pick.id));
    } else {
      if (String(pick.id) === String(aId)) return pickRandom("B");
      setBId(String(pick.id));
    }
    setResult(null);
  };

  return (
    <div className="battleApp">
      <header className="battleTopbar">
        <button className="battleBack" onClick={() => navigate("/")}>← Pokédex</button>
        <div className="battleTitle">⚔️ Versus</div>
        <div className="battleSpacer" />
      </header>

      <main className="battleMain">
        {error && <div className="battleAlert error">{error}</div>}
        {loading && <div className="battleAlert">Chargement…</div>}

        <div className="battleArena">
          <div className="fighterCard">
            <div className="fighterHeader">
              <span className="fighterTag">A</span>
              <select value={aId} onChange={(e) => { setAId(e.target.value); setResult(null); }}>
                <option value="">Choisir…</option>
                {all.map((p) => (
                  <option key={p._id || p.id} value={p.id}>
                    #{pad3(p.id)} {p?.name?.french}
                  </option>
                ))}
              </select>
              <button className="miniBtn" onClick={() => pickRandom("A")} type="button">🎲</button>
            </div>

            {A ? (
              <div className="fighterBody">
                <div className="spriteBox">
                  <img src={A.image} alt={A?.name?.french} />
                </div>
                <div className="fighterName">{A?.name?.french}</div>
                <div className="typeIcons">
                  {Array.isArray(A.type) && A.type.map((t) => (
                    <img key={t} src={`/types/${t}.png`} alt={t} title={t} onError={(e)=>{e.currentTarget.style.display="none";}} />
                  ))}
                </div>
                <div className="powerLine">Power: <b>{calcPower(A).toFixed(0)}</b></div>
              </div>
            ) : (
              <div className="fighterEmpty">Choisis un Pokémon A</div>
            )}
          </div>

          <div className="vsColumn">
            <div className="vsBadge">VS</div>

            <button className="fightBtn" disabled={!canFight} onClick={fight} type="button">
              Lancer le combat
            </button>
            <button className="resetBtn" disabled={!result} onClick={reset} type="button">
              Reset
            </button>

            {result && (
              <div className="resultBox">
                {result.winner === "draw" ? (
                  <div className="winner draw">Match nul</div>
                ) : (
                  <div className="winner">
                    Gagnant: <b>{result.winner === "A" ? A?.name?.french : B?.name?.french}</b>
                  </div>
                )}

                <div className="scores">
                  <div>A: {result.aScore.toFixed(1)}</div>
                  <div>B: {result.bScore.toFixed(1)}</div>
                </div>

                <details className="log">
                  <summary>Détails calcul</summary>
                  <ul>
                    {result.log.map((l, i) => <li key={i}>{l}</li>)}
                  </ul>
                </details>
              </div>
            )}
          </div>

          <div className="fighterCard">
            <div className="fighterHeader">
              <span className="fighterTag">B</span>
              <select value={bId} onChange={(e) => { setBId(e.target.value); setResult(null); }}>
                <option value="">Choisir…</option>
                {all.map((p) => (
                  <option key={p._id || p.id} value={p.id}>
                    #{pad3(p.id)} {p?.name?.french}
                  </option>
                ))}
              </select>
              <button className="miniBtn" onClick={() => pickRandom("B")} type="button">🎲</button>
            </div>

            {B ? (
              <div className="fighterBody">
                <div className="spriteBox">
                  <img src={B.image} alt={B?.name?.french} />
                </div>
                <div className="fighterName">{B?.name?.french}</div>
                <div className="typeIcons">
                  {Array.isArray(B.type) && B.type.map((t) => (
                    <img key={t} src={`/types/${t}.png`} alt={t} title={t} onError={(e)=>{e.currentTarget.style.display="none";}} />
                  ))}
                </div>
                <div className="powerLine">Power: <b>{calcPower(B).toFixed(0)}</b></div>
              </div>
            ) : (
              <div className="fighterEmpty">Choisis un Pokémon B</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
