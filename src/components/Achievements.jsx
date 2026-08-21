import React from "react";
import Section from "./Section";
import { ACHIEVEMENTS } from "../data/achievements";
import "../styles/Achievements.css";

export default function Achievements() {
  return (
    <Section index="06" label="ACHIEVEMENTS">
      <div className="ach">
        {ACHIEVEMENTS.map((a) => (
          <div className="ach-row" key={a.title}>
            <span className="ach-span">{a.span}</span>
            <div>
              <h3>{a.title}</h3>
              <p>{a.body}</p>
              {a.proof && (
                <a className="ach-proof" href={a.proof} target="_blank" rel="noreferrer">
                  VIEW CERTIFICATE ↗
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
