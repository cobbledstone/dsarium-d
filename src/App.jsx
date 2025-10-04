import React, { useMemo, useState } from "react";

import { ISLANDS, findIslandLevel, getNextLevelRef, islandStatusLabel } from "./data.js";
import island1 from "./assets/island 1.png";
import island2 from "./assets/island 2.png";
import isleExpanded from "./assets/isleexpanded.png";
import { ArrayVisualizer } from "./visualizers.jsx";

function Brand() {
  return <div className="brand"></div>;
}

function Intro({ onStart, username }) {
  return (
    <div className="intro">
      <Brand />
      <div className="intro-hero">
        <h1>Welcome to DSARIUM</h1>
        <p>Gamify your journey through Data Structures & Algorithms.</p>
      </div>
      <div className="intro-body">
        <div className="intro-panel card">
          <div className="dialog">
            <p>
              Ahoy, {username || "Sailor"}! I be Jack, your trusty pirate guide. The seas be cursed by the demon king
              Anosiliyo, and each island—home to a data structure—be seized by his generals. Clear the islands by
              solving coding challenges, slay the lackeys, and defeat each general. When all waters be freed, we sail to
              the dark castle and face the demon king himself!
            </p>
          </div>
          <div className="intro-actions">
            <button className="btn accent" onClick={onStart}>Sail to the Map</button>
          </div>
          <div className="jack-avatar" />
        </div>
      </div>
    </div>
  );
}
function MapIsland({ island, cleared, unlocked, onEnter }) {
  const cls = cleared ? "island cleared" : unlocked ? "island unlocked" : "island locked";
  const bg = island.id === "primus" ? island1 : island.id === "contigua" ? island2 : null;
  const style = {
    cursor: unlocked ? "pointer" : "not-allowed",
    backgroundImage: bg ? `url(${bg})` : undefined,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
  return (
    <div className={`${cls} card`} onClick={() => unlocked && onEnter(island.id)} style={style}>
      <div className="name">{island.name}</div>
      <div className="status">{islandStatusLabel(island)}</div>
      {island.boss && <div className="boss-badge">General {island.boss.name}</div>}
    </div>
  );
}

function IslandDetail({ island, progress, onBack, onEnterLevel }) {
  const unlockedIdx = (progress.islandLevels[island.id]?.levelIdx ?? 0);
  // Preload lackey and general images (eager URLs)
  const lackeyImgsRaw = import.meta.glob("./assets/lackeys/*.{png,jpg,jpeg,webp,gif}", { eager: true, as: "url" });
  const generalImgsRaw = import.meta.glob("./assets/generals/*.{png,jpg,jpeg,webp,gif}", { eager: true, as: "url" });
  
  const lackeyImgs = Object.values(lackeyImgsRaw);
  const generalImgs = Object.values(generalImgsRaw);
  const generalImg = generalImgs[0];
  
  console.log("Lackey images loaded:", lackeyImgs.length, lackeyImgs);
  console.log("General images loaded:", generalImgs.length, generalImgs);
  
  // Node positions (rough curve across the map). Provide up to 6 for Contigua.
  const nodes = [
    { left: "10%", top: "65%" },
    { left: "28%", top: "45%" },
    { left: "46%", top: "60%" },
    { left: "64%", top: "40%" },
    { left: "80%", top: "58%" },
    { left: "92%", top: "45%" },
  ];
  const bg = isleExpanded;

  return (
    <div className="isle-detail">
      <div className="level-top row">
        <div className="brand" />
        <div style={{ flex: 1 }} />
        <button className="btn" onClick={onBack}>Back</button>
      </div>
      <div className="isle-canvas" style={{ backgroundImage: `url(${bg})` }}>
        {/* routes between nodes */}
        {nodes.slice(0, -1).map((p, i) => (
          <div key={`route-${i}`} className="route" data-from={i} data-to={i + 1} />
        ))}
        {island.levels.slice(0, nodes.length).map((lvl, i) => {
          const locked = false; // temporarily unlock all levels
          const isBoss = !!lvl.boss || i === island.levels.slice(0, nodes.length).length - 1;
          const badgeImg = isBoss ? generalImg : lackeyImgs[i % lackeyImgs.length];
          const pos = nodes[i];
          return (
            <div key={lvl.id} className="node-wrap" style={{ left: pos.left, top: pos.top }}>
              <div className="badge">
                {badgeImg && (
                  <img
                    className={isBoss ? "boss-img" : "lackey-img"}
                    src={badgeImg}
                    alt={isBoss ? island.general?.name || "General" : "Lackey"}
                  />
                )}
                {isBoss ? (
                  <div className="badge-name">{island.general?.name || "General"}</div>
                ) : (
                  <div className="lackey-name">{
                    (island.id === "primus"
                      ? (["integer","string","float","boolean"][i] || "lackey")
                      : island.id === "contigua"
                        ? (["insert","delete","search","sort","traverse"][i] || "lackey")
                        : "lackey") + " level"
                  }</div>
                )}
              </div>
              <button
                className={`node ${locked ? "locked" : "unlocked"} ${isBoss ? "boss" : "lackey"}`}
                disabled={locked}
                onClick={() => !locked && onEnterLevel(lvl.id)}
                title={lvl.title}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Map({ progress, onEnterIsland, onBack }) {
  return (
    <div className="map">
      <div className="level-top row">
        <Brand />
        <div style={{ flex: 1 }} />
        <button className="btn" onClick={onBack}>Back</button>
      </div>
      <div className="sea">
        <div className="island-row">
          {ISLANDS.map((isl, idx) => {
            const cleared = progress.clearedIslands.has(isl.id);
            const unlocked = idx === 0 || isl.id === "contigua" || progress.clearedIslands.has(ISLANDS[idx - 1].id);
            return (
              <MapIsland key={isl.id} island={isl} cleared={cleared} unlocked={unlocked} onEnter={onEnterIsland} />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Lives({ lives }) {
  return (
    <div className="lives">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className={`life ${i < lives ? "active" : ""}`} />
      ))}
    </div>
  );
}

function JackBox({ title, text }) {
  return (
    <div className="jack-box">
      <div className="jack-mini" />
      <div className="dialog">
        {title && <div style={{ color: "var(--accent)", marginBottom: 6 }}>{title}</div>}
        <div>{text}</div>
      </div>
    </div>
  );
}

function Visualizer({ islandId, levelId, config }) {
  if (islandId === "contigua" && config?.viz) {
    return <ArrayVisualizer mode={config.viz.mode} initial={config.viz.initial} target={config.viz.target} />;
  }
  return <div className="sub">No visualizer for this level.</div>;
}

function Level({ user, island, level, onResult, onLoseLife, lives, onBack, onVictory }) {
  const [code, setCode] = useState(level.starterCode || "/* Write C code only */\n#include <stdio.h>\nint main(){\n  // Your code here\n  return 0;\n}\n");
  const [userInput, setUserInput] = useState(level.test.input);
  const [userOutput, setUserOutput] = useState("");
  const [runMsg, setRunMsg] = useState("");
  const [showVictory, setShowVictory] = useState(false);

  const run = async () => {
    try {
      setRunMsg("Running on backend...");
      const resp = await fetch("http://localhost:3000/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: "c", code, stdin: level.test.input || "" }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setRunMsg(`Runner error: ${data.error || resp.statusText}`);
        onLoseLife();
        return;
      }
      const expected = (level.test.expected || "").trim();
      const actual = (data.stdout || "").trim();
      if (actual === expected) {
        setRunMsg("Correct! Lackey defeated.");
        onResult(true);
        setShowVictory(true);
      } else {
        setRunMsg(`Wrong output.\nExpected:\n${expected}\nGot:\n${actual}\nStderr:\n${data.stderr || ""}`);
        onLoseLife();
      }
    } catch (e) {
      setRunMsg(`Runner failed: ${String(e)}`);
      onLoseLife();
    }
  };

  return (
    <div className="level">
      <div className="level-top row">
        <Brand />
        <div style={{ flex: 1 }} />
        <button className="btn" onClick={onBack}>Back</button>
        <Lives lives={lives} />
      </div>
      <div className="level-grid">
        <div className="pane card">
          <h3>Jack's Brief</h3>
          <div className="sub">Island: {island.name} • Level: {level.title}</div>
          <JackBox title={`About ${island.topic}`} text={level.jackExplain} />
          <div style={{ height: 8 }} />
          {level.viz && (
            <>
              <h3>Visualizer</h3>
              <Visualizer islandId={island.id} levelId={level.id} config={level} />
            </>
          )}
          <div style={{ height: 8 }} />
          <h3>Samples</h3>
          <div className="io-grid">
            <div>
              <div className="sub">Test Input</div>
              <textarea value={userInput} onChange={(e) => setUserInput(e.target.value)} rows={6} />
            </div>
            <div>
              <div className="sub">Expected Output</div>
              <pre className="output">{level.test.expected}</pre>
            </div>
          </div>
        </div>
        <div className="pane card">
          <h3>Code in C only</h3>
          <div className="sub">Write your solution below, then paste your program output (for the provided test input) and click Run.</div>
          <textarea className="code-editor" value={code} onChange={(e) => setCode(e.target.value)} />
          <div className="row">
            <button className="btn primary" onClick={run}>Run</button>
            <div className="sub">Runner is powered by backend now.</div>
          </div>
          <div className="io-grid" style={{ marginTop: 8 }}>
            <div>
              <div className="sub">Program Output (paste here)</div>
              <textarea rows={6} value={userOutput} onChange={(e) => setUserOutput(e.target.value)} />
            </div>
            <div>
              <div className="sub">Run Result</div>
              <pre className="output">{runMsg}</pre>
            </div>
          </div>
        </div>
      </div>

      {showVictory && (
        <div className="modal-backdrop">
          <div className="modal card">
            <h3 className="title">Lackey defeated!</h3>
            <div className="body">
              <JackBox title="Jack" text={"Well fought! The path ahead is unlocked. Sail on to the next point on the map."} />
            </div>
            <div className="actions">
              <button className="btn accent" onClick={() => { setShowVictory(false); onVictory && onVictory(); }}>Return to Map</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [username] = useState("Captain"); // stubbed test user
  const [progress, setProgress] = useState({
    clearedIslands: new Set(),
    islandLevels: {}, // { [islandId]: { levelIdx: number, lives: number } }
  });
  const [currentRef, setCurrentRef] = useState(null); // { islandId, levelId }
  const [screen, setScreen] = useState("intro"); // default screen when app starts

  const enterMap = () => setScreen("map");

  const enterIsland = (islandId) => {
    setProgress((p) => ({
      ...p,
      islandLevels: {
        ...p.islandLevels,
        [islandId]: p.islandLevels[islandId] || { levelIdx: 0, lives: 5 },
      },
    }));
    setCurrentRef({ islandId, levelId: null });
    setScreen("island");
  };

  const stateFor = (islandId) => progress.islandLevels[islandId] || { levelIdx: 0, lives: 5 };

  const current = useMemo(() => {
    if (!currentRef) return null;
    return findIslandLevel(currentRef.islandId, currentRef.levelId);
  }, [currentRef]);

  const onLoseLife = () => {
    if (!current) return;
    const { island } = current;
    setProgress((p) => {
      const s = stateFor(island.id);
      const lives = Math.max(0, (s.lives ?? 5) - 1);
      let next = { ...p.islandLevels, [island.id]: { ...s, lives } };
      // If lives exhausted, reset to first level
      if (lives === 0) {
        next[island.id] = { levelIdx: 0, lives: 5 };
        setCurrentRef({ islandId: island.id, levelId: island.levels[0].id });
      }
      return { ...p, islandLevels: next };
    });
  };

  const onResult = (ok) => {
    if (!current) return;
    const { island, levelIndex } = current;
    if (!ok) return;
    // advance level
    const nextRef = getNextLevelRef(island.id, levelIndex);
    setProgress((p) => {
      const s = stateFor(island.id);
      if (nextRef) {
        return { ...p, islandLevels: { ...p.islandLevels, [island.id]: { levelIdx: levelIndex + 1, lives: 5 } } };
      }
      // island cleared
      const newSet = new Set(p.clearedIslands);
      newSet.add(island.id);
      return { ...p, clearedIslands: newSet };
    });
    // do not navigate here; Level will show victory popup and then call onVictory
  };

  if (screen === "intro") {
    return <Intro username={username} onStart={enterMap} />;
  }

  if (screen === "map") {
    return <Map progress={progress} onEnterIsland={enterIsland} onBack={() => setScreen("intro")} />;
  }

  if (screen === "island" && currentRef) {
    const island = ISLANDS.find((i) => i.id === currentRef.islandId) || ISLANDS[0];
    const onEnterLevel = (levelId) => {
      setCurrentRef({ islandId: island.id, levelId });
      setScreen("level");
    };
    return (
      <IslandDetail
        island={island}
        progress={progress}
        onBack={() => setScreen("map")} 
        onEnterLevel={onEnterLevel}
      />
    );
  }
  if (screen === "level" && current) {
    const { island, level, levelIndex } = current;
    const lives = stateFor(island.id).lives ?? 5;
    const boss = levelIndex === island.levels.length - 1;
    return (
      <Level
        user={username}
        island={island}
        level={level}
        boss={boss}
        lives={lives}
        onLoseLife={onLoseLife}
        onResult={onResult}
        onBack={() => setScreen("map")}
        onVictory={() => { setCurrentRef({ islandId: island.id, levelId: null }); setScreen("island"); }}
      />
    );
  }

  return <div className="center">Loading...</div>;
}

