export function Comparison() {
  const rows: [string, string, string][] = [
    ["CAPTCHA / Turnstile", "Chrome/Cloudflare", "vs. bot-computer, not bot-human — an automated agent can solve it; it’s centralized and fingerprinty"],
    ["KYC / ID scan", "Onfido, Plaid", "leaks the entire identity + document; huge compliance surface; the very thing deepfakes forge"],
    ["Social graph", "Pagar.me, 51% attacks", "unlinkable? no — it links accounts, and it excludes the offline majority"],
    ["Soul-bound / wallet", "self-attested", "free to create infinite wallets; a sybil factory unless a device/phone binds them"],
    ["This: zk PoP", "Humanity", "proves uniqueness without identity; per-app nullifiers; on-chain verifiable; nothing to leak"],
  ];
  return (
    <div>
      <p className="label">Where it fits</p>
      <h2 className="h2">Proof-of-personhood vs. the status quo.</h2>
      <div
        style={{
          overflowX: "auto",
          border: "1px solid var(--border)",
          borderRadius: 12,
          marginTop: 12,
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 620, fontSize: "0.86rem" }}>
          <thead>
            <tr style={{ background: "var(--panel-2)" }}>
              {["Approach", "Players", "The honest limit"].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: "left",
                    padding: "12px 16px",
                    fontFamily: "var(--mono)",
                    fontSize: "0.74rem",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--text-dim)",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([a, b, c], i) => (
              <tr key={a} style={{ background: i === rows.length - 1 ? "rgba(52,211,153,0.05)" : undefined }}>
                <td
                  style={{
                    padding: "12px 16px",
                    fontWeight: 600,
                    color: i === rows.length - 1 ? "var(--good)" : "var(--text)",
                    borderBottom: "1px solid var(--border)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {a}
                </td>
                <td style={{ padding: "12px 16px", color: "var(--text-dim)", borderBottom: "1px solid var(--border)" }}>
                  {b}
                </td>
                <td style={{ padding: "12px 16px", color: "var(--text-dim)", borderBottom: "1px solid var(--border)" }}>
                  {c}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
