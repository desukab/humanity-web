export function Properties() {
  const rows: [string, string][] = [
    ["Unique per person", "One commitment in the registry — the Merkle dedupes on enrollment, so one human can’t masquerade as many."],
    ["Unlinkable across apps", "Distinct app salts ⇒ distinct nullifiers. A verifier on app A learns nothing that maps to the same human on app B."],
    ["Unforgeable path", "Membership is a 6-step Merkle proof to a public root; recomputation must match, or it’s rejected."],
    ["Double-use-proof", "Each accepted nullifier is spent (durably stored). One human, one account per app — replay is rejected."],
    ["Tamper-evident", "Verify recomputes commitment, leaf, nullifier, and root from the secret witness. Alter one field and the check fails."],
  ];
  return (
    <div>
      <p className="label">Security properties — each hardened and regression-locked in the audit</p>
      <h2 className="h2">The five guarantees.</h2>
      <div className="grid" style={{ gridTemplateColumns: "1fr", gap: 10, marginTop: 10 }}>
        {rows.map(([t, d]) => (
          <div
            key={t}
            style={{
              display: "flex",
              gap: 14,
              padding: "14px 16px",
              background: "var(--panel)",
              border: "1px solid var(--border)",
              borderRadius: 10,
            }}
          >
            <div
              className="mono"
              style={{
                color: "#05070d",
                background: "linear-gradient(90deg, var(--accent), var(--accent-2))",
                borderRadius: 8,
                padding: "2px 10px",
                height: "fit-content",
                fontWeight: 700,
                fontSize: "0.8rem",
                whiteSpace: "nowrap",
              }}
            >
              {t}
            </div>
            <p className="small dim" style={{ marginTop: 2 }}>
              {d}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
