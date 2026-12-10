import { experienceData } from "../data/experience";
import { Title, Magnetic, useCastShadow } from "./ui";

function Item({ exp, i }) {
  const ref = useCastShadow();
  return (
    <article ref={ref} className="xp">
      <span className="xp-num cast-text" aria-hidden="true">0{i + 1}</span>
      <div className="xp-body">
        <p className="eyebrow">{exp.period}</p>
        <h3>{exp.role}</h3>
        <p className="company">{exp.company}</p>
        <p className="desc">{exp.desc}</p>
        <div className="tags">
          {exp.tech.map((t) => <Magnetic as="span" key={t} className="tag">{t}</Magnetic>)}
        </div>
      </div>
    </article>
  );
}

export default function Experience() {
  return (
    <section id="experience" className="section">
      <Title>Work Experience</Title>
      {experienceData.map((exp, i) => <Item key={i} exp={exp} i={i} />)}
      <div className="skills">
        {["Python", "Machine Learning", "React", "Data Visualization", "SQL", "Laravel", "Java", "JavaScript"].map((t) => (
          <Magnetic as="span" key={t} className="tag big" strength={0.45}>{t}</Magnetic>
        ))}
      </div>
    </section>
  );
}
