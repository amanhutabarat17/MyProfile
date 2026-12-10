import { useEffect, useRef } from "react";
import { state, subscribe, fine, reduced } from "../lib/engine";
import { setSound, tick } from "../lib/sound";
import { useState } from "react";

const HOT = "a, button, input, textarea, [data-cursor]";

/* Kursor cair: meregang mengikuti arah gerak, membesar di elemen interaktif */
export default function Cursor() {
  const blob = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    if (!fine) return;
    document.documentElement.classList.add("has-cursor");
    let x = state.x, y = state.y, size = 18, target = 18;
    const over = (e) => {
      const hit = e.target.closest?.(HOT);
      const text = hit?.dataset.cursor;
      const typing = hit?.matches("input, textarea");
      target = typing ? 4 : text ? 84 : hit ? 52 : 18;
      label.current.textContent = text || "";
      blob.current.classList.toggle("tagged", Boolean(text));
      if (hit && !hit.contains(e.relatedTarget)) tick(1900, 0.025);
    };
    const down = (e) => { size *= 0.6; if (e.target.closest(HOT)) tick(900, 0.09); };
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerdown", down);
    const off = subscribe(() => {
      const dx = state.x - x, dy = state.y - y;
      x += dx * 0.24; y += dy * 0.24;
      size += (target - size) * 0.18;
      const stretch = reduced || target > 30 ? 0 : Math.min(Math.hypot(dx, dy) / 130, 0.55);
      const angle = Math.atan2(dy, dx);
      const el = blob.current;
      el.style.width = el.style.height = `${size}px`;
      el.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) rotate(${angle}rad) scale(${1 + stretch}, ${1 - stretch * 0.55})`;
      label.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    });
    return () => {
      off();
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerdown", down);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  if (!fine) return null;
  return (
    <>
      <div ref={blob} className="cursor" aria-hidden="true" />
      <div ref={label} className="cursor-label" aria-hidden="true" />
    </>
  );
}

export function SoundToggle() {
  const [on, setOn] = useState(false);
  return (
    <button
      className={`sound ${on ? "on" : ""}`}
      aria-pressed={on}
      aria-label={on ? "Matikan suara" : "Nyalakan suara"}
      onClick={() => { setSound(!on); setOn(!on); if (!on) setTimeout(() => tick(900, 0.09), 30); }}
    >
      <i /><i /><i /><i />
      <span>{on ? "Suara" : "Senyap"}</span>
    </button>
  );
}
