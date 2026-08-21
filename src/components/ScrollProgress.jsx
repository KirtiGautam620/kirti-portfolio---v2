import React from "react";
import "../styles/ScrollProgress.css";

export default function ScrollProgress({ value }) {
  return (
    <div className="progress">
      <span style={{ width: value + "%" }} />
    </div>
  );
}
