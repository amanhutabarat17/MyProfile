import { useEffect, useRef, useState } from "react";
import Subject from "./Subject";
import { Magnetic, useCastShadow } from "./ui";
import { state, subscribe, reduced } from "../lib/engine";
import { asset } from "../lib/asset";

const roles = ["Data Scientist", "Web Developer", "Backend Developer", "Software Engineer"];
const stats = [
  { num: "3.72", label: "IPK" },
  { num: "3.5", unit: "thn", label: "Lama Studi" },
  { num: "1", label: "Sertifikasi BNSP" },
];
// Awan yang "ditembus" kamera saat pembukaan: [x%, y%, ukuran vmax, arah x, arah y]
const clouds = [
  [20, 35, 90, -40, -10], [80, 30, 95, 40, -14], [50, 78, 110, 0, 34],
  [12, 80, 80, -36, 22], [88, 76, 85, 36, 20], [50, 22, 80, 0, -34], [50, 52, 100, 4, 6],
];

export default function Hero() {
  const root = useRef(null);
  const [ready, setReady] = useState(false);
  const [role, setRole] = useState(0);
  const statsRef = useCastShadow();

  useEffect(() => {
    // Mulai intro setelah gambar utama siap (maksimal 2,5 detik)
    const waits = ["crater", "subject"].map((n) => {
      const i = new Image();
      i.src = asset(`/assets/diorama/${n}.webp`);
      return i.decode().catch(() => {});
    });
    let done = false;
    const go = () => { if (!done) { done = true; setReady(true); } };
    Promise.all(waits).then(go);
    const t = setTimeout(go, 2500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setRole((r) => (r + 1) % roles.length), 2600);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const el = root.current;
    const subject = el.querySelector(".subject-wrap");
    return subscribe(() => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0) return;
      const s = subject.getBoundingClientRect();
      // sudut cahaya relatif terhadap dada subjek
      const dx = Math.max(-1, Math.min(1, (state.lx - (s.left + s.width * 0.36)) / (window.innerWidth * 0.45)));
      const dy = Math.max(0, Math.min(1, (state.ly - s.top) / s.height));
      const css = el.style;
      css.setProperty("--px", state.nx.toFixed(4));
      css.setProperty("--py", state.ny.toFixed(4));
      css.setProperty("--lx", `${state.lx}px`);
      css.setProperty("--ly", `${state.ly - r.top}px`);
      css.setProperty("--skew", `${(dx * 38).toFixed(2)}deg`);      // bayangan menjauhi cahaya
      css.setProperty("--len", (0.22 + dy * 0.34).toFixed(3));      // makin rendah, makin panjang
      css.setProperty("--scroll", Math.min(1, -r.top / r.height).toFixed(3));
    });
  }, []);

  return (
    <section id="hero" ref={root} className={`hero ${ready ? "in" : ""}`}>
      <div className="scene">
        {/* Layer 1: latar jauh (panorama dijahit dari video) */}
        <div className="layer bg">
          <img src={asset("/assets/diorama/crater.webp")} alt="Panorama kawah gunung" />
        </div>
        <div className="haze" />

        {/* Judul berada DI BELAKANG tubuh */}
        <h1 className="giant" aria-label="Aman Haggai Hutabarat">
          {["Aman", "Haggai"].map((w, wi) => (
            <span className="giant-word" key={w} aria-hidden="true">
              {[...w].map((c, i) => (
                <span key={i} style={{ "--d": `${0.9 + (wi * 5 + i) * 0.055}s` }}>{c}</span>
              ))}
            </span>
          ))}
        </h1>

        {/* Layer 2: subjek + bayangan */}
        <div className="layer subject-wrap">
          <img className="cast" src={asset("/assets/diorama/shadow.webp")} alt="" />
          <div className="subject-in"><Subject alt="Aman Haggai Hutabarat berdiri di atas batu di kawah gunung" /></div>
        </div>

        {/* Layer 3: kabut depan */}
        <div className="layer mist">
          <img src={asset("/assets/diorama/cloud.webp")} alt="" className="m1" />
          <img src={asset("/assets/diorama/cloud.webp")} alt="" className="m2" />
        </div>
        <div className="sunlight" />
        <div className="vignette" />
      </div>

      <div className="hero-info">
        <div className="who">
          <p className="surname" aria-hidden="true">Hutabarat</p>
          <p className="status"><i /> Open to Work</p>
          <p className="role">Saya seorang <b key={role} translate="no">{roles[role]}</b></p>
          <p className="lede">
            Membangun solusi digital yang berdampak, dari analitik data hingga aplikasi web modern.
            Berdedikasi pada kualitas, ketepatan, dan nilai nyata bagi pengguna.
          </p>
          <div className="cta">
            <Magnetic as="a" href="#projects" className="btn solid">View My Work</Magnetic>
            <Magnetic as="a" href="#contact" className="btn">Hire Me →</Magnetic>
          </div>
        </div>
        <div className="facts" ref={statsRef}>
          <p className="cert-badge">★ BNSP Certified<small>Sertifikasi Nasional</small></p>
          <dl>
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd className="cast-text">{s.num}{s.unit && <small>{s.unit}</small>}</dd>
              </div>
            ))}
          </dl>
          <p className="school">S1 Teknik Informatika<br />Universitas Methodist</p>
        </div>
      </div>

      <div className="intro" aria-hidden="true">
        {clouds.map(([x, y, size, dx, dy], i) => (
          <img key={i} src={asset("/assets/diorama/cloud.webp")} alt=""
            style={{ left: `${x}%`, top: `${y}%`, width: `${size}vmax`, "--dx": `${dx}vmax`, "--dy": `${dy}vmax`, "--r": `${i * 53}deg` }} />
        ))}
      </div>
    </section>
  );
}
