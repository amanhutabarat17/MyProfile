import { useEffect, useRef, useState } from "react";
import { state, subscribe, fine } from "../lib/engine";
import { tick } from "../lib/sound";
import { asset } from "../lib/asset";
import { Title, Magnetic } from "./ui";

const secrets = [
  { x: "14%", y: "72%", text: "Enam kelas praktikum pernah saya dampingi sebagai asisten lab." },
  { x: "58%", y: "47%", text: "Skripsi saya: menebak arah harga saham energi terbarukan." },
  { x: "86%", y: "78%", text: "Saya juga pernah membuat garasi yang bisa dibuka dari HP." },
];

/* Gelap-terang: isi seksi ini baru jelas ketika disorot */
export default function About() {
  const ref = useRef(null);
  const [found, setFound] = useState([]);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const el = ref.current;
    return subscribe((now) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      // di layar sentuh yang diam, senter berjalan sendiri melintasi seksi
      const idle = !fine && now - state.moved > 2500;
      const x = idle ? r.width * (0.5 + Math.cos(now / 2200) * 0.4) : state.lx - r.left;
      const y = idle ? r.height * (0.5 + Math.sin(now / 1700) * 0.3) : state.ly - r.top;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
    });
  }, []);

  const collect = (i) => {
    tick(1200 + i * 300, 0.12);
    setFound((f) => (f.includes(i) ? f : [...f, i]));
  };
  const done = found.length === secrets.length;

  return (
    <section id="about" ref={ref} className={`about ${lit || done ? "lit" : ""}`}>
      <div className="about-view" style={{ backgroundImage: `url(${asset("/assets/diorama/valley.webp")})` }} />
      <div className="about-inner">
        <Title>Di Balik Kabut</Title>
        <p className="about-text">
          Saya Aman, lulusan Teknik Informatika Universitas Methodist. Saya suka pekerjaan yang
          membuat hal rumit jadi terang: membaca data, merancang aplikasi web dari ujung ke ujung,
          sampai menyambungkan sensor dan mikrokontroler.
        </p>
        <p className="hint">Arahkan senter ke kegelapan. Ada tiga catatan tersembunyi.</p>
        <div className="about-actions">
          <span>{found.length} / {secrets.length} ditemukan</span>
          <Magnetic className="btn" aria-pressed={lit} onClick={() => setLit(!lit)}>
            {lit ? "Padamkan" : "Nyalakan semua lampu"}
          </Magnetic>
        </div>
        <ul className="found" aria-live="polite">
          {found.map((i) => <li key={i}>{secrets[i].text}</li>)}
          {done && <li className="reward">Puncak tercapai. Terima kasih sudah menjelajah sejauh ini.</li>}
        </ul>
      </div>
      {secrets.map((s, i) => (
        <button key={i} className={`secret ${found.includes(i) ? "got" : ""}`} style={{ left: s.x, top: s.y }}
          onClick={() => collect(i)} aria-label={`Catatan tersembunyi ${i + 1}`}>✦</button>
      ))}
    </section>
  );
}
