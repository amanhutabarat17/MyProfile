import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { certData } from "../data/certs";
import { asset } from "../lib/asset";
import { Title, Shot } from "./ui";

/* Foto acara jadi latar seksi; makin terang saat sertifikatnya dipilih */
const backdrop = certData.find((c) => c.moment);

/* Tenang dan mudah dibaca: daftar di kiri, satu sertifikat utuh di kanan */
export default function Certifications() {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(null);
  const current = certData[active];
  const spotlight = backdrop && current === backdrop;

  useEffect(() => {
    if (!zoom) return;
    const key = (e) => e.key === "Escape" && setZoom(null);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [zoom]);

  return (
    <section id="certifications" className={`section certs ${backdrop ? "has-bg" : ""} ${spotlight ? "spotlight" : ""}`}>
      <Title calm>Certifications</Title>
      {backdrop && (
        <div className="certs-bg" aria-hidden="true">
          <img src={asset(backdrop.moment)} alt="" loading="lazy" decoding="async" />
        </div>
      )}
      {backdrop?.momentCaption && <p className="certs-credit">{backdrop.momentCaption}</p>}
      <div className="certs-grid">
        <ul className="cert-list">
          {certData.map((c, i) => (
            <li key={c.name} className={i === active ? "on" : ""}>
              <button className="cert-row" aria-pressed={i === active}
                onClick={() => setActive(i)} onFocus={() => setActive(i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}>
                <span className="cert-year">{c.year}</span>
                <strong>{c.name}</strong>
                <span className="issuer">{c.issuer}</span>
              </button>
              <button className="cert-inline" onClick={() => setZoom(c)} aria-label={`Perbesar ${c.name}`}>
                <Shot src={c.image} alt={c.name} label={c.badge} />
              </button>
            </li>
          ))}
        </ul>

        <div className="cert-view">
          <button className="cert-paper" key={current.name} onClick={() => setZoom(current)} data-cursor="Lihat" aria-label={`Perbesar ${current.name}`}>
            <Shot src={current.image} alt={current.name} label={current.badge} />
          </button>
          <p className="eyebrow">{current.type} · {current.badge}</p>
          <p className="desc">{current.description}</p>
        </div>
      </div>

      {zoom && createPortal(
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={zoom.name} onClick={() => setZoom(null)}>
          <button className="close" aria-label="Tutup">×</button>
          <figure onClick={(e) => e.stopPropagation()}>
            <Shot src={zoom.image} alt={zoom.name} />
            <figcaption><b>{zoom.name}</b><br />{zoom.issuer} · {zoom.year}</figcaption>
          </figure>
        </div>,
        document.body,
      )}
    </section>
  );
}
