import React from "react";
import "../styles/Footer.css";

export default function Footer({ progress }) {
  return (
    <footer className="foot">
      <span>KIRTI GAUTAM © 2026</span>
      <span>BUILT WITH REACT · CANVAS 2D</span>
      <span>{progress}% READ</span>
    </footer>
  );
}
