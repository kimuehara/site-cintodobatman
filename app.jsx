/* app.jsx — shell: hero -> knowledge graph */

const { useEffect, useRef, useState, useMemo } = React;

function HeroCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;if (!c) return;
    const ctx = c.getContext("2d");
    let raf;
    let w = 0,h = 0;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = c.clientWidth;h = c.clientHeight;
      c.width = w * dpr;c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Particle network
    const N = 90;
    const pts = Array.from({ length: N }, () => ({
      x: Math.random() * 1600, y: Math.random() * 900,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      r: Math.random() * 1.4 + 0.4
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      // scale to current canvas
      const sx = w / 1600,sy = h / 900;
      const scale = Math.max(sx, sy);
      // move
      for (const p of pts) {
        p.x += p.vx;p.y += p.vy;
        if (p.x < 0 || p.x > 1600) p.vx *= -1;
        if (p.y < 0 || p.y > 900) p.vy *= -1;
      }
      // links
      ctx.strokeStyle = "rgba(243,241,236,0.22)";
      ctx.lineWidth = 0.4;
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = pts[j].x - pts[i].x,dy = pts[j].y - pts[i].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 30000) {
            const a = (1 - d2 / 30000) * 0.5;
            ctx.strokeStyle = `rgba(243,241,236,${a * 0.35})`;
            ctx.beginPath();
            ctx.moveTo(pts[i].x * scale, pts[i].y * scale);
            ctx.lineTo(pts[j].x * scale, pts[j].y * scale);
            ctx.stroke();
          }
        }
      }
      // dots
      for (const p of pts) {
        ctx.fillStyle = "rgba(243,241,236,0.7)";
        ctx.beginPath();
        ctx.arc(p.x * scale, p.y * scale, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {cancelAnimationFrame(raf);window.removeEventListener("resize", resize);};
  }, []);
  return <canvas ref={ref} className="hero-canvas" />;
}

function Hero({ onEnter, gone, data, letter, accent }) {
  const [now, setNow] = useState(new Date());
  const [unmount, setUnmount] = useState(false);
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);
  useEffect(() => {
    if (!gone) return;
    const t = setTimeout(() => setUnmount(true), 1300);
    return () => clearTimeout(t);
  }, [gone]);
  if (unmount) return null;
  const t = now.toISOString().slice(0, 19).replace("T", " · ");
  return (
    <div className={"hero" + (gone ? " gone" : "")}>
      <HeroCanvas />
      <div className="hero-top">
        <div className="brand">PROJETO·{letter}</div>
        <div className="meta">
          <span></span>
          <span></span>
          <span>{t} UTC</span>
        </div>
      </div>

      <div className="hero-stage">
        <div className="eyebrow">CINTO DO BATMAN · REPERTÓRIO DE VIDA</div>
        <h1 style={{ fontFamily: "Rubik", fontSize: "80px" }}>PROJETO <span className="x" style={{ color: accent, fontFamily: "Quicksand" }}>{letter}</span></h1>
        <p className="hero-sub">
          Uma base de conhecimento que sai da lista e entra em órbita.<br />
          {data.nodes.length} pontos de conhecimento. {data.clusters.length} clusters.
          Um mapa vivo do que aprendi até aqui.
        </p>
        <div className="hero-cta">
          <button className="btn-primary" onClick={onEnter}>
            <span>Entrar no mapa</span>
            <span className="arrow">→</span>
          </button>
        </div>
      </div>

      <div className="hero-bottom">
        <div className="stats">
          <div><span>NÓS</span><span className="num">{String(data.nodes.length).padStart(3, "0")}</span></div>
          <div><span>CONEXÕES</span><span className="num">{String(data.links.length).padStart(3, "0")}</span></div>
          <div><span>CLUSTERS</span><span className="num">0{data.clusters.length}</span></div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div>SCROLL · CLICK · EXPLORE</div>
        </div>
      </div>

      <div className="loader" />
    </div>);

}

function Sidebar({ data, clusterMap, activeClusters, setActiveClusters, query, setQuery, focusedNode }) {
  const counts = useMemo(() => {
    const m = {};
    for (const n of data.nodes) m[n.c] = (m[n.c] || 0) + 1;
    return m;
  }, [data]);

  const toggle = (id) => {
    const next = new Set(activeClusters);
    if (next.has(id)) next.delete(id);else next.add(id);
    setActiveClusters(next);
  };

  return (
    <aside className="sidebar">
      <div className="sb-section search">
        <div className="sb-label">Buscar</div>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="filtrar conhecimento" />
      </div>

      <div className="sb-section">
        <div className="sb-label">Clusters</div>
        <div className="cluster-list">
          {data.clusters.map((c) => {
            const active = activeClusters.size === 0 || activeClusters.has(c.id);
            return (
              <div
                key={c.id}
                className={"cluster-row " + (activeClusters.has(c.id) ? "active " : "") + (activeClusters.size > 0 && !activeClusters.has(c.id) ? "dim" : "")}
                onClick={() => toggle(c.id)}>
                
                <span className="swatch" style={{ background: c.accent, color: c.accent }} />
                <span className="name">{c.short}</span>
                <span className="count">{String(counts[c.id]).padStart(2, "0")}</span>
              </div>);

          })}
        </div>
      </div>

      <div className="sb-section">
        <div className="sb-label">Legenda</div>
        <div className="legend-row">
          <span className="glyph">
            <svg width="14" height="6"><line x1="0" y1="3" x2="14" y2="3" stroke="#f3f1ec" strokeOpacity="0.5" strokeWidth="1" /></svg>
          </span>
          <span>conexão interna</span><span></span>
        </div>
        <div className="legend-row">
          <span className="glyph">
            <svg width="14" height="6"><line x1="0" y1="3" x2="14" y2="3" stroke="#f3f1ec" strokeOpacity="0.5" strokeWidth="1" strokeDasharray="2 3" /></svg>
          </span>
          <span>ponte cross-cluster</span><span></span>
        </div>
        <div className="legend-row">
          <span className="glyph">
            <svg width="14" height="14"><circle cx="7" cy="7" r="3" fill="#f3f1ec" /></svg>
          </span>
          <span>nó · ponto</span><span></span>
        </div>
      </div>

      <div className="sb-section" style={{ marginTop: "auto" }}>
        <div className="sb-label">Origem</div>
        <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "var(--ink-mute)", letterSpacing: "0.1em", lineHeight: 1.6 }}>
          TRELLO BOARD<br />
          Cinto do Batman — projeto X<br />
          {data.nodes.length} entradas · {data.clusters.length} cols.
        </div>
      </div>
    </aside>);

}

function Detail({ data, clusterMap, focusId, onFocus, onClose }) {
  if (!focusId) return null;
  const node = data.nodes.find((n) => n.id === focusId);
  if (!node) return null;
  const cluster = clusterMap[node.c];
  const related = data.links.
  filter((l) => l.s === focusId || l.t === focusId).
  map((l) => data.nodes.find((n) => n.id === (l.s === focusId ? l.t : l.s))).
  filter(Boolean);

  return (
    <aside className="detail">
      <button className="close-detail" onClick={onClose}>×</button>
      <div className="detail-card">
        <div className="kicker">
          <span className="swatch" style={{ background: cluster.accent, color: cluster.accent }} />
          <span>{cluster.label}</span>
        </div>
        <h2 className="title">{node.label}</h2>
        <p className="note">{node.note}</p>
        <div className="id-row">
          <span>ID · {node.id.toUpperCase()}</span>
          <span>CONEXÕES · {String(related.length).padStart(2, "0")}</span>
        </div>
        <div className="related-label">Conexões</div>
        <div className="related-list">
          {related.map((r) => {
            const cc = clusterMap[r.c];
            return (
              <div key={r.id} className="related-item" onClick={() => onFocus(r.id)}>
                <span className="swatch" style={{ background: cc.accent, color: cc.accent }} />
                <span className="related-title">{r.label}</span>
                <span className="arr">→</span>
              </div>);

          })}
        </div>
      </div>
    </aside>);

}

function Topbar({ activeClusters, setActiveClusters, paused, setPaused, onHome, letter }) {
  return (
    <div className="topbar">
      <div className="brand-mark">
        <span className="dot" />
        <span>PROJETO·{letter}</span>
        <span style={{ opacity: 0.4, marginLeft: 10 }}>/ KNOWLEDGE GRAPH</span>
      </div>
      <div className="topbar-meta" style={{ alignItems: "center" }}>
        <span style={{ opacity: 0.55 }}>06 CLUSTERS · 80 NODES</span>
      </div>
      <div className="tb-right">
        <button className={"tb-btn " + (activeClusters.size === 0 ? "active" : "")} onClick={() => setActiveClusters(new Set())}>Todos</button>
        <button className={"tb-btn " + (paused ? "active" : "")} onClick={() => setPaused((p) => !p)}>{paused ? "Mover" : "Pausar"}</button>
        <button className="tb-btn" onClick={onHome}>Início</button>
      </div>
    </div>);

}

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "letter": "Z",
  "accent": "#f3f1ec"
} /*EDITMODE-END*/;

function App() {
  const data = window.GRAPH_DATA;
  const clusterMap = useMemo(() => Object.fromEntries(data.clusters.map((c) => [c.id, c])), [data]);
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [entered, setEntered] = useState(false);
  const [activeClusters, setActiveClusters] = useState(new Set());
  const [query, setQuery] = useState("");
  const [focusId, setFocusId] = useState(null);
  const [paused, setPaused] = useState(false);

  return (
    <>
      <div className={"app " + (entered ? "live" : "") + (focusId ? " has-detail" : "")}>
        <Sidebar
          data={data}
          clusterMap={clusterMap}
          activeClusters={activeClusters}
          setActiveClusters={setActiveClusters}
          query={query}
          setQuery={setQuery}
          focusedNode={focusId} />
        
        <div className="stage">
          <Graph
            data={data}
            clusterMap={clusterMap}
            focusId={focusId}
            onFocus={setFocusId}
            activeClusters={activeClusters}
            query={query}
            paused={paused} />
          
        </div>
        <Detail
          data={data}
          clusterMap={clusterMap}
          focusId={focusId}
          onFocus={setFocusId}
          onClose={() => setFocusId(null)} />
        
        <Topbar
          activeClusters={activeClusters}
          setActiveClusters={setActiveClusters}
          paused={paused}
          setPaused={setPaused}
          onHome={() => setEntered(false)}
          letter={t.letter} />
        
      </div>

      <Hero onEnter={() => setEntered(true)} gone={entered} data={data} letter={t.letter} accent={t.accent} />

      <TweaksPanel>
        <TweakSection label="Marca" />
        <TweakSelect
          label="Letra"
          value={t.letter}
          options={["X", "Z", "K", "Q", "V", "Ø", "Σ", "λ", "∞"]}
          onChange={(v) => setTweak("letter", v)} />
        
        <TweakColor
          label="Destaque"
          value={t.accent}
          options={["#f3f1ec", "#e0533d", "#3d8be0", "#e0b53d", "#c44ce0"]}
          onChange={(v) => setTweak("accent", v)} />
        
      </TweaksPanel>
    </>);

}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);