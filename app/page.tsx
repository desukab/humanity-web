import { CryptoDemo } from "./components/CryptoDemo";
import { Technics } from "./components/Technics";
import { Properties } from "./components/Properties";
import { Comparison } from "./components/Comparison";

export default function Home() {
  return (
    <main>
      <nav className="nav">
        <div className="brand">
          Humanity<span className="badge">zk proof-of-personhood</span>
        </div>
        <div className="nav-links">
          <a href="#live">Live demo</a>
          <a href="#crypto">Cryptography</a>
          <a href="#properties">Properties</a>
          <a href="/one-pager">One-pager</a>
        </div>
      </nav>

      {/* HERO */}
      <section className="sec wrap">
        <p className="label">Trust layer for the deepfake age</p>
        <h1 className="h1">
          Prove you&rsquo;re a <span className="grad">unique human</span>
          <br />
          without proving <em>who</em> you are.
        </h1>
        <p className="lede">
          A zero-knowledge proof-of-personhood protocol. Every person gets one{" "}
          <span className="inline-code">nullifier per app</span> — unique everywhere,
          linkable nowhere. Guarding bots, sybils, and deepfakes out of the accounts
          your product cares about. This page runs the actual arithmetic, live, in
          your browser.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <a className="btn btn-primary" href="#live">
            ▶ Try the live protocol
          </a>
          <a className="btn btn-ghost" href="#crypto">
            Read the cryptography
          </a>
        </div>
        <p className="small faint" style={{ marginTop: 18 }}>
          Priced against the real incident: the $25M deepfake CFO call. Signed, verified,
          and fake — because nothing verified the <em>humanity</em>.
        </p>
      </section>

      {/* STATS / TAGLINE STRIP */}
      <section className="sec-tight wrap">
        <div className="grid cols-3">
          {[
            ["0", "identity revealed to apps — only a per-app nullifier"],
            ["64", "fixed registry capacity keeps proofs constant-size (64 leaves)"],
            ["~50ms", "verification recomputes Poseidon in-browser, no server"],
          ].map(([n, t]) => (
            <div className="panel" key={t}>
              <div className="h1 grad" style={{ fontSize: "2.4rem", marginBottom: 6 }}>
                {n}
              </div>
              <div className="small dim">{t}</div>
            </div>
          ))}
        </div>
      </section>

      {/* LIVE DEMO */}
      <section className="sec wrap" id="live">
        <p className="label">Live in this tab</p>
        <h2 className="h2">Enroll → prove → try to break it.</h2>
        <CryptoDemo />
      </section>

      {/* CRYPTO DEEP DIVE */}
      <section className="sec wrap" id="crypto">
        <Technics />
      </section>

      {/* PROPERTIES */}
      <section className="sec wrap" id="properties">
        <Properties />
      </section>

      {/* COMPARISON */}
      <section className="sec wrap">
        <Comparison />
      </section>

      {/* PITCH / CTA */}
      <section className="sec wrap" id="pitches">
        <div className="panel" style={{ padding: 32 }}>
          <p className="label">The opportunity</p>
          <h2 className="h2">
            Every product with users has a sybil problem.
            <br />
            <span className="grad">One protocol fixes all of them.</span>
          </h2>
          <div className="grid cols-3" style={{ marginTop: 18 }}>
            <div className="small dim">
              <strong style={{ color: "var(--text)" }}>Compliance &amp; attestations</strong>
              <br />
              Proof of humanity for CAC / eKYC, gov, payroll, and marketplace authenticity — without
              copying the whole document.
            </div>
            <div className="small dim">
              <strong style={{ color: "var(--text)" }}>On-chain capital</strong>
              <br />
              Sybil-resistant airdrops, governance, and social/defi primitives. One registry,
              verifiable on-chain via Groth16.
            </div>
            <div className="small dim">
              <strong style={{ color: "var(--text)" }}>An Enterprise trust layer</strong>
              <br />
              The <span className="inline-code">personhood.circom</span> relation compiles to a
              tiny circuit — deploy the verifier anywhere, audit it once.
            </div>
          </div>
          <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <a className="btn btn-primary" href="/one-pager">
              ↓ Pre-seed one-pager
            </a>
            <a className="btn btn-ghost" href="#live">
              Back to the live demo
            </a>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap" style={{ padding: 0 }}>
          <div className="brand" style={{ marginBottom: 8 }}>
            Humanity<span className="badge">proof-of-personhood</span>
          </div>
          <div>
            A research demo of a privacy-preserving trust layer. The arithmetic is a faithful
            browser port of the audited Python reference (Poseidon + BN254 + Merkle). Circuit
            ancestry: <span className="mono">personhood.circom</span>. Not investment advice.
          </div>
        </div>
      </footer>
    </main>
  );
}
