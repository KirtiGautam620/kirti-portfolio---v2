import React from "react";
import Section from "./Section";
import RhythmCard from "./RhythmCard";
import "../styles/About.css";

export default function About() {
  return (
    <Section index="03" label="ABOUT">
      <div className="about-wrap">
      <div className="about">
        <p className="about-lead">
          I like problems where the answer has to actually run in production.
        </p>
        <p>
          I&apos;m a third-year B.Tech student in AI/ML at Newton School of
          Technology, Pune. Most of what I know came from shipping: an agentic
          research assistant that had to survive real queries, a telemedicine
          auth flow that had to handle every failure path, an enterprise risk app
          used across five custom Salesforce objects.
        </p>
        <p>
          Right now I&apos;m most interested in agentic systems — the part where a
          model stops answering and starts deciding. That means context design,
          evaluation, and knowing when the agent should refuse. I also maintain a
          live production site with real bookings and payments, which taught me
          more about reliability than any tutorial did.
        </p>
        <p className="about-note">
          Outside code: DSA practice, Tableau, and building small strange things
          like the plate at the top of this page.
        </p>
      </div>
      <RhythmCard />
      </div>
    </Section>
  );
}
