"use client";

import { useEffect, useState } from "react";
import { getAvailableFilings } from "@/lib/api";
import { TICKERS, FILING_TYPES, EXAMPLE_QUERIES } from "@/lib/constants";
import type { QueryFilters } from "@/lib/types";

interface SidebarProps {
  filters: QueryFilters;
  onFiltersChange: (filters: QueryFilters) => void;
  onExampleSelect: (query: string) => void;
}

function formatFilingDate(dateStr: string): string {
  if (!dateStr) return "Unknown";
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return dateStr;
  }
}

export default function Sidebar({ filters, onFiltersChange, onExampleSelect }: SidebarProps) {
  const [availableFilings, setAvailableFilings] = useState<Record<string, Record<string, string[]>>>({});
  const [loadingFilings, setLoadingFilings] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoadingFilings(true);
      const data = await getAvailableFilings();
      setAvailableFilings(data);
      setLoadingFilings(false);
    };
    load();
  }, []);

  const availableDates = availableFilings[filters.ticker]?.[filters.filing_type] ?? [];
  const hasData = availableDates.length > 0;
  const availableFormTypes = availableFilings[filters.ticker] ? Object.keys(availableFilings[filters.ticker]) : [];

  useEffect(() => {
    if (loadingFilings) return;
    if (availableDates.length > 0) {
      if (!availableDates.includes(filters.fiscal_period)) {
        onFiltersChange({ ...filters, fiscal_period: availableDates[0] });
      }
    } else {
      onFiltersChange({ ...filters, fiscal_period: "" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.ticker, filters.filing_type, loadingFilings]);

  return (
    <aside style={{
      width: "var(--sidebar-w)",
      minWidth: "var(--sidebar-w)",
      height: "100vh",
      background: "var(--bg-panel)",
      borderRight: "1px solid var(--border)",
      display: "flex",
      flexDirection: "column",
      zIndex: 10,
    }}>
      {/* ── Header ─────────────────────────────────── */}
      <div style={{
        padding: "24px 20px",
        borderBottom: "1px solid var(--border)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 20, height: 20,
            background: "var(--text-primary)",
            borderRadius: 4,
          }} />
          <div style={{
            fontSize: "0.95rem",
            fontWeight: 600,
            letterSpacing: "-0.01em",
            color: "var(--text-primary)",
          }}>
            FinRAG
          </div>
        </div>
      </div>

      {/* ── Filters ──────────────────────────────── */}
      <div style={{ padding: "20px 16px", flex: 1, overflowY: "auto" }}>
        
        {/* Company Selection */}
        <div style={{ marginBottom: 20 }}>
          <label style={{
            display: "block",
            fontSize: "0.65rem",
            fontWeight: 500,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            marginBottom: 8,
          }}>
            Company
          </label>
          <select
            className="premium-select font-mono"
            value={filters.ticker}
            onChange={(e) => onFiltersChange({ ...filters, ticker: e.target.value, fiscal_period: "" })}
            style={{ fontSize: "0.8125rem" }}
          >
            {TICKERS.map((t) => (
              <option key={t.value} value={t.value}>{t.value} — {t.fullName}</option>
            ))}
          </select>
        </div>

        {/* Filing Type Selection */}
        <div style={{ marginBottom: 20 }}>
          <label style={{
            display: "block",
            fontSize: "0.65rem",
            fontWeight: 500,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            marginBottom: 8,
          }}>
            Filing Type
          </label>
          <div style={{ display: "flex", gap: 6 }}>
            {FILING_TYPES.map((f) => {
              const active = filters.filing_type === f.value;
              const available = !loadingFilings && availableFormTypes.includes(f.value);
              return (
                <button
                  key={f.value}
                  onClick={() => onFiltersChange({ ...filters, filing_type: f.value, fiscal_period: "" })}
                  className="font-mono"
                  style={{
                    flex: 1,
                    padding: "6px 0",
                    background: active ? "var(--text-primary)" : "transparent",
                    color: active ? "var(--bg-base)" : available ? "var(--text-secondary)" : "var(--text-faint)",
                    border: `1px solid ${active ? "var(--text-primary)" : "var(--border)"}`,
                    borderRadius: 6,
                    fontSize: "0.75rem",
                    cursor: available || active ? "pointer" : "not-allowed",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!active && (available || active)) {
                      (e.currentTarget as HTMLButtonElement).style.background = "var(--bg-hover)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                    }
                  }}
                >
                  {f.value}
                </button>
              );
            })}
          </div>
        </div>

        {/* Period Selection */}
        <div style={{ marginBottom: 24 }}>
          <label style={{
            display: "block",
            fontSize: "0.65rem",
            fontWeight: 500,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            marginBottom: 8,
          }}>
            Filing Period
          </label>
          {loadingFilings ? (
            <div className="shimmer" style={{ height: 34, borderRadius: 6 }} />
          ) : hasData ? (
            <select
              className="premium-select"
              value={filters.fiscal_period}
              onChange={(e) => onFiltersChange({ ...filters, fiscal_period: e.target.value })}
            >
              {availableDates.map((d) => (
                <option key={d} value={d}>
                  {formatFilingDate(d)}
                </option>
              ))}
            </select>
          ) : (
            <div style={{
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              padding: "8px 12px",
              border: "1px dashed var(--border)",
              borderRadius: 6,
            }}>
              No data available for {filters.ticker} {filters.filing_type}
            </div>
          )}
        </div>

        <div style={{ height: 1, background: "var(--border)", margin: "24px 0" }} />

        {/* Examples */}
        <label style={{
          display: "block",
          fontSize: "0.65rem",
          fontWeight: 500,
          color: "var(--text-muted)",
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          marginBottom: 12,
        }}>
          Suggestions
        </label>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {EXAMPLE_QUERIES.map((eq, i) => (
            <button
              key={i}
              onClick={() => onExampleSelect(eq.query)}
              style={{
                textAlign: "left",
                background: "transparent",
                border: "none",
                padding: "8px 10px",
                borderRadius: 6,
                color: "var(--text-secondary)",
                fontSize: "0.75rem",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLButtonElement;
                el.style.background = "var(--bg-hover)";
                el.style.color = "var(--text-primary)";
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLButtonElement;
                el.style.background = "transparent";
                el.style.color = "var(--text-secondary)";
              }}
            >
              {eq.description}
            </button>
          ))}
        </div>
      </div>

    </aside>
  );
}
