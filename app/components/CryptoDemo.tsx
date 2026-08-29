"use client";

import { useMemo, useRef, useState } from "react";
import { Human, prove, verify, App, type Proof } from "@/lib/zk/verifier";
import { Registry, CAPACITY, HEIGHT } from "@/lib/zk/merkle";
import * as Po from "@/lib/zk/poseidon";
import * as F from "@/lib/zk/fields";
import { APP_IDS, short } from "@/app/lib/format";
import { MerkleTree } from "./MerkleTree";

const SIM_HUMANS = [
  "alice",
  "bob",
  "carol",
  "dave",
  "eve",
  "frank",
  "grace",
  "heidi",
  "ivan",
  "judy",
];

function secretFromName(name: string): bigint {
  // Deterministic demo secret per named human (NOT the real entropy source —
  // in production the secret is a freshly sampled random field element).
  let h = BigInt(0x6d6168);
  for (const c of name) h = (h * 131n + BigInt(c.charCodeAt(0))) % F.P;
  return h;
}

type Phase = "intro" | "enroll" | "proof" | "verify" | "attack";

export function CryptoDemo() {
  const reg = useMemo(() => {
    const r = new Registry();
    // Seed the registry with a few already-enrolled identities.
    for (let i = 0; i < 6; i++) r.add(Po.commitFromSecret(secretFromName(SIM_HUMANS[i])));
    return r;
  }, []);

  const [phase, setPhase] = useState<Phase>("intro");
  const [myName, setMyName] = useState("alice");
  const [appId, setAppId] = useState(APP_IDS[0].id);
  const [mySlot, setMySlot] = useState<number | null>(null);
  const [secret, setSecret] = useState<bigint | null>(null);
  const [proof, setProof] = useState<Proof | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [attacked, setAttacked] = useState(false);
  const [doubleUse, setDoubleUse] = useState(false);
  const lastSlot = useRef<number | null>(null);

  const myCommitment = useMemo(
    () => (secret !== null ? Po.commitFromSecret(secret) : null),
    [secret],
  );
  const myNullifier = useMemo(
    () =>
      secret !== null ? Po.nullifierFromSecretApp(secret, new TextEncoder().encode(appId)) : null,
    [secret, appId],
  );

  const push = (s: string) => setLog((l) => [...l, s]);

  const enroll = () => {
    if (reg.size >= CAPACITY) return;
    const s = secretFromName(myName);
    const c = Po.commitFromSecret(s);
    const slot = reg.add(c);
    setSecret(s);
    setMySlot(slot);
    push(`[enroll] ${myName} → commitment ${short(c)} @ slot ${slot}`);
    push(`[enroll] leaf ${short(Po.leafFromCommitment(c))} written into the registry`);
    setPhase("proof");
  };

  const makeProof = () => {
    if (secret === null || mySlot === null) return;
    const human = new Human(secret);
    const p = prove(human, mySlot, reg, new TextEncoder().encode(appId));
    setProof(p);
    push(
      `[prove] nullifier for ${new TextEncoder().encode(appId).reduce((a, b) => a + String.fromCharCode(b), "")} = ${short(p.nullifier)}`,
    );
    push(`[prove] merkle path (${p.path.length} steps) proves membership of leaf ${short(p.leaf)}`);
    setPhase("verify");
  };

  // A per-session spent store; register the call sites.
  const app = useMemo(
    () => new App(new TextEncoder().encode(appId), { has: () => false, add: () => undefined }),
    [appId],
  );

  const runVerification = (override?: (p: Proof) => Partial<Proof>) => {
    if (!proof) return;
    const [reason, ok] = verify(override ? { ...proof, ...override(proof) } : proof);
    push(`[verify] ${ok ? "PASS ✅" : "REJECT ❌"} — ${reason}`);
    return [reason, ok] as const;
  };

  const checkTamper = () => {
    if (!proof) return;
    const res = runVerification(() => ({
      nullifier: F.add(proof.nullifier, 1n), // swap in a different nullifier
    }));
    setAttacked(res ? !res[1] : false);
    push("  ↳ swapped nullifier on the same witness — must fail (binding)");
    setPhase("attack");
  };

  const checkDoubleUse = () => {
    if (!proof) return;
    const copy = { ...proof };
    const first = app.accept(copy);
    const second = app.accept(copy);
    setDoubleUse(!first[1] && !second[1]);
    push(
      `[double-use] same proof submitted twice → first ${first[1] ? "accepted" : "rejected"}, second ${second[1] ? "accepted" : "rejected"}`,
    );
    setPhase("verify");
  };

  const rest = () => {
    // reset UI state while keeping the registry fresh
    setSecret(null);
    setMySlot(null);
    setProof(null);
    setLog([]);
    setAttacked(false);
    setDoubleUse(false);
    setPhase("intro");
  };

  const hashTrace = secret !== null ? (
    [
      ["commitment", Po.commitFromSecret(secret)],
      ["leaf", Po.leafFromCommitment(Po.commitFromSecret(secret))],
      secret !== null && proof ? (["nullifier", proof.nullifier] as const) : null,
      ["root", reg.root()],
    ].filter(Boolean) as [string, bigint][]
  ) : [];

  return (
    <div className="panel" style={{ marginTop: 8 }}>
      <div className="panel-title">
        <span className="dot" /> Live protocol · runs the real Poseidon/BN254 arithmetic in this tab
      </div>

      <div className="stepper">
        {(["intro", "enroll", "proof", "verify"] as Phase[]).map((p, i) => (
          <div
            key={p}
            className={`step-dot ${
              ["intro", "enroll", "proof", "verify"].indexOf(phase) > i ? "done" : ""
            } ${phase === p ? "active" : ""}`}
          />
        ))}
      </div>

      <div className="grid cols-2" style={{ alignItems: "start" }}>
        <div>
          <MerkleTree reg={reg} highlightSlot={mySlot ?? undefined} root={reg.root()} />

          {!proof && (
            <div className="code" style={{ marginTop: 12 }}>
              <span className="comment">{`// your poseidon state (this tab only)`}</span>
              <br />
              {secret !== null ? (
                <>
                  <span className="kw">secret&nbsp;</span>= {short(secret)}
                  <br />
                  <span className="kw">commitment</span> = {short(hashTrace[0][1])}
                </>
              ) : (
                <span className="dim">— provide a name to enroll —</span>
              )}
            </div>
          )}

          {/* the console */}
          <div
            className="code"
            style={{ marginTop: 12, maxHeight: 180, overflow: "auto", whiteSpace: "pre-wrap" }}
          >
            <span className="comment">{`// transcript`}</span>
            {log.length === 0 && <div className="dim">$ no activity yet</div>}
            {log.map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        </div>

        <div>
          {/* ---- INTRO ---- */}
          {phase === "intro" && (
            <div>
              <div className="panel-title">
                <span className="dot" /> Step 0 · choose an identity to enroll
              </div>
              <div className="field">
                <label htmlFor="human">identity</label>
                <select id="human" value={myName} onChange={(e) => setMyName(e.target.value)}>
                  {SIM_HUMANS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="app">target application (app_id keys the nullifier)</label>
                <select id="app" value={appId} onChange={(e) => setAppId(e.target.value)}>
                  {APP_IDS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label} · {a.id}
                    </option>
                  ))}
                </select>
              </div>
              <p className="small dim" style={{ margin: "8px 0 14px" }}>
                Register a <span className="inline-code">commitment = Poseidon(secret)</span> in the
                on-chain registry. Anyone can then prove membership with a compact Merkle path.
              </p>
              <button className="btn btn-primary" onClick={enroll}>
                Enroll and continue →
              </button>
            </div>
          )}

          {/* ---- PROOF ---- */}
          {phase === "proof" && secret !== null && (
            <div>
              <div className="panel-title">
                <span className="dot" /> Step 1 · generate the proof
              </div>
              <div className="code">
                <span className="kw">witness.secret</span> = {short(secret)}
                <br />
                <span className="kw">commitment</span> = {short(Po.commitFromSecret(secret))}
                <br />
                <span className="kw">app_id</span> = {appId}
                <br />
                <span className="kw">nullifier</span> ={" "}
                {secret && (
                  <span className="val">
                    {short(Po.nullifierFromSecretApp(secret, new TextEncoder().encode(appId)))}
                  </span>
                )}
              </div>
              <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={makeProof}>
                Compute zero-knowledge proof →
              </button>
            </div>
          )}

          {/* ---- VERIFY ---- */}
          {phase === "verify" && proof && (
            <div>
              <div className="panel-title">
                <span className="dot" /> Step 2 · app verifies against the registry
              </div>
              <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button className="btn btn-ghost" onClick={checkTamper}>
                  ⚠ Tamper with nullifier
                </button>
                <button className="btn btn-ghost" onClick={checkDoubleUse}>
                  ♻ Replay (double-use)
                </button>
              </div>
              <p className="small dim" style={{ margin: "12px 0 4px" }}>
                The verifier recomputes everything from the secret — if any field disagrees, it
                rejects. Try breaking one.
              </p>
            </div>
          )}

          {/* ---- ATTACK result ---- */}
          {phase === "attack" && (
            <div>
              <div className="pill" style={{ marginBottom: 12 }}>
                <span className="dot" />{" "}
                {attacked ? "verifier rejected the tampered proof" : "verifier accepted (unexpected)"}
              </div>
              <p className="small dim">
                The substituted nullifier doesn&apos;t equal <span className="inline-code">Poseidon(secret, app)</span>,
                so the verifier recomputes it from the witness and the check fails. This is what
                stops an attacker from claiming a &ldquo;different self&rdquo; per app to double-enroll.
              </p>
              <button className="btn btn-ghost" style={{ marginTop: 12 }} onClick={rest}>
                Reset demo
              </button>
            </div>
          )}

          {proof && (
            <div className="code" style={{ marginTop: 16, fontSize: 0.74 }}>
              <span className="comment">{`// proof (what the app actually receives)`}</span>
              <br />
              <span className="kw">secret</span> = {short(proof.secret)}
              <br />
              <span className="kw">leaf</span> = {short(proof.leaf)}
              <br />
              <span className="kw">path</span> = [{proof.path.map((s) => short(s.sibling)).join(", ")}]
              <br />
              <span className="kw">root</span> = {short(proof.root)}
            </div>
          )}
          {doubleUse && (
            <div className="pill pill-fail" style={{ marginTop: 10 }}>
              <span className="dot" /> double-use rejected
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
