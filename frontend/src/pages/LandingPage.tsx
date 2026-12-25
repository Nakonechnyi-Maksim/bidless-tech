import { useEffect, useId, useRef, useState, type ReactElement } from "react";
import starSrc from "../assets/star.png";
import logoBackSrc from "../assets/logo-back.png";
import logoFrontSrc from "../assets/logo-front.png";
import styles from "./LandingPage.module.css";
import { useNavigate } from "react-router-dom";

const CX = 866;
const CY = 447;
const RX = 838.0;
const RY = 127.0;
const TILT = -14.4;
const COEF = [
  0.99388, 0.00028, 0.00212, -0.01415, 0.00719, 0.00274, -0.01918, -0.04035,
  -0.01549, 0.01565, 0.01201, 0.01185, -0.00141, -0.00496, -0.00068,
];
const PERIOD = 8;
const TRAIL = 30;
const HOME: [number, number] = [617, 368];
const VIEW_W = 1774;
const VIEW_H = 887;

interface TablePoint {
  x: number;
  y: number;
  th: number;
  len: number;
}

interface RingPoint {
  x: number;
  y: number;
  depth: number;
}

const rot = (TILT * Math.PI) / 180;
const cr = Math.cos(rot);
const sr = Math.sin(rot);

const radius = (t: number): number => {
  let r = COEF[0];
  for (let k = 1; 2 * k < COEF.length; k++) {
    r += COEF[2 * k - 1] * Math.cos(k * t) + COEF[2 * k] * Math.sin(k * t);
  }
  return r;
};

const ringRaw = (t: number): [number, number] => {
  const r = radius(t);
  const x = RX * r * Math.cos(t);
  const y = RY * r * Math.sin(t);
  return [CX + x * cr - y * sr, CY + x * sr + y * cr];
};

const N = 2880;
const tbl: TablePoint[] = [];
let totalLen = 0;
{
  let prev = ringRaw(0);
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * Math.PI * 2;
    const p = ringRaw(th);
    totalLen += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    prev = p;
    tbl.push({ x: p[0], y: p[1], th, len: totalLen });
  }
}
const TOTAL = totalLen;

function ring(s: number): RingPoint {
  s = ((s % 1) + 1) % 1;
  const target = s * TOTAL;
  let lo = 0;
  let hi = N;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (tbl[mid].len <= target) lo = mid;
    else hi = mid;
  }
  const a = tbl[lo];
  const b = tbl[hi];
  const f = (target - a.len) / (b.len - a.len || 1);
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    depth: Math.sin(a.th + (b.th - a.th) * f),
  };
}

const scaleAt = (dep: number): number =>
  0.66 + 0.2 * dep + (0.14 * (1 + dep)) / 2;

let S0 = 0;
{
  let best = 1e9;
  for (let i = 0; i < N; i += 2) {
    const p = tbl[i];
    const d = Math.hypot(p.x - HOME[0], p.y - HOME[1]);
    if (d < best) {
      best = d;
      S0 = p.len / TOTAL;
    }
  }
}
const START = ring(S0);
const OFFSET: [number, number] = [HOME[0] - START.x, HOME[1] - START.y];

const ORBIT_PATH = (() => {
  let d = "";
  for (let i = 0; i <= 240; i++) {
    const p = tbl[Math.round((i / 240) * N)];
    d += `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }
  return d + "Z";
})();

const TRAIL_DOTS = Array.from({ length: TRAIL }, (_, i) => {
  const k = 1 - i / TRAIL;
  return { k, opacity: (0.7 * k * k).toFixed(3) };
});

const setVis = (el: SVGElement | null, show: boolean) => {
  if (el) el.setAttribute("visibility", show ? "visible" : "hidden");
};

const setDisplay = (el: SVGElement | null, show: boolean) => {
  if (el) el.style.display = show ? "" : "none";
};

export default function LandingPage(): ReactElement {
  const navigate = useNavigate();
  const uid = useId().replace(/:/g, "");
  const glowId = `glow-${uid}`;
  const haloId = `halo-${uid}`;
  const sprId = `spr-${uid}`;

  const [showPath, setShowPath] = useState(false);

  const haloBRef = useRef<SVGCircleElement>(null);
  const haloFRef = useRef<SVGCircleElement>(null);
  const starBRef = useRef<SVGUseElement>(null);
  const starFRef = useRef<SVGUseElement>(null);
  const dotsBRef = useRef<(SVGCircleElement | null)[]>([]);
  const dotsFRef = useRef<(SVGCircleElement | null)[]>([]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key.toLowerCase() === "p") setShowPath((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let raf = 0;
    let t0: number | null = null;

    const frame = (now: number) => {
      if (t0 === null) t0 = now;
      const ms = now - t0;
      const time = reduce ? 0 : ms;

      const s = S0 + time / (PERIOD * 1000);
      const p = ring(s);
      const fade = Math.exp(-time / 900);
      const x = p.x + OFFSET[0] * fade;
      const y = p.y + OFFSET[1] * fade;

      const blink = reduce
        ? 0.6
        : Math.pow(0.5 + 0.5 * Math.sin(ms / 240 + 2 * Math.sin(ms / 900)), 2);
      const sc = scaleAt(p.depth) * (1 + 0.1 * blink);
      const hr = (60 + 50 * blink) * scaleAt(p.depth);
      const ho = (0.3 + 0.7 * blink).toFixed(3);
      const inFront = p.depth > 0;

      for (const h of [haloBRef.current, haloFRef.current]) {
        if (!h) continue;
        h.setAttribute("cx", x.toFixed(1));
        h.setAttribute("cy", y.toFixed(1));
        h.setAttribute("r", hr.toFixed(1));
        h.setAttribute("opacity", ho);
      }
      setDisplay(haloFRef.current, inFront);
      setDisplay(haloBRef.current, !inFront);

      const tr = `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})`;
      starFRef.current?.setAttribute("transform", tr);
      starBRef.current?.setAttribute("transform", tr);
      setDisplay(starFRef.current, inFront);
      setDisplay(starBRef.current, !inFront);

      TRAIL_DOTS.forEach((o, i) => {
        const q = ring(s - (i + 1) * 0.0045);
        const showF = q.depth > 0;
        const rad = (1.5 + 7 * o.k * o.k) * scaleAt(q.depth);
        const pairs: [SVGCircleElement | null, boolean][] = [
          [dotsFRef.current[i], showF],
          [dotsBRef.current[i], !showF],
        ];
        for (const [el, show] of pairs) {
          if (!el) continue;
          el.setAttribute("cx", q.x.toFixed(1));
          el.setAttribute("cy", q.y.toFixed(1));
          el.setAttribute("r", rad.toFixed(2));
          setVis(el, show);
        }
      });

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const renderTrail = (refs: typeof dotsBRef) =>
    TRAIL_DOTS.map((o, i) => (
      <circle
        key={i}
        ref={(el) => {
          refs.current[i] = el;
        }}
        fill="#5df5b5"
        fillOpacity={o.opacity}
        visibility="hidden"
      />
    ));

  return (
    <div className={styles.root}>
      <main className={styles.main}>
        <div className={`${styles.logo} ${showPath ? styles.showPath : ""}`}>
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            role="img"
            aria-label="bidless.tech"
          >
            <defs>
              <filter
                id={glowId}
                x="-100%"
                y="-100%"
                width="300%"
                height="300%"
              >
                <feGaussianBlur stdDeviation="4" />
              </filter>
              <radialGradient id={haloId}>
                <stop offset="0" stopColor="#eafff5" stopOpacity="0.95" />
                <stop offset="0.25" stopColor="#5df5b5" stopOpacity="0.55" />
                <stop offset="1" stopColor="#5df5b5" stopOpacity="0" />
              </radialGradient>
              <image
                id={sprId}
                href={starSrc}
                x="-140"
                y="-89"
                width="216"
                height="151"
              />
            </defs>

            <image href={logoBackSrc} width={VIEW_W} height={VIEW_H} />
            <path className={styles.orbit} d={ORBIT_PATH} />
            <g>
              <g filter={`url(#${glowId})`}>{renderTrail(dotsBRef)}</g>
              <circle ref={haloBRef} fill={`url(#${haloId})`} />
              <use ref={starBRef} href={`#${sprId}`} />
            </g>

            <image href={logoFrontSrc} width={VIEW_W} height={VIEW_H} />
            <g>
              <g filter={`url(#${glowId})`}>{renderTrail(dotsFRef)}</g>
              <circle ref={haloFRef} fill={`url(#${haloId})`} />
              <use ref={starFRef} href={`#${sprId}`} />
            </g>
          </svg>
        </div>

        <div className={styles.actions}>
          <div
            className={styles.primaryButton}
            onClick={() => navigate("/login")}
          >
            Войти
          </div>
          <div
            className={styles.secondaryButton}
            onClick={() => navigate("/register")}
          >
            Зарегистрироваться
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} bidless.tech Все права защищены святой
        водой
      </footer>
    </div>
  );
}
