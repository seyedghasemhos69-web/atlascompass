"use client";

// SourcesPanel — ATLAS-012 Milestone C.
//
// Collapsed section at the bottom of the Hospital Review Page. Lets the
// editor manage the hospital's source library without leaving the review
// workflow. Never urgency-driven; never shows in Today's Work.

import { useState, useEffect } from "react";

export type HospitalSource = {
  id: number;
  hospitalId: number;
  displayName: string;
  type: string;
  urlOrContact: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

const SOURCE_TYPES = [
  { value: "official-website", label: "Official Website" },
  { value: "official-document", label: "Official Document" },
  { value: "phone-verification", label: "Phone Verification" },
  { value: "in-person", label: "In-Person" },
  { value: "govt-portal", label: "Govt Portal" },
] as const;

type SourceTypeValue = (typeof SOURCE_TYPES)[number]["value"];

const SOURCE_TYPE_LABEL: Record<string, string> = Object.fromEntries(
  SOURCE_TYPES.map(({ value, label }) => [value, label]),
);

// ── Shared micro-styles ──────────────────────────────────────────────────────
const thCell: React.CSSProperties = {
  padding: "6px 10px",
  textAlign: "left",
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: "0.05em",
  color: "#9ca3af",
  textTransform: "uppercase",
  whiteSpace: "nowrap",
};
const tdCell: React.CSSProperties = {
  padding: "8px 10px",
  verticalAlign: "middle",
  fontSize: 13,
};
const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "5px 8px",
  fontSize: 13,
  border: "1px solid #d1d5db",
  borderRadius: 4,
  background: "#fff",
  boxSizing: "border-box",
};
const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 11,
  fontWeight: 600,
  color: "#6b7280",
  marginBottom: 4,
  letterSpacing: "0.04em",
};
const btnStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 500,
  padding: "3px 10px",
  border: "1px solid #d1d5db",
  borderRadius: 4,
  background: "#fff",
  cursor: "pointer",
  whiteSpace: "nowrap",
};

type EditFormState = {
  displayName: string;
  type: string;
  urlOrContact: string;
};

const DEFAULT_ADD_FORM = {
  displayName: "",
  type: "official-website" as SourceTypeValue,
  urlOrContact: "",
};

export function SourcesPanel({
  hospitalId,
  sources,
  onSourcesChange,
  forceOpen,
}: {
  hospitalId: number;
  sources: HospitalSource[];
  onSourcesChange: (updated: HospitalSource[]) => void;
  forceOpen?: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (forceOpen) setOpen(true);
  }, [forceOpen]);

  // Add-source inline form
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState<typeof DEFAULT_ADD_FORM>({ ...DEFAULT_ADD_FORM });
  const [addSaving, setAddSaving] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Inline edit per-row
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<EditFormState>({
    displayName: "",
    type: "official-website",
    urlOrContact: "",
  });
  const [savingId, setSavingId] = useState<number | null>(null);

  async function handleAdd() {
    if (!addForm.displayName.trim()) {
      setAddError("Display name is required.");
      return;
    }
    setAddSaving(true);
    setAddError(null);
    try {
      const res = await fetch(`/api/hospitals/${hospitalId}/sources`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: addForm.displayName.trim(),
          type: addForm.type,
          urlOrContact: addForm.urlOrContact.trim() || null,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(body.error ?? `Server error (${res.status})`);
      }
      const created = (await res.json()) as HospitalSource;
      onSourcesChange([...sources, created]);
      setAddForm({ ...DEFAULT_ADD_FORM });
      setAddOpen(false);
    } catch (e) {
      setAddError(e instanceof Error ? e.message : "Failed to add source.");
    } finally {
      setAddSaving(false);
    }
  }

  function startEdit(s: HospitalSource) {
    setEditingId(s.id);
    setEditForm({
      displayName: s.displayName,
      type: s.type,
      urlOrContact: s.urlOrContact ?? "",
    });
  }

  async function handleSaveEdit(id: number) {
    setSavingId(id);
    try {
      const res = await fetch(`/api/hospital-sources/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: editForm.displayName.trim(),
          type: editForm.type,
          urlOrContact: editForm.urlOrContact.trim() || null,
        }),
      });
      if (!res.ok) throw new Error(`Server error (${res.status})`);
      const updated = (await res.json()) as HospitalSource;
      onSourcesChange(sources.map(s => (s.id === id ? updated : s)));
      setEditingId(null);
    } catch {
      // no-op: in production add an inline error state
    } finally {
      setSavingId(null);
    }
  }

  async function handleToggleActive(s: HospitalSource) {
    setSavingId(s.id);
    try {
      const res = await fetch(`/api/hospital-sources/${s.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !s.active }),
      });
      if (!res.ok) throw new Error(`Server error (${res.status})`);
      const updated = (await res.json()) as HospitalSource;
      onSourcesChange(sources.map(src => (src.id === s.id ? updated : src)));
    } catch {
      // no-op
    } finally {
      setSavingId(null);
    }
  }

  const inactiveCount = sources.filter(s => !s.active).length;

  return (
    <div style={{ borderTop: "1px solid #e5e7eb" }}>
      {/* ── Collapsible header ── */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          background: "none",
          border: "none",
          font: "inherit",
          color: "inherit",
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "12px 0",
          cursor: "pointer",
          width: "100%",
          textAlign: "left",
        }}
      >
        <span style={{ fontSize: 10, color: "#9ca3af" }}>{open ? "▼" : "▶"}</span>
        <span
          style={{
            fontWeight: 700,
            fontSize: 12,
            letterSpacing: "0.08em",
            color: "#374151",
            textTransform: "uppercase",
          }}
        >
          Sources
        </span>
        {sources.length === 0 ? (
          <span style={{ fontSize: 12, color: "#9ca3af" }}>
            — No sources recorded — add one to track where you verified from
          </span>
        ) : (
          <span style={{ fontSize: 12, color: "#6b7280" }}>
            — {sources.length} {sources.length === 1 ? "source" : "sources"}
            {inactiveCount > 0 && (
              <span style={{ color: "#9ca3af" }}> ({inactiveCount} inactive)</span>
            )}
          </span>
        )}
      </button>

      {/* ── Body ── */}
      {open && (
        <div style={{ paddingBottom: 24 }}>
          {/* Source list */}
          {sources.length === 0 ? (
            <p style={{ margin: "0 0 16px", fontSize: 13, color: "#9ca3af" }}>
              No sources recorded yet.
            </p>
          ) : (
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginBottom: 14,
              }}
            >
              <thead>
                <tr style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <th style={{ ...thCell, paddingLeft: 0 }}>Name</th>
                  <th style={thCell}>Type</th>
                  <th style={thCell}>URL / Contact</th>
                  <th style={thCell}>Status</th>
                  <th
                    style={{
                      ...thCell,
                      paddingRight: 0,
                      textAlign: "right",
                    }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {sources.map(s => {
                  const isSaving = savingId === s.id;
                  if (editingId === s.id) {
                    return (
                      <tr
                        key={s.id}
                        style={{ borderBottom: "1px solid #f3f4f6" }}
                      >
                        <td style={{ ...tdCell, paddingLeft: 0 }}>
                          <input
                            value={editForm.displayName}
                            onChange={e =>
                              setEditForm(f => ({
                                ...f,
                                displayName: e.target.value,
                              }))
                            }
                            style={inputStyle}
                            placeholder="Display name"
                          />
                        </td>
                        <td style={tdCell}>
                          <select
                            value={editForm.type}
                            onChange={e =>
                              setEditForm(f => ({ ...f, type: e.target.value }))
                            }
                            style={inputStyle}
                          >
                            {SOURCE_TYPES.map(t => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td style={tdCell}>
                          <input
                            value={editForm.urlOrContact}
                            onChange={e =>
                              setEditForm(f => ({
                                ...f,
                                urlOrContact: e.target.value,
                              }))
                            }
                            style={inputStyle}
                            placeholder="URL or contact (optional)"
                          />
                        </td>
                        <td style={tdCell} />
                        <td
                          style={{
                            ...tdCell,
                            paddingRight: 0,
                            textAlign: "right",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              gap: 6,
                              justifyContent: "flex-end",
                            }}
                          >
                            <button
                              onClick={() => void handleSaveEdit(s.id)}
                              disabled={isSaving || !editForm.displayName.trim()}
                              style={{
                                ...btnStyle,
                                background: "#111827",
                                color: "#fff",
                                borderColor: "#111827",
                              }}
                            >
                              {isSaving ? "Saving…" : "Save"}
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              style={{ ...btnStyle, color: "#6b7280" }}
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr
                      key={s.id}
                      style={{ borderBottom: "1px solid #f3f4f6" }}
                    >
                      <td style={{ ...tdCell, paddingLeft: 0 }}>
                        <span style={{ fontWeight: 500 }}>{s.displayName}</span>
                      </td>
                      <td style={{ ...tdCell, color: "#6b7280" }}>
                        {SOURCE_TYPE_LABEL[s.type] ?? s.type}
                      </td>
                      <td
                        style={{
                          ...tdCell,
                          color: "#6b7280",
                          maxWidth: 220,
                          wordBreak: "break-all",
                        }}
                      >
                        {s.urlOrContact ? (
                          s.urlOrContact.startsWith("http") ? (
                            <a
                              href={s.urlOrContact}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: "#2563eb", textDecoration: "none" }}
                            >
                              {s.urlOrContact}
                            </a>
                          ) : (
                            s.urlOrContact
                          )
                        ) : (
                          <span style={{ color: "#d1d5db" }}>—</span>
                        )}
                      </td>
                      <td style={tdCell}>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            letterSpacing: "0.04em",
                            padding: "2px 7px",
                            borderRadius: 4,
                            background: s.active ? "#d1fae5" : "#f3f4f6",
                            color: s.active ? "#065f46" : "#9ca3af",
                            border: `1px solid ${s.active ? "#a7f3d0" : "#e5e7eb"}`,
                          }}
                        >
                          {s.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td
                        style={{
                          ...tdCell,
                          paddingRight: 0,
                          textAlign: "right",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            gap: 6,
                            justifyContent: "flex-end",
                          }}
                        >
                          <button
                            onClick={() => startEdit(s)}
                            disabled={isSaving}
                            style={{ ...btnStyle, color: "#374151" }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => void handleToggleActive(s)}
                            disabled={isSaving}
                            style={{
                              ...btnStyle,
                              color: s.active ? "#6b7280" : "#059669",
                            }}
                          >
                            {isSaving ? "…" : s.active ? "Deactivate" : "Restore"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* ── Add source ── */}
          {!addOpen ? (
            <button
              onClick={() => setAddOpen(true)}
              style={{
                ...btnStyle,
                padding: "5px 14px",
                color: "#374151",
              }}
            >
              + Add source
            </button>
          ) : (
            <div
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: 6,
                padding: "14px 16px",
                background: "#f9fafb",
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  color: "#374151",
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                New Source
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <div>
                  <label style={labelStyle}>Display name *</label>
                  <input
                    value={addForm.displayName}
                    onChange={e =>
                      setAddForm(f => ({ ...f, displayName: e.target.value }))
                    }
                    placeholder="e.g. Apollo Chennai Official Website"
                    style={inputStyle}
                    autoFocus
                  />
                </div>
                <div>
                  <label style={labelStyle}>Type</label>
                  <select
                    value={addForm.type}
                    onChange={e =>
                      setAddForm(f => ({ ...f, type: e.target.value as SourceTypeValue }))
                    }
                    style={inputStyle}
                  >
                    {SOURCE_TYPES.map(t => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>URL or contact (optional)</label>
                <input
                  value={addForm.urlOrContact}
                  onChange={e =>
                    setAddForm(f => ({ ...f, urlOrContact: e.target.value }))
                  }
                  placeholder="https://… or phone number"
                  style={inputStyle}
                />
              </div>
              {addError && (
                <p style={{ margin: "0 0 10px", fontSize: 12, color: "#b91c1c" }}>
                  {addError}
                </p>
              )}
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => void handleAdd()}
                  disabled={addSaving || !addForm.displayName.trim()}
                  style={{
                    ...btnStyle,
                    background: "#111827",
                    color: "#fff",
                    borderColor: "#111827",
                    padding: "5px 14px",
                    opacity: !addForm.displayName.trim() ? 0.5 : 1,
                  }}
                >
                  {addSaving ? "Adding…" : "Add source"}
                </button>
                <button
                  onClick={() => {
                    setAddOpen(false);
                    setAddError(null);
                    setAddForm({ ...DEFAULT_ADD_FORM });
                  }}
                  style={{ ...btnStyle, color: "#6b7280", padding: "5px 14px" }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
