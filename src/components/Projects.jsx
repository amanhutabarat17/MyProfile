import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { webProjects, iotProjects } from "../data/projects";
import { state, subscribe, reduced } from "../lib/engine";
import { tick } from "../lib/sound";
import { Title, Magnetic, Shot, Clip } from "./ui";

const projects = [...webProjects, ...iotProjects];
const shotsOf = (p) => p.images?.length || 1;
const two = (n) => String(n).padStart(2, "0");

/* Panggung diorama: layar utama di depan, dua cuplikan berikutnya melayang di belakang.
   Semuanya ikut miring mengikuti kursor. */
function Stage({ project, shot, onShot, onOpen }) {
  const ref = useRef(null);
  const count = shotsOf(project);

  useEffect(() => {
    if (reduced) return;
    return subscribe(() => {
      const el = ref.current;
      if (!el || !el.offsetParent) return;
      el.style.transform = `rotateY(${(state.nx * 7).toFixed(2)}deg) rotateX(${(state.ny * -5).toFixed(2)}deg)`;
    });
  }, []);

  return (
    <div className="stage">
      <div className="stage-depth" ref={ref}>
        {project.images && [2, 1].filter((d) => d < count).map((d) => (
          <div className={`ghost g${d}`} key={d} aria-hidden="true">
            <Shot key={project.images[(shot + d) % count].path} src={project.images[(shot + d) % count].path} alt="" label=" " />
          </div>
        ))}
        <button className="screen" onClick={onOpen} data-cursor={project.video ? "Putar" : "Perbesar"} aria-label={`Buka ${project.title}`}>
          <span className="screen-bar"><i /><i /><i /></span>
          <span className="screen-body" key={`${project.title}-${shot}`}>
            {project.video
              ? <Clip src={project.video} label={project.title} muted loop autoPlay playsInline />
              : <Shot src={project.images[shot].path} alt={`${project.title} ${shot + 1}`} label={project.title} />}
          </span>
        </button>
      </div>
      <p className="caption" key={`c-${project.title}-${shot}`}>
        {project.video ? "Demo video sistem garasi" : project.images[shot].caption}
      </p>
      {count > 1 && (
        <div className="dots">
          {project.images.map((im, i) => (
            <button key={im.path} aria-label={`Gambar ${i + 1}`} aria-pressed={i === shot} onClick={() => onShot(i)} />
          ))}
          <span>{shot + 1} / {count}</span>
        </div>
      )}
    </div>
  );
}

/* Galeri geser untuk layar sempit */
function Swipe({ project, onOpen }) {
  if (project.video) {
    return (
      <div className="swipe">
        <button onClick={() => onOpen(0)} aria-label={`Putar video ${project.title}`}>
          <Clip src={project.video} label="Putar video" muted loop autoPlay playsInline />
        </button>
      </div>
    );
  }
  return (
    <div className="swipe">
      {project.images.map((im, i) => (
        <button key={im.path} onClick={() => onOpen(i)} aria-label={`Perbesar gambar ${i + 1}`}>
          <Shot src={im.path} alt={`${project.title} ${i + 1}`} label={project.title} />
        </button>
      ))}
    </div>
  );
}

function Lightbox({ project, start, onClose }) {
  const [current, setCurrent] = useState(start);
  const lock = useRef(false);
  const count = project.images?.length || 0;
  const go = (d) => count && setCurrent((c) => (c + d + count) % count);

  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = overflow; window.removeEventListener("keydown", key); };
    // dipasang sekali setiap lightbox dibuka
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wheel = (e) => {
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (count < 2 || lock.current || Math.abs(d) < 24) return;
    go(d > 0 ? 1 : -1);
    lock.current = true;
    setTimeout(() => (lock.current = false), 350);
  };
  const stop = (e) => e.stopPropagation();

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={project.title} onClick={onClose} onWheel={wheel}>
      <button className="close" aria-label="Tutup" onClick={onClose}>×</button>
      <p className="lb-title">{project.title} {count > 0 && <span>{current + 1} / {count}</span>}</p>
      <figure onClick={stop}>
        {project.video
          ? <Clip src={project.video} label="Video belum tersedia" controls autoPlay />
          : <Shot src={project.images[current].path} alt={`${project.title} ${current + 1}`} label={project.title} />}
        {count > 0 && <figcaption>{project.images[current].caption}</figcaption>}
      </figure>
      {count > 1 && (
        <>
          <button className="arrow prev" aria-label="Gambar sebelumnya" onClick={(e) => { stop(e); go(-1); }}>‹</button>
          <button className="arrow next" aria-label="Gambar berikutnya" onClick={(e) => { stop(e); go(1); }}>›</button>
        </>
      )}
    </div>,
    document.body,
  );
}

export default function Projects() {
  const [view, setView] = useState({ index: 0, shot: 0 });
  const [box, setBox] = useState(null);
  const chapters = useRef([]);
  const auto = useRef("0-0");

  // Scroll menentukan proyek yang aktif, sekaligus membalik cuplikannya satu per satu
  useEffect(() => subscribe(() => {
    const mid = window.innerHeight / 2;
    const index = chapters.current.findIndex((el) => {
      const r = el?.getBoundingClientRect();
      return r && r.top <= mid && r.bottom > mid;
    });
    if (index < 0) return;
    const r = chapters.current[index].getBoundingClientRect();
    const count = shotsOf(projects[index]);
    const shot = Math.max(0, Math.min(count - 1, Math.floor(((mid - r.top) / r.height - 0.12) * count)));
    const key = `${index}-${shot}`;
    if (key !== auto.current) {
      if (key.split("-")[0] !== auto.current.split("-")[0]) tick(700, 0.05);
      auto.current = key;
      setView({ index, shot });
    }
  }), []);

  const jump = (i) => {
    const el = chapters.current[i];
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + 2, behavior: reduced ? "auto" : "smooth" });
  };

  const active = projects[view.index];

  return (
    <section id="projects" className="section projects">
      <Title>Featured Projects</Title>
      <div className="show">
        <div className="chapters">
          {projects.map((p, i) => (
            <article key={p.title} ref={(el) => (chapters.current[i] = el)}
              className={`chapter ${i === view.index ? "on" : ""}`} style={{ "--n": shotsOf(p) }}>
              <div className="chapter-text">
                <p className="big-num" aria-hidden="true">{two(i + 1)}</p>
                <p className="eyebrow">{p.eyebrow}</p>
                <h3>{p.title}</h3>
                <Swipe project={p} onOpen={(start) => setBox({ project: p, start })} />
                <p className="desc">{p.desc}</p>
                <div className="tags">{p.tech.map((t) => <Magnetic as="span" key={t} className="tag">{t}</Magnetic>)}</div>
                <div className="cta">
                  <Magnetic className="btn solid" onClick={() => setBox({ project: p, start: i === view.index ? view.shot : 0 })}>
                    {p.video ? "Putar video" : "Lihat galeri"}
                  </Magnetic>
                  {p.link && <Magnetic as="a" className="btn" href={p.link} target="_blank" rel="noopener noreferrer">GitHub →</Magnetic>}
                  <span className="done">✓ Selesai</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="pin">
          <Stage project={active} shot={Math.min(view.shot, shotsOf(active) - 1)}
            onShot={(shot) => setView({ index: view.index, shot })}
            onOpen={() => setBox({ project: active, start: view.shot })} />
          <ol className="rail">
            {projects.map((p, i) => (
              <li key={p.title}>
                <button className={i === view.index ? "on" : ""} aria-label={p.title} title={p.title} onClick={() => jump(i)}>
                  {two(i + 1)}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <Magnetic as="a" className="btn all" href="https://github.com/amanhutabarat17" target="_blank" rel="noopener noreferrer">
        Lihat semua proyek di GitHub →
      </Magnetic>
      {box && <Lightbox project={box.project} start={box.start} onClose={() => setBox(null)} />}
    </section>
  );
}
