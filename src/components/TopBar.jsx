import React from "react";
import useClock from "../hooks/useClock";
import useActiveSection from "../hooks/useActiveSection";
import { NAME, RESUME } from "../data/site";
import "../styles/TopBar.css";

/* Section ids come from Section's label ("ACADEMIC TIMELINE" -> academic-timeline). */
const LINKS = [
  ["selected-work", "WORK"],
  ["experience", "EXPERIENCE"],
  ["about", "ABOUT"],
  ["practice", "PRACTICE"],
  ["stack", "STACK"],
  ["academic-timeline", "EDUCATION"],
  ["achievements", "AWARDS"],
  ["contact", "CONTACT"],
];
const IDS = LINKS.map(([id]) => id);

export default function TopBar() {
  const clock = useClock();
  const active = useActiveSection(IDS);

  return (
    <nav className="topbar">
      <a className="mark" href="#top">
        {NAME.toUpperCase().replace(/ /g, "\u00A0")}
      </a>
      <div className="topbar-links" role="group" aria-label="Jump to section">
        {LINKS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className={active === id ? "on" : ""} aria-current={active === id ? "true" : undefined}>
            {label}
          </a>
        ))}
      </div>
      <div className="topbar-right">
        <a className="topbar-cv" href={RESUME} target="_blank" rel="noreferrer">
          CV ↗
        </a>
        <span className="live">
          <i /> AVAILABLE
        </span>
        <span className="clk">IST {clock}</span>
      </div>
    </nav>
  );
}
