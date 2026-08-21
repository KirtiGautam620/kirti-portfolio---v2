import React from "react";
import Section from "./Section";
import { EDUCATION } from "../data/education";
import "../styles/Education.css";

export default function Education() {
  return (
    <Section index="05" label="ACADEMIC TIMELINE">
      <div className="edu">
        {EDUCATION.map((e) => (
          <div className="edu-row" key={e.school}>
            <span className="edu-span">{e.span}</span>
            <div className="edu-main">
              <h3>{e.line}</h3>
              <p>{e.school}</p>
            </div>
            <span className="edu-score">{e.score}</span>
          </div>
        ))}
      </div>
    </Section>
  );
}
