import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact Nidhish Nandan — ${profile.email}, ${profile.phone}, ${profile.location}.`,
};

export default function ContactPage() {
  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">{profile.availability}</p>
        <h1 className="section-title">Contact</h1>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "clamp(2.5rem,6vw,5rem)",
            alignItems: "start",
            marginTop: "2.5rem",
          }}
        >
          <div>
            <p className="lede">
              Tell me what the programme is, what is stuck, and when it needs to move. I reply
              within a working day. If a call is easier, the number is below — I am in{" "}
              {profile.location} on IST.
            </p>
            <dl className="facts" style={{ position: "static", marginTop: "2rem" }}>
              <div>
                <dt>Email</dt>
                <dd><a href={`mailto:${profile.email}`}>{profile.email}</a></dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd><a href={`tel:${profile.phoneHref}`}>{profile.phone}</a></dd>
              </div>
              <div>
                <dt>LinkedIn</dt>
                <dd>
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                    linkedin.com/in/nidhishnandan
                  </a>
                </dd>
              </div>
              <div>
                <dt>GitHub</dt>
                <dd>
                  <a href={profile.github} target="_blank" rel="noopener noreferrer">
                    github.com/nidhishnandan15
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <div>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
