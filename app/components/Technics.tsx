export function Technics() {
  return (
    <div>
      <p className="label">The mathematics, exactly as this page computes it</p>
      <h2 className="h2">Poseidon over BN254, with domain-separated roles.</h2>

      <div className="grid cols-2" style={{ marginTop: 8 }}>
        <div className="panel">
          <div className="panel-title">
            <span className="dot" /> The four values, and why each exists
          </div>
          <div className="code">
            <span className="kw">commitment</span> = Poseidon(secret){" "}
            <span className="comment">// who&nbsp;you&nbsp;are (enrolled in registry)</span>
            <br />
            <span className="kw">nullifier</span> = Poseidon(secret ‖ hash(app_id)){" "}
            <span className="comment">// one per app, unique &amp; unlinkable</span>
            <br />
            <span className="kw">leaf</span> = Poseidon(commitment ‖ leaf_salt){" "}
            <span className="comment">// the registry stores leaves</span>
            <br />
            <span className="kw">root</span> = Merkle(leaves…){" "}
            <span className="comment">// compact, constant-size membership</span>
            <br />
            <br />
            <span className="comment">
              /* every field has a distinct SHAKE-256 "role" salt, so values in one
              role can never be reinterpreted as another (design §3.3). */
            </span>
          </div>
        </div>

        <div className="panel">
          <div className="panel-title">
            <span className="dot" /> Parameters (zero-trusted, nothing-up-my-sleeve)
          </div>
          <div className="code">
            <span className="kw">field</span>&nbsp;&nbsp;= BN254 scalar Fr
            <br />
            <span className="dim">P = 2188824287183927522224640574525…</span>
            <br />
            <span className="kw">hash&nbsp;&nbsp;</span>= Poseidon, T=3, R_F=4, R_P=45, α=5
            <br />
            <span className="kw">ark/mds</span> = SHAKE-256("humanity/poseidon-params/v1")
            <br />
            <span className="kw">roles&nbsp;</span>= SHAKE-256("humanity/role/commit‖null‖leaf‖node")
            <br />
            <span className="kw">tree&nbsp;&nbsp;</span>= Merkle, capacity 64, height 7
            <br />
            <span className="kw">proof&nbsp;</span>= secret ‖ leaf ‖ path(6) ‖ root ‖ nullifier ‖ app_id
            <br />
            <br />
            <span className="comment">// verification = recompute all four from the witness. Anything that disagrees ⇒ reject.</span>
          </div>
        </div>
      </div>

      <div className="grid cols-2" style={{ marginTop: 18 }}>
        <div className="panel">
          <div className="panel-title">
            <span className="dot" /> Why Poseidon (and not SHA-512 / "SHA-1024")?
          </div>
          <p className="small dim" style={{ marginBottom: 10 }}>
            The relation is designed to compile to a <span className="inline-code">circom</span>{" "}
            circuit and verify on-chain. SHA-2/SHA-3 are violently expensive in a SNARK —
            hundreds of constraints per byte. Poseidon is an algebraic hash built from the
            <em> same sphere</em> the wire lives in, so it costs a few hundred constraints total.
          </p>
          <p className="small dim">
            SHA-512 is available in the browser and fine for <em>display</em> hashing, but the{" "}
            <strong style={{ color: "var(--text)" }}>core relation stays Poseidon</strong> for SNARK
            friendliness. &ldquo;SHA-1024&rdquo; doesn&rsquo;t exist — NIST&rsquo;s SHA-3 family tops out at
            512 — and adding it would buy security the protocol doesn&rsquo;t need while destroying
            verifiability.
          </p>
        </div>

        <div className="panel">
          <div className="panel-title">
            <span className="dot" /> The πᵣᵢᵥᵃᶜʸ guarantee, in one line
          </div>
          <div className="code">
            <span className="comment">
              // a verifier sees: leaf, path, root, nullifier, app_id —
            </span>
            <br />
            <span className="comment">
              // it never sees: secret, and never any cross-app link.
            </span>
            <br />
            <br />
            same human, two apps ⇒
            <br />
            <span className="kw">nullifier₁</span> = Poseidon(s ‖ app₁) ≠ nullifier₂
            <br />
            <span className="val">…yet both recompute to the same registry root.</span>
            <br />
            <br />
            <span className="comment">// no server, no copy of your identity — the whole thing runs client-side, as on this page.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
