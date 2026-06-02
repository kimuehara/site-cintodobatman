/* graph.jsx — force-directed knowledge graph
   Physics + layout settle once, then positions / pan / zoom are written straight
   to the DOM each frame (no per-frame React re-render) so interaction stays smooth. */

const { useEffect, useRef, useState, useMemo, useCallback } = React;

const HOTSPOT = { concepts: -90, frameworks: -30, ai: 30, sites: 90, learning: 150, tedx: 210 };
const RADIUS  = 330;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function initSim(data) {
  const centers = {};
  Object.entries(HOTSPOT).forEach(([k, deg]) => {
    const rad = deg * Math.PI / 180;
    centers[k] = { x: Math.cos(rad) * RADIUS, y: Math.sin(rad) * RADIUS };
  });
  const nodes = data.nodes.map((n, i) => {
    const c = centers[n.c];
    const a = (i * 137.5) * Math.PI / 180;
    const jitter = 50 + Math.random() * 70;
    const deg = data.links.reduce((acc, l) => acc + ((l.s === n.id || l.t === n.id) ? 1 : 0), 0);
    return {
      ...n,
      cx: c.x, cy: c.y,
      x: c.x + Math.cos(a) * jitter,
      y: c.y + Math.sin(a) * jitter,
      vx: 0, vy: 0,
      r: 2.3 + Math.min(deg, 8) * 0.30,
      deg,
    };
  });
  const idx = new Map(nodes.map((n, i) => [n.id, i]));
  const links = data.links.map(l => ({
    si: idx.get(l.s), ti: idx.get(l.t), k: l.k, s: l.s, t: l.t,
    cross: data.nodes.find(n => n.id === l.s).c !== data.nodes.find(n => n.id === l.t).c,
  })).filter(l => l.si != null && l.ti != null);

  const state = { nodes, links, centers };
  // Pre-warm: settle the layout before first paint (no wander) so nodes start spread out.
  for (let i = 0; i < 380; i++) physics(state, { wander: false });
  return state;
}

function buildAdj(links) {
  const adj = new Map();
  for (const l of links) {
    if (!adj.has(l.s)) adj.set(l.s, new Set());
    if (!adj.has(l.t)) adj.set(l.t, new Set());
    adj.get(l.s).add(l.t);
    adj.get(l.t).add(l.s);
  }
  return adj;
}

function physics(state, opts = {}) {
  const { nodes, links } = state;
  const N = nodes.length;
  const damp = 0.80;
  const centerK = 0.0028;
  const repelK = 360;
  const linkRest = 100;
  const linkK = 0.018;
  const wander = opts.wander !== false;

  for (let i = 0; i < N; i++) {
    const n = nodes[i];
    n.vx += (n.cx - n.x) * centerK;
    n.vy += (n.cy - n.y) * centerK;
    n.vx += (-n.x) * 0.00035;
    n.vy += (-n.y) * 0.00035;
    if (wander) {
      n.vx += (Math.random() - 0.5) * 0.018;
      n.vy += (Math.random() - 0.5) * 0.018;
    }
  }

  // Pairwise repulsion
  for (let i = 0; i < N; i++) {
    const a = nodes[i];
    for (let j = i + 1; j < N; j++) {
      const b = nodes[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 9) d2 = 9;
      const d = Math.sqrt(d2);
      const f = repelK / d2;
      const fx = (dx / d) * f, fy = (dy / d) * f;
      a.vx -= fx; a.vy -= fy;
      b.vx += fx; b.vy += fy;
    }
  }

  // Spring on links
  for (const l of links) {
    const a = nodes[l.si], b = nodes[l.ti];
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const rest = l.cross ? linkRest * 1.5 : linkRest;
    const f = (d - rest) * linkK * l.k;
    const fx = (dx / d) * f, fy = (dy / d) * f;
    a.vx += fx; a.vy += fy;
    b.vx -= fx; b.vy -= fy;
  }

  // Integrate
  for (let i = 0; i < N; i++) {
    const n = nodes[i];
    n.vx *= damp; n.vy *= damp;
    const sp = Math.hypot(n.vx, n.vy);
    if (sp > 6) { n.vx = (n.vx / sp) * 6; n.vy = (n.vy / sp) * 6; }
    n.x += n.vx; n.y += n.vy;
  }
}

function computeFit(nodes, size, pad) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of nodes) {
    if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y; if (n.y > maxY) maxY = n.y;
  }
  const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
  const k = clamp(Math.min((size.w - pad * 2) / w, (size.h - pad * 2) / h), 0.32, 1.3);
  return { tx: -(minX + maxX) / 2, ty: -(minY + maxY) / 2, k };
}

const Graph = ({
  data,
  clusterMap,
  focusId,
  onFocus,
  activeClusters,
  query,
  paused,
}) => {
  const svgRef = useRef(null);
  const wrapRef = useRef(null);
  const gRef = useRef(null);                 // pan/zoom transform group
  const stateRef = useRef(null);
  const nodeElsRef = useRef(new Map());      // id -> <g>
  const linkElsRef = useRef([]);             // index -> <line>
  const coordRef = useRef(null);             // coords readout container
  const sizeRef = useRef({ w: 1, h: 1 });
  const viewRef = useRef({ tx: 0, ty: 0, k: 1 });
  const targetViewRef = useRef({ tx: 0, ty: 0, k: 1 });
  const dragRef = useRef(null);
  const pausedRef = useRef(paused);
  const [ready, setReady] = useState(false);
  const [hover, setHover] = useState(null);
  const [size, setSize] = useState({ w: 1, h: 1 });

  const adj = useMemo(() => buildAdj(data.links), [data]);

  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { sizeRef.current = size; }, [size]);

  // init + settle once
  useEffect(() => {
    nodeElsRef.current = new Map();
    linkElsRef.current = [];
    stateRef.current = initSim(data);
    setReady(true);
  }, [data]);

  // observe stage size
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setSize({ w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // single animation loop — imperative DOM writes only, no React re-render
  useEffect(() => {
    let raf;
    let frame = 0;
    const loop = () => {
      const st = stateRef.current;
      if (st) {
        if (!pausedRef.current) physics(st, {});

        const nodeEls = nodeElsRef.current;
        for (const n of st.nodes) {
          const el = nodeEls.get(n.id);
          if (el) el.setAttribute("transform", `translate(${n.x.toFixed(2)},${n.y.toFixed(2)})`);
        }
        const linkEls = linkElsRef.current;
        const L = st.links.length;
        for (let i = 0; i < L; i++) {
          const el = linkEls[i];
          if (!el) continue;
          const l = st.links[i];
          const a = st.nodes[l.si], b = st.nodes[l.ti];
          el.setAttribute("x1", a.x.toFixed(2));
          el.setAttribute("y1", a.y.toFixed(2));
          el.setAttribute("x2", b.x.toFixed(2));
          el.setAttribute("y2", b.y.toFixed(2));
        }
      }

      // ease pan/zoom toward target
      const v = viewRef.current, t = targetViewRef.current, e = 0.16;
      v.tx += (t.tx - v.tx) * e;
      v.ty += (t.ty - v.ty) * e;
      v.k  += (t.k  - v.k)  * e;
      if (gRef.current) {
        const s = sizeRef.current;
        gRef.current.setAttribute(
          "transform",
          `translate(${(s.w / 2 + v.tx * v.k).toFixed(2)},${(s.h / 2 + v.ty * v.k).toFixed(2)}) scale(${v.k.toFixed(4)})`
        );
      }
      if (coordRef.current && (frame++ % 4 === 0)) {
        coordRef.current.firstChild.textContent = "X · " + Math.round(-v.tx).toString().padStart(4, "0");
        coordRef.current.children[1].textContent = "Y · " + Math.round(-v.ty).toString().padStart(4, "0");
        coordRef.current.children[2].textContent = "Z · " + v.k.toFixed(2);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  // re-center on focus
  useEffect(() => {
    if (!focusId || !stateRef.current) return;
    const n = stateRef.current.nodes.find(x => x.id === focusId);
    if (!n) return;
    targetViewRef.current = { tx: -n.x, ty: -n.y, k: 1.8 };
  }, [focusId]);

  // auto-fit when not focused
  useEffect(() => {
    if (focusId || !ready || size.w < 50 || !stateRef.current) return;
    targetViewRef.current = computeFit(stateRef.current.nodes, size, 90);
  }, [size, focusId, ready]);

  // pan (window-level so it keeps tracking outside the svg)
  const onWinMove = useCallback(e => {
    const d = dragRef.current;
    if (!d) return;
    const k = targetViewRef.current.k;
    targetViewRef.current.tx = d.vx + (e.clientX - d.x) / k;
    targetViewRef.current.ty = d.vy + (e.clientY - d.y) / k;
  }, []);
  const onWinUp = useCallback(() => {
    dragRef.current = null;
    svgRef.current?.classList.remove("dragging");
    window.removeEventListener("mousemove", onWinMove);
    window.removeEventListener("mouseup", onWinUp);
  }, [onWinMove]);
  const onMouseDown = useCallback(e => {
    dragRef.current = { x: e.clientX, y: e.clientY, vx: targetViewRef.current.tx, vy: targetViewRef.current.ty };
    svgRef.current?.classList.add("dragging");
    window.addEventListener("mousemove", onWinMove);
    window.addEventListener("mouseup", onWinUp);
  }, [onWinMove, onWinUp]);

  // native (non-passive) wheel zoom so preventDefault works
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = e => {
      e.preventDefault();
      const t = targetViewRef.current;
      t.k = clamp(t.k * Math.exp(-e.deltaY * 0.0015), 0.32, 3.6);
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [ready]);

  const zoomBy = factor => {
    const t = targetViewRef.current;
    t.k = clamp(t.k * factor, 0.32, 3.6);
  };
  const recenter = () => {
    if (stateRef.current) targetViewRef.current = computeFit(stateRef.current.nodes, sizeRef.current, 90);
    else targetViewRef.current = { tx: 0, ty: 0, k: 1 };
  };

  const st = stateRef.current;
  const nodes = st ? st.nodes : [];
  const links = st ? st.links : [];

  const q = (query || "").trim().toLowerCase();
  const nodeActive = n => {
    if (activeClusters.size > 0 && !activeClusters.has(n.c)) return false;
    if (q && !(n.label.toLowerCase().includes(q) || (n.note || "").toLowerCase().includes(q))) return false;
    return true;
  };

  const spotlight = hover || focusId;
  const spotlightSet = spotlight ? new Set([spotlight, ...(adj.get(spotlight) || [])]) : null;
  const filtering = activeClusters.size > 0 || !!q;
  const activeById = useMemo(() => {
    const m = new Map();
    for (const n of nodes) m.set(n.id, nodeActive(n));
    return m;
  }, [nodes, activeClusters, q]);

  return (
    <div ref={wrapRef} style={{ width: "100%", height: "100%", position: "relative" }}>
      {ready && <svg ref={svgRef} onMouseDown={onMouseDown}>
        <defs>
          <radialGradient id="bgGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1a1a1a" stopOpacity="0.6" />
            <stop offset="60%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width={size.w} height={size.h} fill="url(#bgGlow)" style={{ pointerEvents: "none" }} />

        <g ref={gRef}>
          {/* Cluster halos */}
          {data.clusters.map(c => {
            const rad = HOTSPOT[c.id] * Math.PI / 180;
            const x = Math.cos(rad) * RADIUS;
            const y = Math.sin(rad) * RADIUS;
            const isActive = activeClusters.size === 0 || activeClusters.has(c.id);
            return (
              <g key={c.id} opacity={isActive ? 1 : 0.25} style={{ pointerEvents: "none" }}>
                <circle cx={x} cy={y} r="150" fill={c.accent} opacity="0.035" />
                <circle cx={x} cy={y} r="86" fill={c.accent} opacity="0.05" />
                <text
                  x={x} y={y - 165}
                  textAnchor="middle"
                  fontFamily="Barlow Condensed"
                  fontSize="11"
                  letterSpacing="4"
                  fill={c.accent}
                  opacity="0.75"
                  style={{ textTransform: "uppercase" }}
                >
                  {c.short}
                </text>
                <line x1={x} y1={y - 154} x2={x} y2={y - 146} stroke={c.accent} opacity="0.6" />
              </g>
            );
          })}

          {/* Links */}
          {links.map((l, i) => {
            let cls = "link";
            if (l.cross) cls += " cross";
            if (spotlight && (l.s === spotlight || l.t === spotlight)) cls += " hl";
            else if (spotlight) cls += " dim";
            if (filtering && (!activeById.get(l.s) || !activeById.get(l.t))) cls += " dim";
            return (
              <line
                key={i}
                ref={el => { linkElsRef.current[i] = el; }}
                className={cls}
              />
            );
          })}

          {/* Nodes */}
          {nodes.map(n => {
            const cluster = clusterMap[n.c];
            const isHover = hover === n.id;
            const isFocus = focusId === n.id;
            const inSpot = spotlightSet ? spotlightSet.has(n.id) : true;
            let cls = "node-group";
            if (isHover) cls += " hover";
            if (isFocus) cls += " focus";
            if (spotlightSet && !inSpot) cls += " dim";
            if (filtering && !activeById.get(n.id)) cls += " dim";

            const r = n.r * (isHover || isFocus ? 1.6 : 1);
            const haloR = isHover || isFocus ? 20 : 11;
            return (
              <g
                key={n.id}
                ref={el => { if (el) nodeElsRef.current.set(n.id, el); }}
                className={cls}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover(null)}
                onClick={(e) => { e.stopPropagation(); onFocus(n.id); }}
                style={{ color: cluster.accent }}
              >
                <circle className="node-halo" r={haloR} />
                <circle
                  className="node-circle"
                  r={r}
                  fill={cluster.accent}
                  stroke="#000"
                  strokeWidth="1.1"
                  style={{ filter: isFocus ? "drop-shadow(0 0 6px " + cluster.accent + ")" : "none" }}
                />
                <text
                  className="node-label"
                  x={r + 7}
                  y={3}
                  style={{ fontSize: (isHover || isFocus) ? 13 : 10 }}
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>}

      <div className="frame-corner tl" />
      <div className="frame-corner tr" />
      <div className="frame-corner bl" />
      <div className="frame-corner br" />

      <div className="coords" ref={coordRef}>
        <span>X · 0000</span>
        <span>Y · 0000</span>
        <span>Z · 1.00</span>
        <span>NODES · {data.nodes.length.toString().padStart(3, "0")}</span>
        <span>LINKS · {data.links.length.toString().padStart(3, "0")}</span>
      </div>

      <div className="zoom-ctrl">
        <button onClick={() => zoomBy(1.25)}>+</button>
        <button onClick={() => zoomBy(0.8)}>−</button>
        <button onClick={recenter} style={{ fontSize: 11 }}>◎</button>
      </div>
    </div>
  );
};

window.Graph = Graph;
