import React, { useEffect, useState } from "react";
import Section from "./Section";
import RaceDemo from "./RaceDemo";
import ProjectMap from "./ProjectMap";
import { WORK } from "../data/work";
import "../styles/Work.css";

export default function Work() {
  /* #project-NN in the URL opens that card, so the hero claims (and anyone
     sharing a link) can point straight at a project. */
  const fromHash = () => window.location.hash.match(/^#project-(\d+)$/)?.[1] ?? null;
  const [open, setOpen] = useState(fromHash);

  useEffect(() => {
    const onHash = () => {
      const n = fromHash();
      if (n) setOpen(n);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  /* From the map: open the matching card, then bring it into view. */
  const openFromMap = (n) => {
    setOpen(n);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(
      () => document.getElementById(`project-${n}`)?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" }),
      60
    );
  };

  return (
    <Section index="01" label="SELECTED WORK">
      <ProjectMap onOpen={openFromMap} />
      <div className="work">
        {WORK.map((p) => (
          <article
            key={p.n}
            id={`project-${p.n}`}
            className={`card ${open === p.n ? "open" : ""}`}
            onClick={() => setOpen(open === p.n ? null : p.n)}
          >
            <div className="card-top">
              <span className="card-n">{p.n}</span>
              <div className="card-title">
                <h3>{p.title}</h3>
                <p>{p.kind}</p>
              </div>
              <span className="card-year">{p.year}</span>
              <span className="card-toggle">{open === p.n ? "−" : "+"}</span>
            </div>
            <div className="card-body">
              <div className="card-inner">
                {p.body.map((b, i) => (
                  <p key={i}>{b}</p>
                ))}
                {p.demo === "race" && <RaceDemo active={open === p.n} />}
                {p.links?.length > 0 && (
                  <div className="card-links">
                    {p.links.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        /* A collapsed card is visually hidden but still in the
                           DOM — keep its links out of the tab order. */
                        tabIndex={open === p.n ? 0 : -1}
                        /* The card itself toggles on click — keep that off the links. */
                        onClick={(e) => e.stopPropagation()}
                      >
                        {l.label} ↗
                      </a>
                    ))}
                  </div>
                )}
                <div className="tags">
                  {p.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
