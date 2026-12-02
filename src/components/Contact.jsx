import React from "react";
import Section from "./Section";
import { CONTACT_ROWS, EMAIL } from "../data/site";
import "../styles/Contact.css";

export default function Contact() {
  const [user, domain] = EMAIL.split("@");

  return (
    <Section index="08" label="CONTACT">
      <div className="contact" id="contact">
        <a className="big-mail" href={`mailto:${EMAIL}`}>
          {user.toUpperCase()}
          <span>@{domain.toUpperCase()}</span>
        </a>

        <div className="contact-grid">
          {CONTACT_ROWS.map((r) => (
            <div key={r.k}>
              <span className="k">{r.k}</span>
              {r.href ? (
                <a
                  href={r.href}
                  {...(r.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  {...(r.download ? { download: r.download } : {})}
                >
                  {r.text}
                </a>
              ) : (
                <p className={r.ok ? "ok" : undefined}>{r.text}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
