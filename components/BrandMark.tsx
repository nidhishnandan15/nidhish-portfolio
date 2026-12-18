import { profile } from "@/data/profile";

/**
 * The brand mark: the portrait inside a ring that carries the motion.
 *
 * The movement is deliberately quiet. A logo sits in a sticky header while
 * someone is trying to read, so anything that loops quickly becomes an
 * irritant within a minute. What it does instead:
 *
 *   on load   the ring draws once and the portrait settles into place
 *   at rest   an almost imperceptible drift, six seconds a cycle
 *   on hover  the ring completes, the portrait lifts and the accent warms
 *
 * All of it is suppressed under prefers-reduced-motion, where the mark is
 * simply present and correct.
 */
export default function BrandMark({
  size = "sm",
  decorative = false,
}: {
  size?: "sm" | "lg";
  decorative?: boolean;
}) {
  return (
    <span className="mark" data-size={size} aria-hidden={decorative || undefined}>
      <svg className="mark-ring" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <circle className="mark-ring-track" cx="50" cy="50" r="47" />
        <circle className="mark-ring-draw" cx="50" cy="50" r="47" />
      </svg>
      <img
        className="mark-face"
        src="/img/mark.webp"
        srcSet="/img/mark.webp 256w, /img/mark@2x.webp 512w"
        // the slot differs per variant, and a wrong sizes value makes the
        // browser choose a candidate for the wrong box
        sizes={size === "lg" ? "88px" : "40px"}
        width={256}
        height={256}
        alt={decorative ? "" : profile.name}
        loading="eager"
        decoding="async"
      />
    </span>
  );
}
