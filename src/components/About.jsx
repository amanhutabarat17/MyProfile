import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { state, subscribe, fine } from "../lib/engine";
import { tick } from "../lib/sound";
import { asset } from "../lib/asset";
import { Title, Magnetic, Shot } from "./ui";

/* Catatan tersembunyi. Yang punya `photos` muncul sebagai polaroid saat ditemukan. */
const secrets = [
  { x: "14%", y: "72%", text: "Enam kelas praktikum pernah saya dampingi sebagai asisten lab." },
  { x: "58%", y: "47%", text: "Skripsi saya: menebak arah harga saham energi terbarukan." },
  {
    x: "80%", y: "20%",
    text: "Kalau tidak sedang ngoding, saya menggambar. Beberapa fan art pensil saya:",
    photos: [
      { src: "/assets/sketches/shanks.webp", alt: "Fan art pensil Shanks (One Piece)" },
      { src: "/assets/sketches/zenitsu.webp", alt: "Fan art pensil Zenitsu (Demon Slayer)" },
      { src: "/assets/sketches/sukuna.webp", alt: "Fan art pensil Sukuna (Jujutsu Kaisen)" },
    ],
  },
];

/* Gelap-terang: isi seksi ini baru jelas ketika disorot */
export default function About() {
  const ref = useRef(null);
  const [found, setFound] = useState([]);
  const [lit, setLit] = useState(false);
  const [zoom, setZoom] = useState(null);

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

  useEffect(() => {
    if (!zoom) return;
    const key = (e) => e.key === "Escape" && setZoom(null);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [zoom]);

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
        <p className="hint">Arahkan senter ke kegelapan. Ada {secrets.length} catatan tersembunyi.</p>
        <div className="about-actions">
          <span>{found.length} / {secrets.length} ditemukan</span>
          <Magnetic className="btn" aria-pressed={lit} onClick={() => setLit(!lit)}>
            {lit ? "Padamkan" : "Nyalakan semua lampu"}
          </Magnetic>
        </div>
        <ul className="found" aria-live="polite">
          {found.map((i) => (
            <li key={i}>
              {secrets[i].text}
              {secrets[i].photos && (
                <div className="polaroids">
                  {secrets[i].photos.map((p, k) => (
                    <button key={p.src} className="polaroid" style={{ "--tilt": `${[-4, 3, -2][k % 3]}deg` }}
                      onClick={() => setZoom(p)} data-cursor="Lihat" aria-label={`Perbesar: ${p.alt}`}>
                      <Shot src={p.src} alt={p.alt} loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </li>
          ))}
          {done && <li className="reward">Puncak tercapai. Terima kasih sudah menjelajah sejauh ini.</li>}
        </ul>
      </div>
      {secrets.map((s, i) => (
        <button key={i} className={`secret ${found.includes(i) ? "got" : ""}`} style={{ left: s.x, top: s.y }}
          onClick={() => collect(i)} aria-label={`Catatan tersembunyi ${i + 1}`}>✦</button>
      ))}

      {zoom && createPortal(
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={zoom.alt} onClick={() => setZoom(null)}>
          <button className="close" aria-label="Tutup">×</button>
          <figure onClick={(e) => e.stopPropagation()}>
            <Shot src={zoom.src} alt={zoom.alt} />
            <figcaption>{zoom.alt}</figcaption>
          </figure>
        </div>,
        document.body,
      )}
    </section>
  );
}
