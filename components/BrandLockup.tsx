import Link from "next/link";
import { profile } from "@/data/profile";

/**
 * The logo: portrait, wordmark and role line.
 *
 * Built from markup rather than shipped as an image on purpose. A flat PNG
 * would be soft on a retina screen, would need a second file for the light
 * theme, could not be selected or read aloud, and would have to be redrawn
 * every time the wording changed. Here the ring takes the accent token, so
 * the logo re-colours itself with the rest of the site.
 *
 * The references use a signature script. The site's voice is Archivo, and a
 * third family introduced for the logo alone would read as a sticker on
 * someone else's design, so the wordmark is set in the display face the
 * rest of the site already speaks in.
 */
export function BrandMark({ size = "sm" }: { size?: "sm" | "md" | "lg" }) {
  return (
    <span className="mark" data-size={size} aria-hidden="true">
      <svg className="mark-ring" viewBox="0 0 100 100" focusable="false">
        <circle className="mark-ring-track" cx="50" cy="50" r="46.5" />
        <circle className="mark-ring-draw" cx="50" cy="50" r="46.5" />
      </svg>
      <img
        className="mark-face"
        src="/img/mark.webp"
        srcSet="/img/mark.webp 256w, /img/mark@2x.webp 512w"
        sizes={size === "lg" ? "132px" : size === "md" ? "72px" : "40px"}
        width={256}
        height={256}
        alt=""
        loading="eager"
        decoding="async"
      />
    </span>
  );
}

/**
 * @param layout  "row" for the header, "stack" for a large standalone use.
 * @param as      "link" wraps the whole lockup in a link home.
 */
export default function BrandLockup({
  layout = "row",
  size = "sm",
  as = "link",
}: {
  layout?: "row" | "stack";
  size?: "sm" | "md" | "lg";
  as?: "link" | "plain";
}) {
  const inner = (
    <>
      <BrandMark size={size} />
      <span className="lockup-type">
        <span className="lockup-name">{profile.name}</span>
        <span className="lockup-role">
          <i aria-hidden="true" />
          {profile.logoLine}
          <i aria-hidden="true" />
        </span>
      </span>
    </>
  );

  if (as === "plain") {
    return (
      <span className="lockup" data-layout={layout} data-size={size}>
        {inner}
      </span>
    );
  }
  return (
    <Link
      href="/"
      className="lockup"
      data-layout={layout}
      data-size={size}
      aria-label={`${profile.name}, ${profile.logoLine}. Home`}
    >
      {inner}
    </Link>
  );
}
