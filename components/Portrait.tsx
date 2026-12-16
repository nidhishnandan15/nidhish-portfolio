import fs from "node:fs";
import path from "node:path";
import { profile } from "@/data/profile";

/**
 * The portrait slot.
 *
 * Looks for a photo in public/ at build time. Dropping a file named
 * portrait.jpg (or .png / .webp / .avif) into public/ is the whole install —
 * no code change. Until one is there it renders a typographic stand-in on the
 * orange field rather than an empty grey box, so the layout is never broken
 * by a missing asset.
 */
const CANDIDATES = ["portrait.avif", "portrait.webp", "portrait.jpg", "portrait.jpeg", "portrait.png"];

function findPortrait(): string | null {
  try {
    const dir = path.join(process.cwd(), "public");
    for (const name of CANDIDATES) {
      if (fs.existsSync(path.join(dir, name))) return `/${name}`;
    }
  } catch {
    /* no filesystem at render time; fall through to the stand-in */
  }
  return null;
}

const initials = profile.name
  .split(" ")
  .map((w) => w[0])
  .join("");

export default function Portrait() {
  const src = findPortrait();

  return (
    <figure className="portrait" style={{ margin: 0 }}>
      {src ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={src} alt={`${profile.name}, ${profile.titles[0]}`} width={600} height={800} />
      ) : (
        <span className="portrait-placeholder" aria-hidden="true">
          {initials}
        </span>
      )}
      <figcaption className="portrait-tag">
        <b>{profile.name}</b>
        <span>{profile.titles[0]}</span>
      </figcaption>
    </figure>
  );
}
