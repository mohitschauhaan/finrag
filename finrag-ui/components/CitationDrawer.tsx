"use client";

import { useEffect } from "react";
import type { Citation } from "@/lib/types";

interface CitationDrawerProps {
  citation: Citation | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function CitationDrawer({ citation, isOpen, onClose }: CitationDrawerProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const edgarUrl = citation
    ? `https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${citation.ticker}&type=${citation.filing_type}&dateb=&owner=include&count=10`
    : "#";

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.8)",
          backdropFilter: isOpen ? "blur(4px)" : "none",
          WebkitBackdropFilter: isOpen ? "blur(4px)" : "none",
          zIndex: 40,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "auto" : "none",
          transition: "opacity 0.3s ease",
        }}
      />

      {/* Drawer panel */}
      <div style={{
        position: "fixed",
        top: 0, right: 0,
        width: 480,
        height: "100vh",
        background: "var(--bg-panel)",
        borderLeft: "1px solid var(--border)",
        zIndex: 50,
        display: "flex",
        flexDirection: "column",
        transform: isOpen ? "translateX(0)" : "translateX(100%)",
        transition: isOpen ? "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)" : "transform 0.3s cubic-bezier(0.5, 0, 1, 0.5)",
      }}>
        {citation && (
          <>
            {/* Header */}
            <div style={{
              padding: "32px 32px 24px",
              borderBottom: "1px solid var(--border)",
              display: "flex", justifyContent: "space-between", alignItems: "flex-start",
            }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <div className="font-mono" style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--text-primary)" }}>
                    {citation.ticker}
                  </div>
                  <div className="font-mono" style={{
                    fontSize: "0.75rem",
                    color: "var(--text-secondary)",
                    padding: "4px 8px",
                    background: "var(--bg-hover)",
                    borderRadius: 4,
                  }}>
                    {citation.filing_type}
                  </div>
                </div>
                <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.5, marginBottom: 8 }}>
                  {citation.section}
                </div>
                <div className="font-mono" style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  Page {citation.page}
                </div>
              </div>
              <button
                onClick={onClose}
                className="btn-ghost"
                style={{ padding: 8, height: 32, width: 32, display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: "32px", flex: 1, overflowY: "auto" }}>
              <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 16 }}>
                Source Excerpt
              </div>
              <div style={{
                fontSize: "0.9375rem",
                lineHeight: 1.7,
                color: "var(--text-primary)",
                background: "var(--bg-elevated)",
                padding: "24px",
                borderRadius: 8,
                border: "1px solid var(--border)",
              }}>
                "{citation.text}"
              </div>
              
              <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                <div className="font-mono" style={{
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                  background: "var(--bg-hover)",
                  padding: "6px 10px",
                  borderRadius: 4,
                }}>
                  Relevance: {typeof (citation as any).relevance_score === "number" ? `${((citation as any).relevance_score * 100).toFixed(0)}%` : "—"}
                </div>
                <div className="font-mono" style={{
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                  background: "var(--bg-hover)",
                  padding: "6px 10px",
                  borderRadius: 4,
                }}>
                  {citation.chunk_id?.slice(0, 12) ?? "—"}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div style={{ padding: "24px 32px", borderTop: "1px solid var(--border)" }}>
              <a
                href={edgarUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "16px",
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  textDecoration: "none",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--bg-hover)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--bg-elevated)"; }}
              >
                <div>
                  <div style={{ fontSize: "0.875rem", color: "var(--text-primary)", fontWeight: 500, marginBottom: 4 }}>
                    View on SEC EDGAR
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                    Open original {citation.filing_type} filing
                  </div>
                </div>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: "var(--text-muted)" }}>
                  <path d="M4 12L12 4M12 4H6M12 4V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            </div>
          </>
        )}
      </div>
    </>
  );
}
