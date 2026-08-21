import React from "react";
import useClock from "../hooks/useClock";
import { NAME, RESUME } from "../data/site";
import "../styles/TopBar.css";

export default function TopBar() {
  const clock = useClock();

  return (
    <nav className="topbar">
      <a className="mark" href="#top">
        {NAME.toUpperCase().replace(/ /g, "\u00A0")}
      </a>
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
