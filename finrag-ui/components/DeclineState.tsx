interface DeclineStateProps {
  ticker: string;
  filingType: string;
  period: string;
  declineReason: string | null;
  onReset: () => void;
}

export default function DeclineState({
  ticker, filingType, period, declineReason, onReset,
}: DeclineStateProps) {
  return (
    <div
      className="fade-in"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        padding: "48px",
      }}
    >
      <div style={{
        maxWidth: 480,
        width: "100%",
        background: "var(--bg-panel)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "32px",
      }}>
        <div style={{ marginBottom: 16 }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1-11v6h2v-6h-2zm0-4v2h2V7h-2z" fill="var(--text-muted)"/>
          </svg>
        </div>

        <h2 style={{ fontSize: "1.125rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 8 }}>
          Insufficient Evidence
        </h2>

        <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 24 }}>
          Could not find relevant chunks in the <span className="font-mono">{ticker} {filingType}</span> filing for <span className="font-mono">{period}</span>.
        </p>

        {declineReason && (
          <div style={{
            background: "var(--bg-elevated)",
            borderLeft: "2px solid var(--text-muted)",
            padding: "12px 16px",
            marginBottom: 24,
            fontSize: "0.8125rem",
            color: "var(--text-secondary)",
          }}>
            {declineReason}
          </div>
        )}

        <button onClick={onReset} className="btn-primary">
          Try Another Query
        </button>
      </div>
    </div>
  );
}
