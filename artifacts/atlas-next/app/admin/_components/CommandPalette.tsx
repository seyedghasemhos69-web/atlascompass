"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

type Hospital = { id: number; slug: string; name: string; city: string; state: string };

type Item =
  | { kind: "action"; id: string; label: string; sub: string; href: string }
  | { kind: "hospital"; hospital: Hospital };

const QUICK_ACTIONS: Array<{ id: string; label: string; sub: string; href: string }> = [
  { id: "work",       label: "Today's Work",       sub: "Review hospitals by urgency",    href: "/admin/editorial"                },
  { id: "hospitals",  label: "All Hospitals",       sub: "Manage hospital records",        href: "/admin/hospitals"                },
  { id: "depts",      label: "All Departments",     sub: "Manage clinical departments",    href: "/admin/departments"              },
  { id: "doctors",    label: "All Doctors",         sub: "Manage doctor records",          href: "/admin/doctors"                  },
  { id: "facilities", label: "All Facilities",      sub: "Manage hospital facilities",     href: "/admin/facilities"               },
  { id: "guides",     label: "All Guides",          sub: "Manage patient guides",          href: "/admin/guides"                   },
  { id: "opd",        label: "OPD Schedules",       sub: "Manage outpatient schedules",    href: "/admin/opd-schedules"            },
  { id: "reg",        label: "Reg. Guidance",       sub: "Manage registration guidance",   href: "/admin/registration-guidance"    },
];

export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const [query, setQuery]           = useState("");
  const [hospitals, setHospitals]   = useState<Hospital[]>([]);
  const [loading, setLoading]       = useState(true);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef  = useRef<HTMLDivElement>(null);
  const router   = useRouter();

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/hospitals");
        if (res.ok) setHospitals(await res.json());
      } finally {
        setLoading(false);
      }
    })();
    setTimeout(() => inputRef.current?.focus(), 30);
  }, []);

  const q = query.trim().toLowerCase();

  const filtered = q.length === 0
    ? hospitals.slice(0, 6)
    : hospitals
        .filter(h =>
          h.name.toLowerCase().includes(q) ||
          h.city.toLowerCase().includes(q) ||
          h.state.toLowerCase().includes(q),
        )
        .slice(0, 8);

  const showActions = q.length === 0;

  const items: Item[] = [
    ...(showActions
      ? QUICK_ACTIONS.map(a => ({ kind: "action" as const, ...a }))
      : []),
    ...filtered.map(h => ({ kind: "hospital" as const, hospital: h })),
  ];

  const navigate = useCallback((idx: number) => {
    const item = items[idx];
    if (!item) return;
    onClose();
    if (item.kind === "action") {
      router.push(item.href);
    } else {
      router.push(`/admin/editorial/hospitals/${item.hospital.slug}`);
    }
  }, [items, onClose, router]);

  useEffect(() => { setSelectedIdx(0); }, [query]);

  useEffect(() => {
    const el = listRef.current?.children[selectedIdx] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [selectedIdx]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowDown" || e.key === "Tab") {
        e.preventDefault();
        setSelectedIdx(i => Math.min(i + 1, items.length - 1));
      } else if (e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) {
        e.preventDefault();
        setSelectedIdx(i => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        navigate(selectedIdx);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items, selectedIdx, navigate]);

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "rgba(0,0,0,0.45)",
        display: "flex", alignItems: "flex-start", justifyContent: "center",
        paddingTop: "12vh",
      }}
    >
      <div style={{
        width: "100%", maxWidth: 560,
        background: "#fff",
        borderRadius: 12,
        boxShadow: "0 32px 64px rgba(0,0,0,0.28)",
        overflow: "hidden",
        margin: "0 16px",
      }}>
        {/* Search input */}
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "13px 16px",
          borderBottom: "1px solid #f3f4f6",
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
            <circle cx="6.5" cy="6.5" r="5" stroke="#9ca3af" strokeWidth="1.5" />
            <path d="M10.5 10.5L14 14" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search hospitals, navigate to…"
            style={{
              flex: 1, border: "none", outline: "none",
              fontSize: 15, color: "#111827", background: "transparent",
              fontFamily: "inherit",
            }}
          />
          <kbd style={{
            fontSize: 11, color: "#9ca3af",
            background: "#f3f4f6", border: "1px solid #e5e7eb",
            borderRadius: 4, padding: "2px 6px",
            fontFamily: "ui-monospace, monospace",
            flexShrink: 0,
          }}>esc</kbd>
        </div>

        {/* Results */}
        <div ref={listRef} style={{ maxHeight: 420, overflowY: "auto" }}>
          {loading && (
            <div style={{ padding: "16px 18px", color: "#9ca3af", fontSize: 13 }}>
              Loading hospitals…
            </div>
          )}
          {!loading && items.length === 0 && (
            <div style={{ padding: "16px 18px", color: "#9ca3af", fontSize: 13 }}>
              No results for &ldquo;{query}&rdquo;
            </div>
          )}
          {!loading && items.length > 0 && (() => {
            const actionItems  = items.filter(i => i.kind === "action");
            const hospitalItems = items.filter(i => i.kind === "hospital");
            let globalIdx = 0;

            return (
              <>
                {showActions && actionItems.length > 0 && (
                  <>
                    <SectionLabel>Quick Actions</SectionLabel>
                    {actionItems.map(item => {
                      const idx = globalIdx++;
                      return (
                        <ResultRow
                          key={(item as {id:string}).id}
                          selected={selectedIdx === idx}
                          onClick={() => navigate(idx)}
                        >
                          <ActionIcon />
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 500, color: "#111827" }}>
                              {(item as {label:string}).label}
                            </div>
                            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>
                              {(item as {sub:string}).sub}
                            </div>
                          </div>
                          <ChevronRight />
                        </ResultRow>
                      );
                    })}
                  </>
                )}
                {hospitalItems.length > 0 && (
                  <>
                    <SectionLabel>
                      {q.length > 0 ? `Hospitals matching "${query}"` : "Recent Hospitals"}
                    </SectionLabel>
                    {hospitalItems.map(item => {
                      const h = (item as { hospital: Hospital }).hospital;
                      const idx = globalIdx++;
                      return (
                        <ResultRow
                          key={h.id}
                          selected={selectedIdx === idx}
                          onClick={() => navigate(idx)}
                        >
                          <div style={{
                            width: 30, height: 30, borderRadius: 7,
                            background: "#f3f4f6",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 12, fontWeight: 700, color: "#374151", flexShrink: 0,
                          }}>
                            {h.name.charAt(0).toUpperCase()}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                              fontSize: 13, fontWeight: 500, color: "#111827",
                              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                            }}>
                              {h.name}
                            </div>
                            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>
                              {h.city}, {h.state}
                            </div>
                          </div>
                          <ChevronRight />
                        </ResultRow>
                      );
                    })}
                  </>
                )}
              </>
            );
          })()}
        </div>

        {/* Footer hint */}
        <div style={{
          padding: "8px 16px",
          borderTop: "1px solid #f3f4f6",
          display: "flex", gap: 16,
          fontSize: 11, color: "#9ca3af",
        }}>
          <span><kbd style={kbdStyle}>↑↓</kbd> navigate</span>
          <span><kbd style={kbdStyle}>↵</kbd> open</span>
          <span><kbd style={kbdStyle}>esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      padding: "10px 16px 4px",
      fontSize: 10, fontWeight: 700, letterSpacing: "0.07em",
      color: "#9ca3af", textTransform: "uppercase",
    }}>
      {children}
    </div>
  );
}

function ResultRow({
  children, selected, onClick,
}: {
  children: React.ReactNode;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "9px 16px",
        cursor: "pointer",
        background: selected ? "#eff6ff" : "transparent",
        transition: "background 0.08s",
      }}
    >
      {children}
    </div>
  );
}

function ActionIcon() {
  return (
    <div style={{
      width: 30, height: 30, borderRadius: 7,
      background: "#f3f4f6",
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0,
    }}>
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
        <path d="M2 8h12M8 2v12" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function ChevronRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
      <path d="M6 4l4 4-4 4" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const kbdStyle: React.CSSProperties = {
  background: "#f3f4f6", border: "1px solid #e5e7eb",
  borderRadius: 3, padding: "1px 5px",
  fontFamily: "ui-monospace, monospace",
};
