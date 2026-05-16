"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useFinRAGQuery } from "@/hooks/useFinRAGQuery";
import ConfidenceBadge from "./ConfidenceBadge";
import StatusMessage from "./StatusMessage";
import CitationChip from "./CitationChip";
import DeclineState from "./DeclineState";
import type { Citation, QueryFilters } from "@/lib/types";

interface QueryPanelProps {
  filters: QueryFilters;
  onCitationClick: (citation: Citation) => void;
  pendingQuery?: string;
  onPendingQueryConsumed?: () => void;
}

function renderAnswerWithCitations(
  answer: string,
  citations: Citation[],
  onCitationClick: (c: Citation) => void,
  isLoading: boolean
): React.ReactNode {
  if (!answer) return null;
  const parts = answer.split(/(\[\d+\])/g);
  return (
    <span className={isLoading ? "cursor-blink" : ""}>
      {parts.map((part, i) => {
        const match = part.match(/^\[(\d+)\]$/);
        if (match) {
          const idx = parseInt(match[1], 10);
          const citation = citations[idx - 1];
          if (citation) {
            return (
              <CitationChip
                key={i}
                citation={citation}
                index={idx}
                onClick={() => onCitationClick(citation)}
              />
            );
          }
          return <span key={i} className="font-mono" style={{ color: "var(--accent)" }}>{part}</span>;
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
}

function formatPeriodLabel(period: string): string {
  if (!period) return "N/A";
  if (/^\d{4}-\d{2}-\d{2}$/.test(period)) {
    try {
      const d = new Date(period + "T00:00:00");
      return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    } catch { return period; }
  }
  return period;
}

export default function QueryPanel({
  filters, onCitationClick, pendingQuery, onPendingQueryConsumed
}: QueryPanelProps) {
  const {
    submit, reset, answer, citations, confidence,
    isLoading, currentStage, declined, declineReason, error, hasResult
  } = useFinRAGQuery();

  const [query, setQuery] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pendingQuery) {
      setQuery(pendingQuery);
      onPendingQueryConsumed?.();
      setTimeout(() => textareaRef.current?.focus(), 0);
    }
  }, [pendingQuery, onPendingQueryConsumed]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [query]);

  useEffect(() => {
    if (answerRef.current && isLoading) {
      answerRef.current.scrollTop = answerRef.current.scrollHeight;
    }
  }, [answer, isLoading]);

  const handleSubmit = useCallback(() => {
    if (!query.trim() || isLoading) return;
    submit(query.trim(), filters);
  }, [query, isLoading, submit, filters]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleReset = () => {
    reset();
    setQuery("");
    textareaRef.current?.focus();
  };

  const periodLabel = formatPeriodLabel(filters.fiscal_period);

  return (
    <div style={{
      flex: 1,
      display: "flex",
      flexDirection: "column",
      height: "100vh",
      overflow: "hidden",
      position: "relative",
    }}>
      {/* ── Header ──────────────────────────────────────────── */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 32px",
        height: 60,
        background: "rgba(17, 24, 39, 0.8)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--border)",
        flexShrink: 0,
        zIndex: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text-primary)" }}>
            {filters.ticker}
          </div>
          <span style={{ color: "var(--border)" }}>/</span>
          <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
            {filters.filing_type}
          </div>
          <span style={{ color: "var(--border)" }}>/</span>
          <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
            {periodLabel}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {hasResult && (
            <button onClick={handleReset} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              Clear
            </button>
          )}
          <ConfidenceBadge confidence={confidence} declined={declined} />
        </div>
      </div>

      {/* ── Answer Area ─────────────────────────────────────── */}
      <div ref={answerRef} style={{ flex: 1, overflowY: "auto", position: "relative" }}>
        
        {/* User-Centric Onboarding State */}
        {!hasResult && !isLoading && !error && (
          <div className="fade-in" style={{ padding: "48px 64px", maxWidth: 1000, margin: "0 auto" }}>
            
            <div style={{ textAlign: "center", marginBottom: 56, marginTop: 24 }}>
              <h1 style={{ fontSize: "2.75rem", fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em", marginBottom: 16 }}>
                Financial research, simplified.
              </h1>
              <p style={{ fontSize: "1.125rem", color: "var(--text-secondary)", maxWidth: 640, margin: "0 auto", lineHeight: 1.6 }}>
                FinRAG instantly analyzes SEC filings to extract exact figures, identify risks, and summarize strategic outlooks—all backed by verifiable citations.
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, marginBottom: 56 }}>
              <div className="feature-card">
                <div className="feature-icon-wrapper">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 8 }}>
                  Instant Discovery
                </h3>
                <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                  Stop manually parsing 100-page 10-Ks. Ask complex questions and get precise answers extracted directly from the documents.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon-wrapper">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 8 }}>
                  100% Verified
                </h3>
                <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                  Every claim is strictly grounded. The system provides exact page citations and declines to answer if evidence is insufficient.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon-wrapper">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M3 3V21H21M7 16L11 12L15 14L20 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 8 }}>
                  Deep Analysis
                </h3>
                <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                  Seamlessly compare year-over-year trends, analyze operating margins, and uncover management's forward-looking guidance.
                </p>
              </div>
            </div>

            <div>
              <div style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 16 }}>
                Try asking about:
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
                {[
                  { q: "What was the total revenue and net income?", d: "Extract core financial performance metrics." },
                  { q: "What AI-related risk factors were disclosed?", d: "Identify emerging risks and market concerns." },
                  { q: "How did operating margin change year over year?", d: "Analyze margin trends and profitability." },
                  { q: "What did management say about future guidance?", d: "Review forward-looking strategic statements." }
                ].map((item, i) => (
                  <button key={i} onClick={() => setQuery(item.q)} className="suggestion-card">
                    <div style={{ fontSize: "0.9375rem", fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>
                      "{item.q}"
                    </div>
                    <div style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>
                      {item.d}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div style={{ padding: "48px 64px", maxWidth: 900, margin: "0 auto" }}>
            <StatusMessage stage={currentStage} isLoading={isLoading} />
            {answer && (
              <div className="answer-content fade-in" style={{ marginTop: 32 }}>
                {renderAnswerWithCitations(answer, citations, onCitationClick, true)}
              </div>
            )}
          </div>
        )}

        {/* Answer State */}
        {hasResult && !declined && !isLoading && (
          <div className="fade-in" style={{ padding: "48px 64px", maxWidth: 900, margin: "0 auto" }}>
            <div className="answer-content">
              {renderAnswerWithCitations(answer, citations, onCitationClick, false)}
            </div>

            {/* Citations */}
            {citations.length > 0 && (
              <div style={{ marginTop: 48, paddingTop: 32, borderTop: "1px solid var(--border)" }}>
                <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 20 }}>
                  Sources
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
                  {citations.map((c, i) => (
                    <button
                      key={i}
                      onClick={() => onCitationClick(c)}
                      style={{
                        textAlign: "left",
                        background: "var(--bg-panel)",
                        border: "1px solid var(--border)",
                        borderRadius: 12,
                        padding: "20px",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        const el = e.currentTarget as HTMLButtonElement;
                        el.style.background = "var(--bg-elevated)";
                        el.style.borderColor = "var(--border-hover)";
                      }}
                      onMouseLeave={(e) => {
                        const el = e.currentTarget as HTMLButtonElement;
                        el.style.background = "var(--bg-panel)";
                        el.style.borderColor = "var(--border)";
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                        <span className="font-mono" style={{ fontSize: "0.75rem", color: "var(--accent)" }}>[{i + 1}]</span>
                        <span style={{ fontSize: "0.875rem", color: "var(--text-primary)", fontWeight: 500 }}>{c.section}</span>
                        <span style={{ color: "var(--border)" }}>•</span>
                        <span style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>Page {c.page}</span>
                      </div>
                      <div style={{
                        fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6,
                        overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
                      }}>
                        "{c.text}"
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Declined State */}
        {hasResult && declined && !isLoading && (
          <DeclineState
            ticker={filters.ticker}
            filingType={filters.filing_type}
            period={periodLabel}
            declineReason={declineReason}
            onReset={handleReset}
          />
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div style={{ padding: 48, textAlign: "center" }}>
            <div style={{ display: "inline-block", background: "var(--bg-panel)", border: "1px solid var(--danger)", borderRadius: 12, padding: "32px", maxWidth: 400 }}>
              <div style={{ color: "var(--danger)", marginBottom: 16 }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" style={{ margin: "0 auto" }}>
                  <path d="M12 8v4M12 16h.01M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <div style={{ fontSize: "1rem", fontWeight: 500, color: "var(--text-primary)", marginBottom: 24 }}>{error}</div>
              <button onClick={handleReset} className="btn-primary" style={{ width: "100%" }}>
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Input Area ──────────────────────────────────────── */}
      <div style={{
        padding: "24px 32px 32px",
        background: "var(--bg-base)",
        borderTop: "1px solid var(--border)",
        flexShrink: 0,
        zIndex: 10,
      }}>
        <div style={{
          display: "flex",
          alignItems: "flex-end",
          background: "var(--bg-elevated)",
          border: "1px solid var(--border)",
          borderRadius: 12,
          padding: "16px 20px",
          transition: "all 0.2s ease",
          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
        }}
          onFocusCapture={(e) => { 
            (e.currentTarget as HTMLElement).style.borderColor = "var(--border-focus)";
            (e.currentTarget as HTMLElement).style.boxShadow = "0 0 0 2px rgba(99, 102, 241, 0.15)";
          }}
          onBlurCapture={(e) => { 
            (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
            (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 6px -1px rgba(0, 0, 0, 0.1)";
          }}
        >
          <textarea
            ref={textareaRef}
            className="premium-textarea"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about this document..."
            rows={1}
            disabled={isLoading}
            style={{ opacity: isLoading ? 0.5 : 1, flex: 1, marginRight: 16, fontSize: "1rem" }}
          />
          <button
            onClick={handleSubmit}
            disabled={isLoading || !query.trim()}
            className="btn-primary"
            style={{ padding: "8px 16px", height: 40 }}
          >
            {isLoading ? (
              <div className="spinner" style={{ width: 18, height: 18, borderTopColor: "currentColor" }} />
            ) : "Ask FinRAG"}
          </button>
        </div>
      </div>
    </div>
  );
}
