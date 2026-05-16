import type { Citation } from "@/lib/types";

interface CitationChipProps {
  citation: Citation;
  onClick: () => void;
  index: number;
}

export default function CitationChip({ citation, onClick, index }: CitationChipProps) {
  return (
    <button
      onClick={onClick}
      title={`${citation.ticker} · ${citation.filing_type} · ${citation.section} · p.${citation.page}`}
      className="font-mono"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: "0.6875rem",
        fontWeight: 500,
        padding: "2px 8px",
        borderRadius: 4,
        background: "var(--bg-hover)",
        color: "var(--text-secondary)",
        border: "1px solid var(--border)",
        cursor: "pointer",
        verticalAlign: "middle",
        margin: "0 4px",
        transition: "all 0.2s ease",
        whiteSpace: "nowrap",
        position: "relative",
        top: "-1px",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLButtonElement;
        el.style.background = "var(--text-primary)";
        el.style.color = "var(--bg-base)";
        el.style.borderColor = "var(--text-primary)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLButtonElement;
        el.style.background = "var(--bg-hover)";
        el.style.color = "var(--text-secondary)";
        el.style.borderColor = "var(--border)";
      }}
    >
      <span>[{index}]</span>
      <span style={{ opacity: 0.5 }}>·</span>
      <span>{citation.ticker}</span>
    </button>
  );
}
