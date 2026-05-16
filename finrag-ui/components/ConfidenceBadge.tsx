import type { ConfidenceLevel } from "@/lib/types";

interface ConfidenceBadgeProps {
  confidence: number | null;
  declined: boolean;
}

function getLevel(confidence: number | null, declined: boolean): ConfidenceLevel {
  if (declined) return "declined";
  if (confidence === null) return "low";
  if (confidence > 0.8) return "high";
  if (confidence >= 0.5) return "medium";
  return "low";
}

const LEVEL_CONFIG: Record<ConfidenceLevel, { color: string; label: string }> = {
  high:     { color: "var(--text-primary)", label: "High" },
  medium:   { color: "var(--text-secondary)", label: "Med" },
  low:      { color: "var(--danger)", label: "Low" },
  declined: { color: "var(--danger)", label: "—" },
};

export default function ConfidenceBadge({ confidence, declined }: ConfidenceBadgeProps) {
  const level = getLevel(confidence, declined);
  const cfg = LEVEL_CONFIG[level];

  const scoreLabel = declined
    ? "Declined"
    : confidence === null
    ? "—"
    : `${(confidence * 100).toFixed(0)}%`;

  return (
    <div
      className="font-mono"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: "0.6875rem",
        fontWeight: 500,
        color: cfg.color,
      }}
    >
      <span style={{ color: "var(--text-muted)" }}>Confidence</span>
      <span>{scoreLabel}</span>
    </div>
  );
}
