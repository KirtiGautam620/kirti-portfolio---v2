import React from "react";
import Section from "./Section";
import { SKILLS } from "../data/skills";
import "../styles/Skills.css";

export default function Skills() {
  return (
    <Section index="05" label="STACK">
      <div className="skills">
        {SKILLS.map((s) => (
          <div className="skill" key={s.n}>
            <div className="skill-head">
              <span>{s.n} //</span>
              <h3>{s.label}</h3>
            </div>
            <ul>
              {s.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
