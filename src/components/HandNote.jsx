import React from "react";
import useReveal from "../hooks/useReveal";
import { THOUGHT } from "../data/site";
import "../styles/HandNote.css";

/* The closing thought: handwritten words and a signature. It sits just above
   Contact so the last thing a visitor reads before the email address is where
   I am headed. Edit the words in data/site.js. */

export default function HandNote() {
  const [ref, on] = useReveal();
  const [before, after = ""] = THOUGHT.text.split(THOUGHT.em);

  return (
    <section className="closing" aria-label="A closing thought">
      <figure className={`note ${on ? "on" : ""}`} ref={ref}>
        <blockquote>
          {before}
          <em>
            {THOUGHT.em}
            <svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 9 C 30 3, 62 13, 100 7 S 170 4, 198 8" />
            </svg>
          </em>
          {after}
        </blockquote>
        <figcaption>
          <span className="note-sign">{THOUGHT.sign}</span>
        </figcaption>
      </figure>
    </section>
  );
}
