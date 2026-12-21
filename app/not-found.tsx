import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found — Girlfriend ASMR",
  robots: { index: false },
};

// Daily SEO Dec 21, 2026 (#49): custom 404 with search + useful links,
// instead of the bare Next.js default. Relative links work on both
// www.girlfriendasmr.com and mommy.girlfriendasmr.com.
export default function NotFound() {
  return (
    <main
      style={{
        margin: 0,
        minHeight: "100vh",
        background: "#fff5f8",
        color: "#3d2430",
        fontFamily: "system-ui, sans-serif",
        textAlign: "center",
        padding: "14vh 20px 40px",
      }}
    >
      <h1 style={{ fontSize: 28, margin: "0 0 8px" }}>Nothing here yet</h1>
      <p style={{ color: "#8a6472" }}>
        This page does not exist on Girlfriend ASMR. Search for a voice or a
        track instead:
      </p>
      <form
        action="/"
        method="get"
        role="search"
        style={{
          margin: "22px auto",
          maxWidth: 420,
          display: "flex",
          gap: 8,
        }}
      >
        <input
          type="search"
          name="q"
          placeholder="Search girlfriend ASMR"
          aria-label="Search Girlfriend ASMR"
          style={{
            flex: 1,
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid #f3c6d4",
            background: "#fff",
            color: "#3d2430",
            fontSize: 16,
          }}
        />
        <button
          type="submit"
          style={{
            padding: "12px 18px",
            borderRadius: 10,
            border: 0,
            background: "#e75480",
            color: "#fff",
            fontWeight: 700,
            fontSize: 16,
            cursor: "pointer",
          }}
        >
          Search
        </button>
      </form>
      <p>
        <a href="/" style={{ color: "#c93a68", fontWeight: 700, margin: "0 10px" }}>Home</a>
        <a href="/blog" style={{ color: "#c93a68", fontWeight: 700, margin: "0 10px" }}>Blog</a>
        <a href="/about" style={{ color: "#c93a68", fontWeight: 700, margin: "0 10px" }}>About</a>
      </p>
      <p>
        <a href="/blog/girlfriend-asmr-for-sleep" style={{ color: "#c93a68", fontWeight: 700, margin: "0 10px" }}>
          Girlfriend ASMR for Sleep
        </a>
        <a href="https://www.boyfriendasmr.com/" style={{ color: "#c93a68", fontWeight: 700, margin: "0 10px" }}>
          Boyfriend ASMR
        </a>
      </p>
    </main>
  );
}
