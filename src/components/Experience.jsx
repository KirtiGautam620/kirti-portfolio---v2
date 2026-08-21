import React from "react";
import Section from "./Section";
import { EXPERIENCE } from "../data/experience";
import "../styles/Experience.css";

export default function Experience() {
  return (
    <Section index="02" label="EXPERIENCE">
      {EXPERIENCE.map((job) => (
        <div className="exp" key={job.company}>
          <div className="exp-meta">
            <span className="exp-span">{job.span}</span>
            <h3>{job.company}</h3>
            <p className="exp-role">{job.role}</p>
            <div className="tags">
              {job.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
          <ul className="exp-list">
            {job.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      ))}
    </Section>
  );
}
