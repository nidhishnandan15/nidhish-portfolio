import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact Nidhish Nandan — ${profile.email}, ${profile.phone}, ${profile.location}. Open to senior delivery and architecture mandates.`,
};

export default function ContactPage() {
  return (
    <section className="sec">
      <div className="wrap">
        <div className="sec-head">
          <h2>Contact</h2>
          <span className="anno">{profile.availability.toUpperCase()}</span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
            gap: "clamp(2rem,6vw,5rem)",
            alignItems: "start",
          }}
        >
          <div>
            <p className="lede">
              Tell me what the programme is, what is stuck, and when it needs to move. I reply
              within a working day. If it is easier to call, the number is below — I am in{" "}
              {profile.location} on IST.
            </p>

            <div className="cols mt-l" style={{ gridTemplateColumns: "1fr" }}>
              <div className="col">
                <h4>EMAIL</h4>
                <p style={{ margin: 0 }}>
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </p>
              </div>
              <div className="col">
                <h4>PHONE</h4>
                <p style={{ margin: 0 }}>
                  <a href={`tel:${profile.phoneHref}`}>{profile.phone}</a>
                </p>
              </div>
              <div className="col">
                <h4>LINKEDIN</h4>
                <p style={{ margin: 0 }}>
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                    linkedin.com/in/nidhishnandan
                  </a>
                </p>
              </div>
              <div className="col">
                <h4>GITHUB</h4>
                <p style={{ margin: 0 }}>
                  <a href={profile.github} target="_blank" rel="noopener noreferrer">
                    github.com/nidhishnandan15
                  </a>
                </p>
              </div>
              <div className="col">
                <h4>BASED</h4>
                <p style={{ margin: 0 }}>{profile.location} — working across global time zones</p>
              </div>
            </div>
          </div>

          <div>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
