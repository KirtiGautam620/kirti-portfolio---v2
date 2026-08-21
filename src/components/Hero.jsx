import React from "react";
import DecodePlate from "./DecodePlate";
import { GITHUB, HERO_INDEX, HERO_STATS, RESUME } from "../data/site";
import "../styles/Hero.css";

export default function Hero() {
  return (
    <header className="hero">
      <div className="hero-index">
        {HERO_INDEX.map((r) => (
          <div key={r.n}>
            <span>{r.n}</span> {r.text}
          </div>
        ))}
      </div>

      <div className="hero-grid">
        <div className="hero-left">
          <h1 className="hero-title">
            FULL-STACK
            <br />
            <em>&amp;</em> AI
            <br />
            ENGINEER
          </h1>

          <p className="hero-body">
            I ship end-to-end products — agentic AI systems, enterprise
            Salesforce applications, production web and mobile apps. React,
            Next.js, React Native and FastAPI on the surface; LangGraph agent
            workflows and SQL underneath.
          </p>

          <div className="hero-stats">
            {HERO_STATS.map((s) => (
              <div key={s.label}>
                <b>{s.value}</b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>

          <div className="hero-links">
            <a className="primary" href={RESUME} target="_blank" rel="noreferrer">
              VIEW CV ↗
            </a>
            <a href={RESUME} download="Kirti-Gautam-Resume.pdf">
              DOWNLOAD PDF ↓
            </a>
            <a href={GITHUB} target="_blank" rel="noreferrer">
              GITHUB
            </a>
            <a href="#contact">CONTACT</a>
          </div>
        </div>

        <div className="hero-right">
          <DecodePlate />
        </div>
      </div>
    </header>
  );
}
