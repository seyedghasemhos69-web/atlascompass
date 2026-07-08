"use client";

// Today's Work — Editorial Workflow opening screen (ATLAS-011 M6, redesigned M12).
//
// Card-based layout with keyboard navigation so the editor can move through
// the queue without touching the mouse.
//
// Keyboard: j / ↓ = next  |  k / ↑ = prev  |  Enter = open review  |  ⌘K = search

import { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type UrgencyLevel = "never-verified" | "overdue" | "due-soon" | "current";

type HospitalSummary = {
  hospitalId: number;
  hospitalSlug: string;
  hospitalName: string;
  city: string;
  urgency: UrgencyLevel;
  itemCount: number;
};

type EditorialQueue = {
  neverVerified: HospitalSummary[];
  overdue: HospitalSummary[];
  dueSoon: HospitalSummary[];
  allCurrentCount: number;
  totalHospitals: number;
};

const URGENCY_COLOR: Record<UrgencyLevel, string> = {
  "never-verified": "#b91c1c",
  overdue:          "#c2410c",
  "due-soon":       "#d97706",
  current:          "#15803d",
};

const URGENCY_LABEL: Record<UrgencyLevel, string> = {
  "never-verified": "NEVER VERIFIED",
  overdue:          "OVERDUE",
  "due-soon":       "DUE SOON",
  current:          "CURRENT",
};

const SECTION_META: Array<{
  key: keyof Pick<EditorialQueue, "neverVerified" | "overdue" | "dueSoon">;
  label: string;
  urgency: UrgencyLevel;
}> = [
  { key: "neverVerified", label: "Never Verified", urgency: "never-verified" },
  { key: "overdue",       label: "Overdue",        urgency: "overdue"        },
  { key: "dueSoon",       label: "Due This Week",  urgency: "due-soon"       },
];

// ── Card ────────────────────────────────────────────────────────────────────────
function HospitalCard({
  hospital,
  globalIdx,
  selected,
  onSelect,
}: {
  hospital: HospitalSummary;
  globalIdx: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const href = `/admin/editorial/hospitals/${hospital.hospitalSlug}`;
  const color = URGENCY_COLOR[hospital.urgency];
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selected) cardRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selected]);

  return (
    <div
      ref={cardRef}
      onClick={onSelect}
      style={{
        display: "flex",
        alignItems: "stretch",
        borderRadius: 8,
        border: `1px solid ${selected ? "#2563eb" : "#e5e7eb"}`,
        background: selected ? "#eff6ff" : "#fff",
        cursor: "pointer",
        overflow: "hidden",
        transition: "border-color 0.1s, background 0.1s",
        marginBottom: 6,
      }}
    >
      {/* Urgency bar */}
      <div style={{ width: 4, flexShrink: 0, background: color }} />

      {/* Content */}
      <div style={{
        flex: 1, padding: "11px 14px",
        display: "flex", alignItems: "center", gap: 12, minWidth: 0,
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontWeight: 600, fontSize: 14, color: "#111827",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}>
            {hospital.hospitalName}
          </div>
          <div style={{ fontSize: 12, color: "#6b7280", marginTop: 1 }}>
            {hospital.city}
          </div>
        </div>

        {/* Item count */}
        <div style={{ fontSize: 12, color: "#9ca3af", flexShrink: 0 }}>
          {hospital.itemCount} {hospital.itemCount === 1 ? "item" : "items"}
        </div>

        {/* Urgency badge */}
        <span style={{
          fontSize: 10, fontWeight: 700, letterSpacing: "0.05em",
          color, background: `${color}18`,
          border: `1px solid ${color}40`,
          borderRadius: 4, padding: "2px 7px", flexShrink: 0,
        }}>
          {URGENCY_LABEL[hospital.urgency]}
        </span>

        {/* Review link */}
        <Link
          href={href}
          onClick={e => e.stopPropagation()}
          style={{
            fontSize: 12, fontWeight: 600, color: "#2563eb",
            textDecoration: "none", flexShrink: 0,
            padding: "4px 10px",
            border: "1px solid #bfdbfe",
            borderRadius: 5,
            background: "#fff",
          }}
        >
          Review
        </Link>
      </div>
    </div>
  );
}

// ── Section group ────────────────────────────────────────────────────────────────
function QueueSection({
  label,
  hospitals,
  globalOffset,
  selectedIdx,
  onSelect,
}: {
  label: string;
  hospitals: HospitalSummary[];
  globalOffset: number;
  selectedIdx: number;
  onSelect: (idx: number) => void;
}) {
  if (hospitals.length === 0) return null;
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{
        fontSize: 11, fontWeight: 700, letterSpacing: "0.07em",
        color: "#9ca3af", textTransform: "uppercase",
        padding: "0 0 8px",
        borderBottom: "1px solid #f3f4f6",
        marginBottom: 8,
      }}>
        {label} <span style={{ fontWeight: 400, fontSize: 12 }}>({hospitals.length})</span>
      </div>
      {hospitals.map((h, i) => (
        <HospitalCard
          key={h.hospitalId}
          hospital={h}
          globalIdx={globalOffset + i}
          selected={selectedIdx === globalOffset + i}
          onSelect={() => onSelect(globalOffset + i)}
        />
      ))}
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────────
export default function EditorialPage() {
  const [queue, setQueue]         = useState<EditorialQueue | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const router = useRouter();

  useEffect(() => { void loadQueue(); }, []);

  async function loadQueue() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/editorial/queue");
      if (!res.ok) throw new Error(`Failed to load editorial queue (${res.status})`);
      setQueue(await res.json());
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load editorial queue");
    } finally {
      setIsLoading(false);
    }
  }

  // Flat ordered list for keyboard navigation
  const allHospitals = useMemo(
    () => queue ? [...queue.neverVerified, ...queue.overdue, ...queue.dueSoon] : [],
    [queue],
  );

  // Keyboard navigation
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.metaKey || e.ctrlKey)
      ) return;

      if (e.key === "j" || e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIdx(i => Math.min(i + 1, allHospitals.length - 1));
      } else if (e.key === "k" || e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIdx(i => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        const h = allHospitals[selectedIdx];
        if (h) router.push(`/admin/editorial/hospitals/${h.hospitalSlug}`);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [allHospitals, selectedIdx, router]);

  const urgentCount = queue ? queue.neverVerified.length + queue.overdue.length : 0;
  const hasWork = urgentCount > 0 || (queue?.dueSoon.length ?? 0) > 0;

  return (
    <main style={{ padding: "28px 32px", maxWidth: 820 }}>
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 800, color: "#111827", letterSpacing: "-0.02em" }}>
          Today&apos;s Work
        </h1>
        {!isLoading && queue && (
          <p style={{ margin: 0, color: "#9ca3af", fontSize: 13 }}>
            {queue.totalHospitals} hospitals tracked
            {hasWork && (
              <span style={{ color: urgentCount > 0 ? "#b91c1c" : "#d97706", fontWeight: 600 }}>
                {" "}— {urgentCount > 0 ? `${urgentCount} urgent` : `${queue.dueSoon.length} due soon`}
              </span>
            )}
          </p>
        )}
      </div>

      {/* States */}
      {isLoading && (
        <p style={{ color: "#9ca3af", fontSize: 13 }}>Loading queue…</p>
      )}
      {loadError && (
        <div style={{ padding: "10px 14px", background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 6, fontSize: 13, color: "#b91c1c" }}>
          {loadError} —{" "}
          <button type="button" onClick={() => void loadQueue()} style={{ color: "#b91c1c", fontWeight: 600, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
            retry
          </button>
        </div>
      )}

      {/* All clear */}
      {!isLoading && !loadError && !hasWork && queue && (
        <div style={{ padding: "12px 16px", background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 8, fontSize: 14, color: "#15803d", fontWeight: 600 }}>
          All {queue.totalHospitals} hospitals are current — nothing needs attention today.
        </div>
      )}

      {/* Queue sections */}
      {!isLoading && !loadError && hasWork && queue && (() => {
        let offset = 0;
        return SECTION_META.map(({ key, label }) => {
          const hospitals = queue[key];
          const el = (
            <QueueSection
              key={key}
              label={label}
              hospitals={hospitals}
              globalOffset={offset}
              selectedIdx={selectedIdx}
              onSelect={setSelectedIdx}
            />
          );
          offset += hospitals.length;
          return el;
        });
      })()}

      {/* Current footer */}
      {!isLoading && !loadError && queue && queue.allCurrentCount > 0 && (
        <p style={{ marginTop: 8, fontSize: 13, color: "#9ca3af", borderTop: "1px solid #f3f4f6", paddingTop: 12 }}>
          {queue.allCurrentCount} {queue.allCurrentCount === 1 ? "hospital is" : "hospitals are"} current — no action needed.
        </p>
      )}

      {/* Keyboard hint */}
      {!isLoading && hasWork && (
        <div style={{ marginTop: 20, fontSize: 11, color: "#d1d5db", display: "flex", gap: 16 }}>
          <span><kbd style={kbdStyle}>j</kbd> / <kbd style={kbdStyle}>k</kbd> navigate</span>
          <span><kbd style={kbdStyle}>↵</kbd> open review</span>
          <span><kbd style={kbdStyle}>⌘K</kbd> search hospitals</span>
        </div>
      )}
    </main>
  );
}

const kbdStyle: React.CSSProperties = {
  background: "#f9fafb",
  border: "1px solid #e5e7eb",
  borderRadius: 3,
  padding: "1px 5px",
  fontFamily: "ui-monospace, monospace",
  fontSize: 10,
};
