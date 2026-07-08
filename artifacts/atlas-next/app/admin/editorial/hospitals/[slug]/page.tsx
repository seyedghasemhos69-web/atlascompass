"use client";

// Hospital Review Page — ATLAS-011 M7.
//
// A workspace, not a CRUD page. The editor reviews one hospital at a time,
// seeing only what needs attention. Mark Verified is optimistic per entity.
//
// KPI: a familiar hospital with no significant changes reviewable in < 5 min.
// Sections with urgent items open by default; all-current sections collapse.

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { SourcesPanel, type HospitalSource } from "./sources-panel";
import {
  computeUrgency,
  URGENCY_RANK,
  type EntityType,
  type UrgencyLevel,
} from "@workspace/cadence";

// ── Entity types (minimal — only what the review page uses) ───────────────────
type Hospital = {
  id: number; slug: string; name: string; city: string; state: string;
  verified: boolean; lastVerifiedAt: string | null;
  sourceId?: number | null; evidenceNote?: string | null; sourceName?: string | null;
};
type Department = {
  id: number; name: string; status: string;
  verified: boolean; lastVerifiedAt: string | null;
  sourceId?: number | null; evidenceNote?: string | null; sourceName?: string | null;
};
type Facility = {
  id: number; name: string; category: string; status: string;
  verified: boolean; lastVerifiedAt: string | null;
  sourceId?: number | null; evidenceNote?: string | null; sourceName?: string | null;
};
type Guide = {
  id: number; title: string; status: string;
  verified: boolean; lastVerifiedAt: string | null;
  sourceId?: number | null; evidenceNote?: string | null; sourceName?: string | null;
};
type OpdSchedule = {
  id: number; title: string; status: string;
  verified: boolean; lastVerifiedAt: string | null;
  sourceId?: number | null; evidenceNote?: string | null; sourceName?: string | null;
};
type RegGuidance = {
  id: number; registrationTiming: string;
  verified: boolean; lastVerifiedAt: string | null;
  sourceId?: number | null; evidenceNote?: string | null; sourceName?: string | null;
};
type Doctor = {
  id: number; slug: string; name: string; affiliationId: number;
  affiliationDesignation: string; isPrimary: boolean;
  verified: boolean; lastVerifiedAt: string | null;
  affiliationVerified: boolean; affiliationLastVerifiedAt: string | null;
  sourceId?: number | null; evidenceNote?: string | null; sourceName?: string | null;
};

// ── Shared style constants ────────────────────────────────────────────────────
const URGENCY_COLOR: Record<UrgencyLevel, string> = {
  "never-verified": "#b91c1c",
  overdue: "#c2410c",
  "due-soon": "#d97706",
  current: "#15803d",
};
const URGENCY_LABEL: Record<UrgencyLevel, string> = {
  "never-verified": "Never Verified",
  overdue: "Overdue",
  "due-soon": "Due Soon",
  current: "Current",
};
const cell: React.CSSProperties = { padding: "8px 10px", verticalAlign: "middle" };

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// ── UI primitives ─────────────────────────────────────────────────────────────
function Badge({ urgency }: { urgency: UrgencyLevel }) {
  const c = URGENCY_COLOR[urgency];
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, letterSpacing: "0.05em",
      color: c, background: `${c}18`, border: `1px solid ${c}40`,
      borderRadius: 4, padding: "2px 7px", whiteSpace: "nowrap",
    }}>
      {URGENCY_LABEL[urgency]}
    </span>
  );
}

type RowState = { saving: boolean; error: boolean };

// VerifyControl — Mark Verified button + optional source selector + note field.
// For urgency "current" renders "✓ Verified" only (no interactive controls).
// Initialises from the entity's current sourceId/evidenceNote so the common
// case (same source as last time) is a single click.
function VerifyControl({
  urgency, saving, error,
  initialSourceId, initialNote,
  sources, onMark, onAddSource,
}: {
  urgency: UrgencyLevel;
  saving: boolean;
  error: boolean;
  initialSourceId?: number | null;
  initialNote?: string | null;
  sources: HospitalSource[];
  onMark: (sourceId: number | null, note: string) => void;
  onAddSource: () => void;
}) {
  const [selectedId, setSelectedId] = useState<number | null>(initialSourceId ?? null);
  const [note, setNote] = useState(initialNote ?? "");

  if (urgency === "current") {
    return <span style={{ fontSize: 12, color: "#15803d", fontWeight: 500 }}>✓ Verified</span>;
  }

  const activeSources = sources.filter(s => s.active);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
        <button
          onClick={() => onMark(selectedId, note)}
          disabled={saving}
          style={{
            fontSize: 12, fontWeight: 600, padding: "3px 10px",
            border: "1px solid #d1d5db", borderRadius: 4,
            background: error ? "#fef2f2" : "#fff",
            color: error ? "#b91c1c" : "#111827",
            cursor: saving ? "wait" : "pointer", whiteSpace: "nowrap",
          }}
        >
          {saving ? "Saving…" : error ? "Retry" : "Mark Verified"}
        </button>
        {activeSources.length === 0 ? (
          <button
            onClick={onAddSource}
            style={{
              background: "none", border: "none", padding: 0,
              fontSize: 11, color: "#9ca3af", cursor: "pointer", textDecoration: "underline",
            }}
          >
            + add source
          </button>
        ) : (
          <select
            value={selectedId ?? ""}
            onChange={e => setSelectedId(e.target.value ? Number(e.target.value) : null)}
            style={{
              fontSize: 11, padding: "2px 4px",
              border: "1px solid #e5e7eb", borderRadius: 3,
              color: selectedId !== null ? "#374151" : "#9ca3af",
              background: "#fff",
            }}
          >
            <option value="">— no source —</option>
            {activeSources.map(s => (
              <option key={s.id} value={s.id}>{s.displayName}</option>
            ))}
          </select>
        )}
      </div>
      {selectedId !== null && activeSources.length > 0 && (
        <input
          type="text"
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="note (optional)"
          style={{
            fontSize: 11, padding: "2px 6px",
            border: "1px solid #e5e7eb", borderRadius: 3,
            color: "#374151", width: 200,
          }}
        />
      )}
    </div>
  );
}

// ── Inline quick-add form styles ───────────────────────────────────────────────
const inlineFormStyle: React.CSSProperties = {
  display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8,
  padding: "10px 12px",
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: 7,
  marginTop: 8,
};

const inlineInputStyle: React.CSSProperties = {
  fontSize: 13, padding: "5px 9px",
  border: "1px solid #d1d5db", borderRadius: 5,
  background: "#fff", outline: "none",
  fontFamily: "inherit",
  flex: 1, minWidth: 160,
};

const inlineSelectStyle: React.CSSProperties = {
  fontSize: 13, padding: "5px 7px",
  border: "1px solid #d1d5db", borderRadius: 5,
  background: "#fff", fontFamily: "inherit",
};

const inlineSaveStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 600,
  color: "#fff", background: "#2563eb",
  border: "none", borderRadius: 5,
  padding: "5px 14px", cursor: "pointer",
};

// Generic single-entity row (departments, facilities, guides, schedules, guidance)
function EntityRow({
  label, sub, lastVerifiedAt, entityType, verified, rs, onMark, editHref,
  sourceName, evidenceNote, sourceId, sources, onAddSource,
}: {
  label: string; sub?: string;
  lastVerifiedAt: string | null; entityType: EntityType; verified: boolean;
  rs: RowState; onMark: (sourceId: number | null, note: string) => void; editHref?: string;
  sourceName?: string | null; evidenceNote?: string | null;
  sourceId?: number | null; sources: HospitalSource[]; onAddSource: () => void;
}) {
  const urgency = computeUrgency(entityType, verified, lastVerifiedAt);
  return (
    <tr style={{ borderBottom: "1px solid #f3f4f6" }}>
      <td style={{ ...cell, paddingLeft: 0 }}>
        <span style={{ fontWeight: 600, fontSize: 14 }}>{label}</span>
        {sub && <span style={{ fontSize: 12, color: "#9ca3af", marginLeft: 8 }}>{sub}</span>}
      </td>
      <td style={{ ...cell, fontSize: 12 }}>
        <div style={{ color: "#9ca3af", whiteSpace: "nowrap" }}>{fmtDate(lastVerifiedAt)}</div>
        {sourceName && (
          <div style={{ color: "#6b7280", marginTop: 3, fontSize: 11 }}>
            <span style={{ color: "#9ca3af" }}>Source:</span>{" "}
            {sourceName}
            {evidenceNote && (
              <span style={{ color: "#9ca3af" }}> &middot; &ldquo;{evidenceNote}&rdquo;</span>
            )}
          </div>
        )}
      </td>
      <td style={{ ...cell, whiteSpace: "nowrap" }}>
        <Badge urgency={urgency} />
      </td>
      <td style={{ ...cell, paddingRight: 0 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <VerifyControl
            key={`${urgency}-${sourceId ?? "null"}`}
            urgency={urgency}
            saving={rs.saving}
            error={rs.error}
            initialSourceId={sourceId}
            initialNote={evidenceNote}
            sources={sources}
            onMark={onMark}
            onAddSource={onAddSource}
          />
          {editHref && (
            <Link href={editHref} target="_blank" rel="noreferrer"
              style={{ fontSize: 12, color: "#9ca3af", textDecoration: "none", paddingTop: 4 }}>
              Edit ↗
            </Link>
          )}
        </div>
      </td>
    </tr>
  );
}

// Collapsible section — opens by default when urgentCount > 0
function Section({
  title, urgentCount, children, action,
}: { title: string; urgentCount: number; children: React.ReactNode; action?: React.ReactNode }) {
  const [open, setOpen] = useState(urgentCount > 0);
  return (
    <div style={{ borderTop: "1px solid #e5e7eb" }}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <button
          onClick={() => setOpen(o => !o)}
          style={{
            background: "none", border: "none", font: "inherit", color: "inherit",
            display: "flex", alignItems: "center", gap: 10, flex: 1,
            padding: "12px 0", cursor: "pointer", textAlign: "left",
          }}
        >
          <span style={{ fontSize: 10, color: "#9ca3af" }}>{open ? "▼" : "▶"}</span>
          <span style={{
            fontWeight: 700, fontSize: 12, letterSpacing: "0.08em",
            color: "#374151", textTransform: "uppercase",
          }}>
            {title}
          </span>
          {urgentCount > 0
            ? <span style={{ fontSize: 12, color: "#b91c1c", fontWeight: 500 }}>
                — {urgentCount} {urgentCount === 1 ? "item needs" : "items need"} review
              </span>
            : <span style={{ fontSize: 12, color: "#15803d" }}>— all current</span>}
        </button>
        {action && <div style={{ marginLeft: 8, flexShrink: 0 }}>{action}</div>}
      </div>
      {open && <div style={{ paddingBottom: 16 }}>{children}</div>}
    </div>
  );
}

// ── PATCH helper ──────────────────────────────────────────────────────────────
// opts.sourceId / opts.note are included when the editor chose a source.
// Passing opts explicitly (even with null sourceId) overwrites the existing
// evidence citation, which is correct — each verification is a fresh event.
async function patchVerified(
  path: string,
  opts?: { sourceId: number | null; note: string },
): Promise<void> {
  const now = new Date().toISOString();
  const body: Record<string, unknown> = { verified: true, lastVerifiedAt: now };
  if (opts !== undefined) {
    body.sourceId = opts.sourceId;
    body.evidenceNote = opts.note.trim() || null;
  }
  const res = await fetch(path, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`PATCH ${path} returned ${res.status}`);
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function HospitalReviewPage() {
  const params = useParams();
  const slug = Array.isArray(params.slug) ? params.slug[0] : (params.slug ?? "");

  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [schedules, setSchedules] = useState<OpdSchedule[]>([]);
  const [guidance, setGuidance] = useState<RegGuidance | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [sources, setSources] = useState<HospitalSource[]>([]);
  const [sourcePanelOpen, setSourcePanelOpen] = useState(false);
  const openSourcesPanel = useCallback(() => setSourcePanelOpen(true), []);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Per-entity row loading/error state, keyed by "type:id"
  const [rowStates, setRowStates] = useState<Record<string, RowState>>({});
  const rs = (key: string): RowState => rowStates[key] ?? { saving: false, error: false };
  const setRs = (key: string, s: RowState) =>
    setRowStates(prev => ({ ...prev, [key]: s }));

  // Inline quick-add forms
  type QuickAdd = { open: boolean; name: string; status: "draft" | "published"; saving: boolean; error: string | null };
  type FacQuickAdd = QuickAdd & { category: string };
  const emptyDeptAdd  = (): QuickAdd    => ({ open: false, name: "", status: "published", saving: false, error: null });
  const emptyFacAdd   = (): FacQuickAdd => ({ open: false, name: "", category: "", status: "published", saving: false, error: null });
  const [addDept, setAddDept] = useState<QuickAdd>(emptyDeptAdd);
  const [addFac,  setAddFac]  = useState<FacQuickAdd>(emptyFacAdd);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const hospRes = await fetch(`/api/hospitals/slug/${encodeURIComponent(slug)}`);
      if (!hospRes.ok) {
        throw new Error(
          hospRes.status === 404 ? "Hospital not found." : `Error loading hospital (${hospRes.status})`,
        );
      }
      const hosp: Hospital = await hospRes.json();

      const [depts, facs, gdes, scheds, guid, docs, srcs] = await Promise.all([
        fetch(`/api/hospitals/${hosp.id}/departments`).then(r => r.json()).catch(() => []),
        fetch(`/api/hospitals/${hosp.id}/facilities`).then(r => r.json()).catch(() => []),
        fetch(`/api/hospitals/${hosp.id}/guides`).then(r => r.json()).catch(() => []),
        fetch(`/api/hospitals/${hosp.id}/opd-schedules`).then(r => r.json()).catch(() => []),
        fetch(`/api/registration-guidance/hospital/${hosp.id}`)
          .then(r => (r.ok ? r.json() : null))
          .catch(() => null),
        fetch(`/api/hospitals/${hosp.id}/doctors`).then(r => r.json()).catch(() => []),
        fetch(`/api/hospitals/${hosp.id}/sources`).then(r => (r.ok ? r.json() : [])).catch(() => []),
      ]);

      setHospital(hosp);
      setDepartments(Array.isArray(depts) ? depts : []);
      setFacilities(Array.isArray(facs) ? facs : []);
      setGuides(Array.isArray(gdes) ? gdes : []);
      setSchedules(Array.isArray(scheds) ? scheds : []);
      setGuidance(guid && !Array.isArray(guid) ? (guid as RegGuidance) : null);
      setDoctors(Array.isArray(docs) ? docs : []);
      setSources(Array.isArray(srcs) ? srcs : []);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Failed to load.");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => { void load(); }, [load]);

  // ── Mark Verified handler factory ─────────────────────────────────────────
  // Returns a (sourceId, note) → void callback used by VerifyControl.onMark.
  // Optimistically marks verified then calls PATCH, reverting on error.
  function makeHandler(
    key: string,
    path: string,
    setVerified: (sourceId: number | null, note: string) => void,
    revert: () => void,
  ): (sourceId: number | null, note: string) => void {
    return (sourceId, note) => {
      setRs(key, { saving: true, error: false });
      setVerified(sourceId, note);
      void patchVerified(path, { sourceId, note })
        .then(() => setRs(key, { saving: false, error: false }))
        .catch(() => { revert(); setRs(key, { saving: false, error: true }); });
    };
  }

  function markHospital(sourceId: number | null, note: string) {
    if (!hospital) return;
    const now = new Date().toISOString();
    const k = `hosp:${hospital.id}`;
    const origV = hospital.verified;
    const origD = hospital.lastVerifiedAt;
    const origSrc = hospital.sourceId ?? null;
    const origNote = hospital.evidenceNote ?? null;
    const origSrcName = hospital.sourceName ?? null;
    setRs(k, { saving: true, error: false });
    setHospital(h => h ? {
      ...h, verified: true, lastVerifiedAt: now,
      sourceId, evidenceNote: note.trim() || null,
      sourceName: sources.find(s => s.id === sourceId)?.displayName ?? null,
    } : h);
    void patchVerified(`/api/hospitals/${hospital.id}`, { sourceId, note })
      .then(() => setRs(k, { saving: false, error: false }))
      .catch(() => {
        setHospital(h => h ? {
          ...h, verified: origV, lastVerifiedAt: origD,
          sourceId: origSrc, evidenceNote: origNote, sourceName: origSrcName,
        } : h);
        setRs(k, { saving: false, error: true });
      });
  }

  // ── Inline quick-add handlers ──────────────────────────────────────────────
  async function handleAddDept(e: React.FormEvent) {
    e.preventDefault();
    if (!hospital || !addDept.name.trim()) return;
    setAddDept(p => ({ ...p, saving: true, error: null }));
    try {
      const createRes = await fetch("/api/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: addDept.name.trim(), status: addDept.status }),
      });
      if (!createRes.ok) throw new Error(`Create failed (${createRes.status})`);
      const created = await createRes.json() as { id: number; name: string; status: string };
      const linkRes = await fetch(`/api/departments/${created.id}/hospitals`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hospitalIds: [hospital.id] }),
      });
      if (!linkRes.ok) throw new Error(`Link failed (${linkRes.status})`);
      setDepartments(prev => [...prev, {
        id: created.id, name: created.name, status: created.status,
        verified: false, lastVerifiedAt: null,
      }]);
      setAddDept(emptyDeptAdd);
    } catch (err) {
      setAddDept(p => ({ ...p, saving: false, error: err instanceof Error ? err.message : "Failed to add" }));
    }
  }

  async function handleAddFac(e: React.FormEvent) {
    e.preventDefault();
    if (!hospital || !addFac.name.trim() || !addFac.category.trim()) return;
    setAddFac(p => ({ ...p, saving: true, error: null }));
    try {
      const createRes = await fetch("/api/facilities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: addFac.name.trim(), category: addFac.category.trim(), status: addFac.status }),
      });
      if (!createRes.ok) throw new Error(`Create failed (${createRes.status})`);
      const created = await createRes.json() as { id: number; name: string; category: string; status: string };
      const linkRes = await fetch(`/api/facilities/${created.id}/hospitals`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hospitalIds: [hospital.id] }),
      });
      if (!linkRes.ok) throw new Error(`Link failed (${linkRes.status})`);
      setFacilities(prev => [...prev, {
        id: created.id, name: created.name, category: created.category, status: created.status,
        verified: false, lastVerifiedAt: null,
      }]);
      setAddFac(emptyFacAdd);
    } catch (err) {
      setAddFac(p => ({ ...p, saving: false, error: err instanceof Error ? err.message : "Failed to add" }));
    }
  }

  function markGuidance(sourceId: number | null, note: string) {
    if (!guidance) return;
    const now = new Date().toISOString();
    const k = `guid:${guidance.id}`;
    const origV = guidance.verified;
    const origD = guidance.lastVerifiedAt;
    const origSrc = guidance.sourceId ?? null;
    const origNote = guidance.evidenceNote ?? null;
    const origSrcName = guidance.sourceName ?? null;
    setRs(k, { saving: true, error: false });
    setGuidance(g => g ? {
      ...g, verified: true, lastVerifiedAt: now,
      sourceId, evidenceNote: note.trim() || null,
      sourceName: sources.find(s => s.id === sourceId)?.displayName ?? null,
    } : g);
    void patchVerified(`/api/registration-guidance/${guidance.id}`, { sourceId, note })
      .then(() => setRs(k, { saving: false, error: false }))
      .catch(() => {
        setGuidance(g => g ? {
          ...g, verified: origV, lastVerifiedAt: origD,
          sourceId: origSrc, evidenceNote: origNote, sourceName: origSrcName,
        } : g);
        setRs(k, { saving: false, error: true });
      });
  }

  // ── Urgency counts ────────────────────────────────────────────────────────
  function urgentCount(type: EntityType, items: Array<{ verified: boolean; lastVerifiedAt: string | null }>) {
    return items.filter(i => computeUrgency(type, i.verified, i.lastVerifiedAt) !== "current").length;
  }

  const hospUrgency = hospital
    ? computeUrgency("hospital", hospital.verified, hospital.lastVerifiedAt)
    : "current";
  const guidUrgency = guidance
    ? computeUrgency("registration_guidance", guidance.verified, guidance.lastVerifiedAt)
    : "current";

  const doctorUrgentCount = doctors.filter(d =>
    computeUrgency("doctor", d.verified, d.lastVerifiedAt) !== "current" ||
    computeUrgency("doctor_affiliation", d.affiliationVerified, d.affiliationLastVerifiedAt) !== "current",
  ).length;

  const totalUrgent =
    (hospital && hospUrgency !== "current" ? 1 : 0) +
    (guidance && guidUrgency !== "current" ? 1 : 0) +
    doctorUrgentCount +
    urgentCount("opd_schedule", schedules) +
    urgentCount("department", departments) +
    urgentCount("facility", facilities) +
    urgentCount("guide", guides);

  // ── Sort items by urgency (worst first) ───────────────────────────────────
  function sortByUrgency<T extends { verified: boolean; lastVerifiedAt: string | null }>(
    type: EntityType,
    items: T[],
  ): T[] {
    return [...items].sort(
      (a, b) =>
        URGENCY_RANK[computeUrgency(type, a.verified, a.lastVerifiedAt)] -
        URGENCY_RANK[computeUrgency(type, b.verified, b.lastVerifiedAt)],
    );
  }

  // ── Loading / error ───────────────────────────────────────────────────────
  const wrapper: React.CSSProperties = {
    maxWidth: 860, margin: "0 auto", padding: "32px 24px",
    fontFamily: "system-ui, -apple-system, sans-serif",
  };

  if (loading) {
    return (
      <div style={wrapper}>
        <Link href="/admin/editorial" style={{ fontSize: 13, color: "#6b7280", textDecoration: "none" }}>
          ← Today&apos;s Work
        </Link>
        <p style={{ marginTop: 40, color: "#9ca3af" }}>Loading hospital…</p>
      </div>
    );
  }

  if (loadError || !hospital) {
    return (
      <div style={wrapper}>
        <Link href="/admin/editorial" style={{ fontSize: 13, color: "#6b7280", textDecoration: "none" }}>
          ← Today&apos;s Work
        </Link>
        <p style={{ marginTop: 24, color: "#b91c1c" }}>{loadError ?? "Hospital not found."}</p>
        <button
          onClick={() => void load()}
          style={{ fontSize: 13, padding: "6px 14px", border: "1px solid #d1d5db", borderRadius: 4, cursor: "pointer", background: "#fff" }}
        >
          Retry
        </button>
      </div>
    );
  }

  // ── Main render ───────────────────────────────────────────────────────────
  return (
    <div style={wrapper}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <Link href="/admin/editorial" style={{ fontSize: 13, color: "#6b7280", textDecoration: "none" }}>
          ← Today&apos;s Work
        </Link>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 14 }}>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{hospital.name}</h1>
          <span style={{ fontSize: 14, color: "#9ca3af" }}>{hospital.city}, {hospital.state}</span>
        </div>
        <div style={{ marginTop: 8 }}>
          {totalUrgent > 0
            ? <span style={{ fontSize: 13, color: "#b91c1c", fontWeight: 600 }}>
                {totalUrgent} {totalUrgent === 1 ? "entity needs" : "entities need"} review
              </span>
            : <span style={{ fontSize: 13, color: "#15803d", fontWeight: 600 }}>
                ✓ All entities current
              </span>}
        </div>
      </div>

      {/* Hospital record — always visible at top */}
      <div style={{ borderTop: "1px solid #e5e7eb", paddingBottom: 4 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 0 8px" }}>
          <span style={{ fontWeight: 700, fontSize: 12, letterSpacing: "0.08em", color: "#374151", textTransform: "uppercase" }}>
            Hospital Record
          </span>
          <Badge urgency={hospUrgency} />
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <tbody>
            <EntityRow
              label={hospital.name}
              sub={hospital.state}
              lastVerifiedAt={hospital.lastVerifiedAt}
              entityType="hospital"
              verified={hospital.verified}
              rs={rs(`hosp:${hospital.id}`)}
              onMark={markHospital}
              editHref="/admin/hospitals"
              sourceName={hospital.sourceName}
              evidenceNote={hospital.evidenceNote}
              sourceId={hospital.sourceId}
              sources={sources}
              onAddSource={openSourcesPanel}
            />
          </tbody>
        </table>
      </div>

      {/* Registration Guidance */}
      <Section
        title="Registration Guidance"
        urgentCount={guidance && guidUrgency !== "current" ? 1 : 0}
      >
        {guidance ? (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              <EntityRow
                label={guidance.registrationTiming || "Guidance"}
                lastVerifiedAt={guidance.lastVerifiedAt}
                entityType="registration_guidance"
                verified={guidance.verified}
                rs={rs(`guid:${guidance.id}`)}
                onMark={markGuidance}
                editHref="/admin/registration-guidance"
                sourceName={guidance.sourceName}
                evidenceNote={guidance.evidenceNote}
                sourceId={guidance.sourceId}
                sources={sources}
                onAddSource={openSourcesPanel}
              />
            </tbody>
          </table>
        ) : (
          <p style={{ margin: "0 0 12px", fontSize: 13, color: "#9ca3af" }}>No registration guidance on file.</p>
        )}
      </Section>

      {/* Doctors — each has two verification targets: doctor record + affiliation */}
      <Section title="Doctors" urgentCount={doctorUrgentCount}>
        {doctors.length === 0 ? (
          <p style={{ margin: "0 0 12px", fontSize: 13, color: "#9ca3af" }}>No doctors affiliated.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              {sortByUrgency("doctor", doctors).map(doc => {
                const docUrgency = computeUrgency("doctor", doc.verified, doc.lastVerifiedAt);
                const affUrgency = computeUrgency("doctor_affiliation", doc.affiliationVerified, doc.affiliationLastVerifiedAt);
                const dKey = `doc:${doc.id}`;
                const aKey = `aff:${doc.affiliationId}`;

                const origDocV = doc.verified;
                const origDocD = doc.lastVerifiedAt;
                const origAffV = doc.affiliationVerified;
                const origAffD = doc.affiliationLastVerifiedAt;

                return (
                  <tr key={doc.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                    {/* Name */}
                    <td style={{ ...cell, paddingLeft: 0, width: "28%" }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{doc.name}</div>
                      <div style={{ fontSize: 12, color: "#9ca3af" }}>
                        {doc.affiliationDesignation}
                        {doc.isPrimary && <span style={{ marginLeft: 6, color: "#6366f1", fontSize: 11 }}>Primary</span>}
                      </div>
                    </td>
                    {/* Doctor record verification */}
                    <td style={{ ...cell }}>
                      <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: doc.sourceName ? 2 : 4 }}>
                        Doctor · {fmtDate(doc.lastVerifiedAt)}
                      </div>
                      {doc.sourceName && (
                        <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>
                          <span style={{ color: "#9ca3af" }}>Source:</span>{" "}
                          {doc.sourceName}
                          {doc.evidenceNote && (
                            <span style={{ color: "#9ca3af" }}> &middot; &ldquo;{doc.evidenceNote}&rdquo;</span>
                          )}
                        </div>
                      )}
                      <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                        <Badge urgency={docUrgency} />
                        <VerifyControl
                          key={`${docUrgency}-${doc.sourceId ?? "null"}`}
                          urgency={docUrgency}
                          saving={rs(dKey).saving}
                          error={rs(dKey).error}
                          initialSourceId={doc.sourceId}
                          initialNote={doc.evidenceNote}
                          sources={sources}
                          onMark={makeHandler(
                            dKey,
                            `/api/doctors/${doc.id}`,
                            (srcId, note) => setDoctors(prev => prev.map(d =>
                              d.id === doc.id ? {
                                ...d, verified: true, lastVerifiedAt: new Date().toISOString(),
                                sourceId: srcId, evidenceNote: note.trim() || null,
                                sourceName: sources.find(s => s.id === srcId)?.displayName ?? null,
                              } : d,
                            )),
                            () => setDoctors(prev => prev.map(d =>
                              d.id === doc.id ? { ...d, verified: origDocV, lastVerifiedAt: origDocD } : d,
                            )),
                          )}
                          onAddSource={openSourcesPanel}
                        />
                      </div>
                    </td>
                    {/* Affiliation verification */}
                    <td style={{ ...cell }}>
                      <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>
                        Affiliation · {fmtDate(doc.affiliationLastVerifiedAt)}
                      </div>
                      <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                        <Badge urgency={affUrgency} />
                        <VerifyControl
                          key={`${affUrgency}-null`}
                          urgency={affUrgency}
                          saving={rs(aKey).saving}
                          error={rs(aKey).error}
                          initialSourceId={null}
                          initialNote={null}
                          sources={sources}
                          onMark={makeHandler(
                            aKey,
                            `/api/doctor-affiliations/${doc.affiliationId}`,
                            (srcId, note) => setDoctors(prev => prev.map(d =>
                              d.affiliationId === doc.affiliationId
                                ? { ...d, affiliationVerified: true, affiliationLastVerifiedAt: new Date().toISOString() }
                                : d,
                            )),
                            () => setDoctors(prev => prev.map(d =>
                              d.affiliationId === doc.affiliationId
                                ? { ...d, affiliationVerified: origAffV, affiliationLastVerifiedAt: origAffD }
                                : d,
                            )),
                          )}
                          onAddSource={openSourcesPanel}
                        />
                      </div>
                    </td>
                    {/* Edit link */}
                    <td style={{ ...cell, paddingRight: 0, whiteSpace: "nowrap" }}>
                      <Link href="/admin/doctors" target="_blank" rel="noreferrer"
                        style={{ fontSize: 12, color: "#9ca3af", textDecoration: "none" }}>
                        Edit ↗
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Section>

      {/* OPD Schedules */}
      <Section title="OPD Schedules" urgentCount={urgentCount("opd_schedule", schedules)}>
        {schedules.length === 0 ? (
          <p style={{ margin: "0 0 12px", fontSize: 13, color: "#9ca3af" }}>No OPD schedules on file.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              {sortByUrgency("opd_schedule", schedules).map(s => {
                const origV = s.verified;
                const origD = s.lastVerifiedAt;
                return (
                  <EntityRow
                    key={s.id}
                    label={s.title}
                    sub={s.status !== "published" ? `(${s.status})` : undefined}
                    lastVerifiedAt={s.lastVerifiedAt}
                    entityType="opd_schedule"
                    verified={s.verified}
                    rs={rs(`sched:${s.id}`)}
                    onMark={makeHandler(
                      `sched:${s.id}`,
                      `/api/opd-schedules/${s.id}`,
                      (srcId, note) => setSchedules(prev => prev.map(i =>
                        i.id === s.id ? {
                          ...i, verified: true, lastVerifiedAt: new Date().toISOString(),
                          sourceId: srcId, evidenceNote: note.trim() || null,
                          sourceName: sources.find(src => src.id === srcId)?.displayName ?? null,
                        } : i,
                      )),
                      () => setSchedules(prev => prev.map(i =>
                        i.id === s.id ? { ...i, verified: origV, lastVerifiedAt: origD } : i,
                      )),
                    )}
                    editHref="/admin/opd-schedules"
                    sourceName={s.sourceName}
                    evidenceNote={s.evidenceNote}
                    sourceId={s.sourceId}
                    sources={sources}
                    onAddSource={openSourcesPanel}
                  />
                );
              })}
            </tbody>
          </table>
        )}
      </Section>

      {/* Departments */}
      <Section
        title="Departments"
        urgentCount={urgentCount("department", departments)}
        action={
          <button
            type="button"
            onClick={() => setAddDept(p => ({ ...p, open: !p.open }))}
            style={{
              fontSize: 11, fontWeight: 600, color: addDept.open ? "#6b7280" : "#2563eb",
              background: "none", border: "1px solid currentColor", borderRadius: 4,
              padding: "3px 9px", cursor: "pointer",
            }}
          >
            {addDept.open ? "Cancel" : "+ Add Department"}
          </button>
        }
      >
        {departments.length === 0 && !addDept.open ? (
          <p style={{ margin: "0 0 12px", fontSize: 13, color: "#9ca3af" }}>No departments on file.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              {sortByUrgency("department", departments).map(d => {
                const origV = d.verified;
                const origD = d.lastVerifiedAt;
                return (
                  <EntityRow
                    key={d.id}
                    label={d.name}
                    sub={d.status !== "published" ? `(${d.status})` : undefined}
                    lastVerifiedAt={d.lastVerifiedAt}
                    entityType="department"
                    verified={d.verified}
                    rs={rs(`dept:${d.id}`)}
                    onMark={makeHandler(
                      `dept:${d.id}`,
                      `/api/departments/${d.id}`,
                      (srcId, note) => setDepartments(prev => prev.map(i =>
                        i.id === d.id ? {
                          ...i, verified: true, lastVerifiedAt: new Date().toISOString(),
                          sourceId: srcId, evidenceNote: note.trim() || null,
                          sourceName: sources.find(src => src.id === srcId)?.displayName ?? null,
                        } : i,
                      )),
                      () => setDepartments(prev => prev.map(i =>
                        i.id === d.id ? { ...i, verified: origV, lastVerifiedAt: origD } : i,
                      )),
                    )}
                    editHref="/admin/departments"
                    sourceName={d.sourceName}
                    evidenceNote={d.evidenceNote}
                    sourceId={d.sourceId}
                    sources={sources}
                    onAddSource={openSourcesPanel}
                  />
                );
              })}
            </tbody>
          </table>
        )}
        {addDept.open && (
          <form onSubmit={(e) => void handleAddDept(e)} style={inlineFormStyle}>
            <input
              autoFocus
              required
              placeholder="Department name"
              value={addDept.name}
              onChange={e => setAddDept(p => ({ ...p, name: e.target.value }))}
              style={inlineInputStyle}
            />
            <select
              value={addDept.status}
              onChange={e => setAddDept(p => ({ ...p, status: e.target.value as "draft" | "published" }))}
              style={inlineSelectStyle}
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            {addDept.error && <span style={{ fontSize: 11, color: "#b91c1c" }}>{addDept.error}</span>}
            <button type="submit" disabled={addDept.saving} style={inlineSaveStyle}>
              {addDept.saving ? "Adding…" : "Add"}
            </button>
          </form>
        )}
      </Section>

      {/* Facilities */}
      <Section
        title="Facilities"
        urgentCount={urgentCount("facility", facilities)}
        action={
          <button
            type="button"
            onClick={() => setAddFac(p => ({ ...p, open: !p.open }))}
            style={{
              fontSize: 11, fontWeight: 600, color: addFac.open ? "#6b7280" : "#2563eb",
              background: "none", border: "1px solid currentColor", borderRadius: 4,
              padding: "3px 9px", cursor: "pointer",
            }}
          >
            {addFac.open ? "Cancel" : "+ Add Facility"}
          </button>
        }
      >
        {facilities.length === 0 && !addFac.open ? (
          <p style={{ margin: "0 0 12px", fontSize: 13, color: "#9ca3af" }}>No facilities on file.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              {sortByUrgency("facility", facilities).map(f => {
                const origV = f.verified;
                const origD = f.lastVerifiedAt;
                return (
                  <EntityRow
                    key={f.id}
                    label={f.name}
                    sub={f.category}
                    lastVerifiedAt={f.lastVerifiedAt}
                    entityType="facility"
                    verified={f.verified}
                    rs={rs(`fac:${f.id}`)}
                    onMark={makeHandler(
                      `fac:${f.id}`,
                      `/api/facilities/${f.id}`,
                      (srcId, note) => setFacilities(prev => prev.map(i =>
                        i.id === f.id ? {
                          ...i, verified: true, lastVerifiedAt: new Date().toISOString(),
                          sourceId: srcId, evidenceNote: note.trim() || null,
                          sourceName: sources.find(src => src.id === srcId)?.displayName ?? null,
                        } : i,
                      )),
                      () => setFacilities(prev => prev.map(i =>
                        i.id === f.id ? { ...i, verified: origV, lastVerifiedAt: origD } : i,
                      )),
                    )}
                    editHref="/admin/facilities"
                    sourceName={f.sourceName}
                    evidenceNote={f.evidenceNote}
                    sourceId={f.sourceId}
                    sources={sources}
                    onAddSource={openSourcesPanel}
                  />
                );
              })}
            </tbody>
          </table>
        )}
        {addFac.open && (
          <form onSubmit={(e) => void handleAddFac(e)} style={inlineFormStyle}>
            <input
              autoFocus
              required
              placeholder="Facility name"
              value={addFac.name}
              onChange={e => setAddFac(p => ({ ...p, name: e.target.value }))}
              style={inlineInputStyle}
            />
            <input
              required
              placeholder="Category (e.g. Imaging)"
              value={addFac.category}
              onChange={e => setAddFac(p => ({ ...p, category: e.target.value }))}
              style={{ ...inlineInputStyle, width: 160 }}
            />
            <select
              value={addFac.status}
              onChange={e => setAddFac(p => ({ ...p, status: e.target.value as "draft" | "published" }))}
              style={inlineSelectStyle}
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            {addFac.error && <span style={{ fontSize: 11, color: "#b91c1c" }}>{addFac.error}</span>}
            <button type="submit" disabled={addFac.saving} style={inlineSaveStyle}>
              {addFac.saving ? "Adding…" : "Add"}
            </button>
          </form>
        )}
      </Section>

      {/* Guides */}
      <Section title="Guides" urgentCount={urgentCount("guide", guides)}>
        {guides.length === 0 ? (
          <p style={{ margin: "0 0 12px", fontSize: 13, color: "#9ca3af" }}>No guides on file.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              {sortByUrgency("guide", guides).map(g => {
                const origV = g.verified;
                const origD = g.lastVerifiedAt;
                return (
                  <EntityRow
                    key={g.id}
                    label={g.title}
                    sub={g.status !== "published" ? `(${g.status})` : undefined}
                    lastVerifiedAt={g.lastVerifiedAt}
                    entityType="guide"
                    verified={g.verified}
                    rs={rs(`guide:${g.id}`)}
                    onMark={makeHandler(
                      `guide:${g.id}`,
                      `/api/guides/${g.id}`,
                      (srcId, note) => setGuides(prev => prev.map(i =>
                        i.id === g.id ? {
                          ...i, verified: true, lastVerifiedAt: new Date().toISOString(),
                          sourceId: srcId, evidenceNote: note.trim() || null,
                          sourceName: sources.find(src => src.id === srcId)?.displayName ?? null,
                        } : i,
                      )),
                      () => setGuides(prev => prev.map(i =>
                        i.id === g.id ? { ...i, verified: origV, lastVerifiedAt: origD } : i,
                      )),
                    )}
                    editHref="/admin/guides"
                    sourceName={g.sourceName}
                    evidenceNote={g.evidenceNote}
                    sourceId={g.sourceId}
                    sources={sources}
                    onAddSource={openSourcesPanel}
                  />
                );
              })}
            </tbody>
          </table>
        )}
      </Section>

      {/* Sources management panel — collapsed by default, Milestone C */}
      {hospital && (
        <SourcesPanel
          hospitalId={hospital.id}
          sources={sources}
          onSourcesChange={setSources}
          forceOpen={sourcePanelOpen}
        />
      )}

      <div style={{ height: 48 }} />
    </div>
  );
}
