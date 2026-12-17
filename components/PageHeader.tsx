import type { ReactNode } from "react";

/**
 * The photographic header used at the top of Work, About and Contact.
 *
 * Deliberately shorter than the home hero so an inner page never competes
 * with the landing page, and it shares the hero's scrim language so the site
 * reads as one piece. One component rather than three copies of the markup,
 * because three copies drift.
 */
export default function PageHeader({
  image,
  eyebrow,
  title,
  children,
  priority = true,
}: {
  /** Base name under /img, without the extension or the -sm suffix. */
  image: string;
  eyebrow: string;
  title: ReactNode;
  /** Optional supporting copy. */
  children?: ReactNode;
  priority?: boolean;
}) {
  return (
    <header className="page-head">
      <picture>
        <source media="(max-width: 860px)" srcSet={`/img/${image}-sm.webp`} />
        {/* The photograph is decorative here — the heading carries the meaning,
            so an empty alt avoids announcing it twice.
            eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="page-head-img"
          src={`/img/${image}.webp`}
          alt=""
          width={1600}
          height={540}
          fetchPriority={priority ? "high" : "auto"}
        />
      </picture>

      <div className="wrap page-head-inner">
        <p className="eyebrow eyebrow-on-dark">{eyebrow}</p>
        <h1>{title}</h1>
        {children}
      </div>
    </header>
  );
}
