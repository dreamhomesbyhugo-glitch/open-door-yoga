import Link from "next/link";

export default function NotFound() {
  return (
    <article className="wrap prose">
      <h1>Wrong door.</h1>
      <p className="lead">That page isn&apos;t here, but the studio is.</p>
      <p><Link href="/" className="btn btn-navy">Go to the homepage</Link></p>
    </article>
  );
}
