import React from "react";
import DecodePlate from "./DecodePlate";
import { GITHUB, HERO_CLAIMS, HERO_INDEX, RESUME } from "../data/site";
import practice from "../data/practice.json";
import "../styles/Hero.css";

const FILL = {
  solved: practice.problems.length,
  reviews: practice.problems.reduce((n, p) => n + p.reviews.length, 0),
};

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

      <div className="claims">
        <p className="claims-label">
          {["ZERO", "ONE", "TWO", "THREE"][HERO_CLAIMS.length]} CLAIM{HERO_CLAIMS.length === 1 ? "" : "S"} · EACH ONE CHECKABLE
        </p>
        <div className="claims-grid" style={{ "--cols": HERO_CLAIMS.length }}>
          {HERO_CLAIMS.map((c) => (
            <a key={c.n} className="claim" href={c.href}>
              <span className="claim-n">{c.n}</span>
              <b>{c.claim}</b>
              <p>{c.proof.replace(/\{(\w+)\}/g, (_, k) => FILL[k] ?? "")}</p>
              <span className="claim-cta">{c.cta} ↓</span>
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
