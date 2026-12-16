import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap-narrow">
        <p className="eyebrow">404</p>
        <h1 className="section-title">There is nothing at this address.</h1>
        <p className="lede">
          The page may have moved. Everything is reachable from the work list.
        </p>
        <div className="btns mt">
          <Link className="btn btn-primary" href="/work/">See the work</Link>
          <Link className="btn" href="/">Back to the start</Link>
        </div>
      </div>
    </section>
  );
}
