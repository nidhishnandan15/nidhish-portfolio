import Link from "next/link";

export default function NotFound() {
  return (
    <section className="sec">
      <div className="wrap wrap--narrow">
        <p className="anno" style={{ marginBottom: "1rem" }}>
          SHEET NOT ISSUED — 404
        </p>
        <h1 style={{ fontSize: "var(--t-2xl)", marginBottom: "1rem" }}>
          There is no record at this reference.
        </h1>
        <p className="lede">
          The page may have been renumbered, or the link may be wrong. The register holds every
          record and is searchable — press ⌘K anywhere on the site.
        </p>
        <div className="btn-row mt-l">
          <Link className="btn btn--solid" href="/work/">
            Open the register
          </Link>
          <Link className="btn" href="/">
            Back to the start
          </Link>
        </div>
      </div>
    </section>
  );
}
