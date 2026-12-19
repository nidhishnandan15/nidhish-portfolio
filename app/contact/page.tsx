import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import PageHeader from "@/components/PageHeader";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  alternates: { canonical: "/contact/" },
  title: "Contact",
  description: `Contact Nidhish Nandan. ${profile.email}, ${profile.phone}, ${profile.location}.`,
};

export default function ContactPage() {
  return (
        <>
      <PageHeader
        image="head-contact"
        eyebrow={profile.availability}
        title={<>Let’s <em>talk</em>.</>}
      >
        <p>
          Tell me what the programme is, what is stuck, and when it needs to move. I reply within
          a working day.
        </p>
      </PageHeader>

      <section className="section">
      <div className="wrap">
<div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))",
            gap: "clamp(2.5rem,6vw,5rem)",
            alignItems: "start",
            marginTop: "2.5rem",
          }}
        >
          <div>
            <p className="lede">
              The form reaches me directly. If a call is easier, the number is below. I am in{" "}
              {profile.location} on IST, and I work across global time zones.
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
                    {profile.linkedin.replace(/^https:\/\/(www\.)?/, "")}
                  </a>
                </dd>
              </div>
              <div>
                <dt>GitHub</dt>
                <dd>
                  <a href={profile.github} target="_blank" rel="noopener noreferrer">
                    {profile.github.replace(/^https:\/\/(www\.)?/, "")}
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
    </>
  );
}
