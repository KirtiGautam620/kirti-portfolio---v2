import React from "react";
import useReveal from "../hooks/useReveal";
import "../styles/Section.css";

/* Numbered section wrapper: index + label + hairline rule, fading up on scroll.
   The id is derived from the label, so "SELECTED WORK" -> #selected-work. */
export default function Section({ index, label, children }) {
  const [ref, on] = useReveal();
  return (
    <section
      ref={ref}
      className={`sec ${on ? "on" : ""}`}
      id={label.toLowerCase().replace(/\W+/g, "-")}
    >
      <div className="sec-head">
        <span className="sec-n">{index}</span>
        <h2 className="sec-label">{label}</h2>
        <span className="rule" />
      </div>
      {children}
    </section>
  );
}
