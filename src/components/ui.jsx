import { useEffect, useRef, useState } from "react";
import { state, subscribe, reduced, fine } from "../lib/engine";
import { asset } from "../lib/asset";

/* Elemen magnetik: tertarik ke kursor, memantul dengan pegas saat dilepas */
export function Magnetic({ as: Tag = "button", strength = 0.32, className = "", children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!fine || reduced) return;
    const el = ref.current;
    let x = 0, y = 0, vx = 0, vy = 0;
    return subscribe(() => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > window.innerHeight + 80) return;
      const dx = state.x - (r.left - x + r.width / 2);
      const dy = state.y - (r.top - y + r.height / 2);
      const near = Math.abs(dx) < r.width / 2 + 36 && Math.abs(dy) < r.height / 2 + 36;
      vx = (vx + ((near ? dx * strength : 0) - x) * 0.14) * 0.76;
      vy = (vy + ((near ? dy * strength : 0) - y) * 0.14) * 0.76;
      x += vx; y += vy;
      el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
    });
  }, [strength]);
  return <Tag ref={ref} className={`mag ${className}`} {...rest}>{children}</Tag>;
}

/* Judul besar: huruf menjauh saat disapu kursor + miring mengikuti kecepatan scroll */
export function Title({ children, as: Tag = "h2", className = "", calm = false }) {
  const ref = useRef(null);
  useEffect(() => {
    if (reduced || calm) return;
    const el = ref.current;
    const letters = [...el.querySelectorAll("[data-l]")];
    const pos = letters.map(() => ({ x: 0, y: 0 }));
    return subscribe(() => {
      const box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      el.style.transform = `skewX(${Math.max(-5, Math.min(5, state.velocity * -0.2)).toFixed(2)}deg)`;
      if (!fine) return;
      letters.forEach((l, i) => {
        const p = pos[i];
        const cx = box.left + l.offsetLeft + l.offsetWidth / 2;
        const cy = box.top + l.offsetTop + l.offsetHeight / 2;
        const dx = cx - state.x, dy = cy - state.y;
        const d = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 1 - d / 130) * 26;
        p.x += ((dx / d) * f - p.x) * 0.14;
        p.y += ((dy / d) * f - p.y) * 0.14;
        l.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      });
    });
  }, [children, calm]);
  return (
    <Tag ref={ref} className={`title ${className}`} aria-label={children}>
      {children.split(" ").map((word, w) => (
        <span className="word" key={w} aria-hidden="true">
          {[...word].map((c, i) => <span data-l key={i}>{c}</span>)}
        </span>
      ))}
    </Tag>
  );
}

/* Bayangan panjang yang menjauhi cahaya kursor */
export function useCastShadow() {
  const ref = useRef(null);
  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    return subscribe(() => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const dx = r.left + r.width / 2 - state.lx;
      const dy = r.top + r.height / 2 - state.ly;
      const d = Math.hypot(dx, dy) || 1;
      const len = Math.max(0, 1 - d / 700) * 46;
      el.style.setProperty("--sx", `${((dx / d) * len).toFixed(1)}px`);
      el.style.setProperty("--sy", `${((dy / d) * len).toFixed(1)}px`);
      el.style.setProperty("--mx", `${state.lx - r.left}px`);
      el.style.setProperty("--my", `${state.ly - r.top}px`);
    });
  }, []);
  return ref;
}

/* Gambar dengan cadangan yang tetap rapi bila file belum ada */
export function Shot({ src, alt, label, ...rest }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  if (broken) return <div className="shot-missing" {...rest}><span>{label || alt}</span></div>;
  return <img src={asset(src)} alt={alt} onError={() => setBroken(true)} {...rest} />;
}

export function Clip({ src, label, ...rest }) {
  const [broken, setBroken] = useState(false);
  if (broken) return <div className="shot-missing"><span>{label}</span></div>;
  return <video src={asset(src)} onError={() => setBroken(true)} {...rest} />;
}
