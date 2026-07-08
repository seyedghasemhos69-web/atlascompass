"use client";

// Minimal internal Medical Knowledge admin page (Capability-006).
//
// Intentionally simple: no styling polish, no pagination, no search/filter,
// no auth — mirrors /admin/facilities (Capability-005). It exists to
// exercise the Medical Knowledge CRUD API and its department/guide
// associations end-to-end, not to be a production admin console.
//
// This entity carries EDUCATIONAL INFORMATION ONLY — no patient data,
// report values, or diagnosis fields exist here by design. It also has no
// hospital association (unlike Facility/Department/Guide) — only
// Department and Guide.
//
// TODO(Capability-007+): once auth exists, gate this route behind an admin
// check.

import { useEffect, useState, type FormEvent } from "react";
import type {
  Department,
  Guide,
  MedicalKnowledge,
  MedicalKnowledgeInput,
} from "@workspace/api-client-react";
import { AdminSeoFields } from "@/components/admin/admin-seo-fields";
import { AdminStatusSelect } from "@/components/admin/admin-status-select";

const KNOWLEDGE_TYPES: MedicalKnowledgeInput["knowledgeType"][] = [
  "LABORATORY_TEST",
  "IMAGING",
  "DIAGNOSTIC_PROCEDURE",
  "SCREENING",
  "MEASUREMENT",
];

const EMPTY_FORM: MedicalKnowledgeInput = {
  name: "",
  knowledgeType: "LABORATORY_TEST",
  summary: "",
  overview: "",
  purpose: "",
  preparation: "",
  howItIsPerformed: "",
  status: "draft",
  seoTitle: "",
  seoDescription: "",
};

function toPayload(form: MedicalKnowledgeInput): MedicalKnowledgeInput {
  return {
    ...form,
    seoTitle: form.seoTitle === "" ? null : form.seoTitle,
    seoDescription: form.seoDescription === "" ? null : form.seoDescription,
  };
}

export default function AdminMedicalKnowledgePage() {
  const [entries, setEntries] = useState<MedicalKnowledge[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<MedicalKnowledgeInput>(EMPTY_FORM);
  const [selectedDepartmentIds, setSelectedDepartmentIds] = useState<number[]>([]);
  const [selectedGuideIds, setSelectedGuideIds] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function loadAll() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [entriesRes, departmentsRes, guidesRes] = await Promise.all([
        fetch("/api/medical-knowledge"),
        fetch("/api/departments"),
        fetch("/api/guides"),
      ]);
      if (!entriesRes.ok)
        throw new Error(`Failed to load medical knowledge entries (${entriesRes.status})`);
      if (!departmentsRes.ok)
        throw new Error(`Failed to load departments (${departmentsRes.status})`);
      if (!guidesRes.ok) throw new Error(`Failed to load guides (${guidesRes.status})`);
      setEntries((await entriesRes.json()) as MedicalKnowledge[]);
      setDepartments((await departmentsRes.json()) as Department[]);
      setGuides((await guidesRes.json()) as Guide[]);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load medical knowledge entries");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  function openCreateForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSelectedDepartmentIds([]);
    setSelectedGuideIds([]);
    setSubmitError(null);
    setIsFormOpen(true);
  }

  async function openEditForm(entry: MedicalKnowledge) {
    setEditingId(entry.id);
    setForm({
      name: entry.name,
      knowledgeType: entry.knowledgeType,
      summary: entry.summary,
      overview: entry.overview,
      purpose: entry.purpose,
      preparation: entry.preparation,
      howItIsPerformed: entry.howItIsPerformed,
      status: entry.status,
      seoTitle: entry.seoTitle ?? "",
      seoDescription: entry.seoDescription ?? "",
      verified: entry.verified,
      lastVerifiedAt: entry.lastVerifiedAt ?? null,
    });
    setSubmitError(null);
    setIsFormOpen(true);

    try {
      const [departmentsRes, guidesRes] = await Promise.all([
        fetch(`/api/medical-knowledge/${entry.id}/departments`),
        fetch(`/api/medical-knowledge/${entry.id}/guides`),
      ]);
      setSelectedDepartmentIds(
        departmentsRes.ok ? ((await departmentsRes.json()) as Department[]).map((d) => d.id) : [],
      );
      setSelectedGuideIds(
        guidesRes.ok ? ((await guidesRes.json()) as Guide[]).map((g) => g.id) : [],
      );
    } catch {
      setSelectedDepartmentIds([]);
      setSelectedGuideIds([]);
    }
  }

  function toggleDepartment(departmentId: number) {
    setSelectedDepartmentIds((current) =>
      current.includes(departmentId)
        ? current.filter((id) => id !== departmentId)
        : [...current, departmentId],
    );
  }

  function toggleGuide(guideId: number) {
    setSelectedGuideIds((current) =>
      current.includes(guideId) ? current.filter((id) => id !== guideId) : [...current, guideId],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const payload = toPayload(form);
      let entryId = editingId;

      if (editingId === null) {
        const res = await fetch("/api/medical-knowledge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(
            body?.error ?? `Failed to create medical knowledge entry (${res.status})`,
          );
        }
        const created = (await res.json()) as MedicalKnowledge;
        entryId = created.id;
      } else {
        const res = await fetch(`/api/medical-knowledge/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(
            body?.error ?? `Failed to update medical knowledge entry (${res.status})`,
          );
        }
      }

      if (entryId !== null) {
        const [deptAssocRes, guideAssocRes] = await Promise.all([
          fetch(`/api/medical-knowledge/${entryId}/departments`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ departmentIds: selectedDepartmentIds }),
          }),
          fetch(`/api/medical-knowledge/${entryId}/guides`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ guideIds: selectedGuideIds }),
          }),
        ]);
        if (!deptAssocRes.ok) {
          const body = await deptAssocRes.json().catch(() => null);
          throw new Error(
            body?.error ?? `Failed to save department associations (${deptAssocRes.status})`,
          );
        }
        if (!guideAssocRes.ok) {
          const body = await guideAssocRes.json().catch(() => null);
          throw new Error(
            body?.error ?? `Failed to save guide associations (${guideAssocRes.status})`,
          );
        }
      }

      setIsFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setSelectedDepartmentIds([]);
      setSelectedGuideIds([]);
      await loadAll();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to save medical knowledge entry");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm("Delete this medical knowledge entry?");
    if (!confirmed) return;

    const res = await fetch(`/api/medical-knowledge/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) {
      window.alert(`Failed to delete medical knowledge entry (${res.status})`);
      return;
    }
    await loadAll();
  }

  async function handleToggleStatus(entry: MedicalKnowledge) {
    const nextStatus = entry.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/medical-knowledge/${entry.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      window.alert(`Failed to update status (${res.status})`);
      return;
    }
    await loadAll();
  }

  return (
    <main style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <h1>Medical Knowledge Management</h1>
      <p>Internal admin page for Capability-006. No styling polish, functionality only.</p>
      <p style={{ color: "#555" }}>
        Educational information only — no patient data, report values, or diagnosis fields belong
        here.
      </p>

      <div style={{ margin: "16px 0" }}>
        <button
          type="button"
          onClick={() => (isFormOpen ? setIsFormOpen(false) : openCreateForm())}
        >
          {isFormOpen ? "Cancel" : "Add Medical Knowledge Entry"}
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            maxWidth: 520,
            marginBottom: 24,
          }}
        >
          <h2>{editingId === null ? "Create Entry" : `Edit Entry #${editingId}`}</h2>

          <label>
            Name
            <input
              required
              placeholder="e.g. Complete Blood Count (CBC)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>

          <label>
            Knowledge Type
            <select
              value={form.knowledgeType}
              onChange={(e) =>
                setForm({
                  ...form,
                  knowledgeType: e.target.value as MedicalKnowledgeInput["knowledgeType"],
                })
              }
            >
              {KNOWLEDGE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label>
            Summary
            <textarea
              required
              rows={2}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
            />
          </label>

          <label>
            Overview
            <textarea
              required
              rows={4}
              value={form.overview}
              onChange={(e) => setForm({ ...form, overview: e.target.value })}
            />
          </label>

          <label>
            Purpose
            <textarea
              required
              rows={3}
              placeholder="Why this test/procedure is done"
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
            />
          </label>

          <label>
            Preparation
            <textarea
              required
              rows={3}
              placeholder="Generic preparation guidance (e.g. fasting)"
              value={form.preparation}
              onChange={(e) => setForm({ ...form, preparation: e.target.value })}
            />
          </label>

          <label>
            How It Is Performed
            <textarea
              required
              rows={3}
              value={form.howItIsPerformed}
              onChange={(e) => setForm({ ...form, howItIsPerformed: e.target.value })}
            />
          </label>

          <AdminStatusSelect
            value={form.status ?? "draft"}
            onChange={(v) => setForm({ ...form, status: v as MedicalKnowledgeInput["status"] })}
          />

          <AdminSeoFields
            seoTitle={form.seoTitle ?? ""}
            seoDescription={form.seoDescription ?? ""}
            onSeoTitleChange={(v) => setForm({ ...form, seoTitle: v })}
            onSeoDescriptionChange={(v) => setForm({ ...form, seoDescription: v })}
          />

          <fieldset style={{ border: "1px solid #ccc", padding: 8 }}>
            <legend>Associated Departments</legend>
            {departments.length === 0 && <p>No departments exist yet.</p>}
            {departments.map((department) => (
              <label key={department.id} style={{ display: "block" }}>
                <input
                  type="checkbox"
                  checked={selectedDepartmentIds.includes(department.id)}
                  onChange={() => toggleDepartment(department.id)}
                />
                {department.name}
              </label>
            ))}
          </fieldset>

          <fieldset style={{ border: "1px solid #ccc", padding: 8 }}>
            <legend>Associated Guides</legend>
            {guides.length === 0 && <p>No guides exist yet.</p>}
            {guides.map((guide) => (
              <label key={guide.id} style={{ display: "block" }}>
                <input
                  type="checkbox"
                  checked={selectedGuideIds.includes(guide.id)}
                  onChange={() => toggleGuide(guide.id)}
                />
                {guide.title}
              </label>
            ))}
          </fieldset>

          {submitError && <p style={{ color: "red" }}>{submitError}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : editingId === null ? "Create Entry" : "Save Entry"}
          </button>
        </form>
      )}

      <h2>Medical Knowledge Entries</h2>

      {isLoading && <p>Loading…</p>}
      {loadError && <p style={{ color: "red" }}>{loadError}</p>}

      {!isLoading && !loadError && entries.length === 0 && <p>No medical knowledge entries yet.</p>}

      {!isLoading && !loadError && entries.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cellStyle}>ID</th>
              <th style={cellStyle}>Name</th>
              <th style={cellStyle}>Type</th>
              <th style={cellStyle}>Slug</th>
              <th style={cellStyle}>Status</th>
              <th style={cellStyle}></th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td style={cellStyle}>{entry.id}</td>
                <td style={cellStyle}>{entry.name}</td>
                <td style={cellStyle}>{entry.knowledgeType}</td>
                <td style={cellStyle}>{entry.slug}</td>
                <td style={cellStyle}>{entry.status}</td>
                <td style={cellStyle}>
                  <button type="button" onClick={() => openEditForm(entry)}>
                    Edit
                  </button>{" "}
                  <button type="button" onClick={() => handleToggleStatus(entry)}>
                    {entry.status === "published" ? "Set Draft" : "Publish"}
                  </button>{" "}
                  <button type="button" onClick={() => handleDelete(entry.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

const cellStyle: React.CSSProperties = {
  border: "1px solid #ccc",
  padding: "4px 8px",
  textAlign: "left",
};
