import Link from "next/link";

export default function NotFound() {
  return (
    <section className="hero">
      <h1>We don&apos;t cover that area yet</h1>
      <p className="lede">
        <Link href="/">See the areas we do cover</Link>.
      </p>
    </section>
  );
}
