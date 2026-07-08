"use client";

// Minimal internal Guide Management admin page (Capability-003, Phase 6).
//
// Intentionally simple: no styling polish, no pagination, no search/filter,
// no auth — mirrors /admin/hospitals (Capability-001). It exists to
// exercise the Guide CRUD API and hospital associations end-to-end, not to
// be a production admin console.
//
// TODO(Capability-004+): once auth exists, gate this route behind an admin
// check.

import { useEffect, useState, type FormEvent } from "react";
import type { Guide, GuideInput, Hospital } from "@workspace/api-client-react";
import { AdminSeoFields } from "@/components/admin/admin-seo-fields";
import { AdminStatusSelect } from "@/components/admin/admin-status-select";

const EMPTY_FORM: GuideInput = {
  title: "",
  summary: "",
  content: "",
  category: "",
  status: "draft",
  seoTitle: "",
  seoDescription: "",
};

function toPayload(form: GuideInput): GuideInput {
  return {
    ...form,
    seoTitle: form.seoTitle === "" ? null : form.seoTitle,
    seoDescription: form.seoDescription === "" ? null : form.seoDescription,
  };
}

export default function AdminGuidesPage() {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<GuideInput>(EMPTY_FORM);
  const [selectedHospitalIds, setSelectedHospitalIds] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function loadAll() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [guidesRes, hospitalsRes] = await Promise.all([
        fetch("/api/guides"),
        fetch("/api/hospitals"),
      ]);
      if (!guidesRes.ok) throw new Error(`Failed to load guides (${guidesRes.status})`);
      if (!hospitalsRes.ok) throw new Error(`Failed to load hospitals (${hospitalsRes.status})`);
      setGuides((await guidesRes.json()) as Guide[]);
      setHospitals((await hospitalsRes.json()) as Hospital[]);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load guides");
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
    setSelectedHospitalIds([]);
    setSubmitError(null);
    setIsFormOpen(true);
  }

  async function openEditForm(guide: Guide) {
    setEditingId(guide.id);
    setForm({
      title: guide.title,
      summary: guide.summary,
      content: guide.content,
      category: guide.category,
      status: guide.status,
      seoTitle: guide.seoTitle ?? "",
      seoDescription: guide.seoDescription ?? "",
      lastVerifiedAt: guide.lastVerifiedAt ?? null,
    });
    setSubmitError(null);
    setIsFormOpen(true);

    try {
      const res = await fetch(`/api/guides/${guide.id}/hospitals`);
      if (res.ok) {
        const associated = (await res.json()) as Hospital[];
        setSelectedHospitalIds(associated.map((h) => h.id));
      } else {
        setSelectedHospitalIds([]);
      }
    } catch {
      setSelectedHospitalIds([]);
    }
  }

  function toggleHospital(hospitalId: number) {
    setSelectedHospitalIds((current) =>
      current.includes(hospitalId)
        ? current.filter((id) => id !== hospitalId)
        : [...current, hospitalId],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const payload = toPayload(form);
      let guideId = editingId;

      if (editingId === null) {
        const res = await fetch("/api/guides", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to create guide (${res.status})`);
        }
        const created = (await res.json()) as Guide;
        guideId = created.id;
      } else {
        const res = await fetch(`/api/guides/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to update guide (${res.status})`);
        }
      }

      if (guideId !== null) {
        const assocRes = await fetch(`/api/guides/${guideId}/hospitals`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ hospitalIds: selectedHospitalIds }),
        });
        if (!assocRes.ok) {
          const body = await assocRes.json().catch(() => null);
          throw new Error(
            body?.error ?? `Failed to save hospital associations (${assocRes.status})`,
          );
        }
      }

      setIsFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setSelectedHospitalIds([]);
      await loadAll();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to save guide");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm("Delete this guide?");
    if (!confirmed) return;

    const res = await fetch(`/api/guides/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) {
      window.alert(`Failed to delete guide (${res.status})`);
      return;
    }
    await loadAll();
  }

  async function handleToggleStatus(guide: Guide) {
    const nextStatus = guide.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/guides/${guide.id}`, {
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
      <h1>Guide Management</h1>
      <p>Internal admin page for Capability-003. No styling polish, functionality only.</p>

      <div style={{ margin: "16px 0" }}>
        <button
          type="button"
          onClick={() => (isFormOpen ? setIsFormOpen(false) : openCreateForm())}
        >
          {isFormOpen ? "Cancel" : "Add Guide"}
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
          <h2>{editingId === null ? "Create Guide" : `Edit Guide #${editingId}`}</h2>

          <label>
            Title
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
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
            Content (plain text / markdown-ready)
            <textarea
              required
              rows={8}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </label>

          <label>
            Category
            <input
              required
              placeholder="e.g. OPD, Billing, Emergency"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </label>

          <AdminStatusSelect
            value={form.status ?? "draft"}
            onChange={(v) => setForm({ ...form, status: v as GuideInput["status"] })}
          />

          <AdminSeoFields
            seoTitle={form.seoTitle ?? ""}
            seoDescription={form.seoDescription ?? ""}
            onSeoTitleChange={(v) => setForm({ ...form, seoTitle: v })}
            onSeoDescriptionChange={(v) => setForm({ ...form, seoDescription: v })}
          />

          <fieldset style={{ border: "1px solid #ccc", padding: 8 }}>
            <legend>Associated Hospitals</legend>
            {hospitals.length === 0 && <p>No hospitals exist yet.</p>}
            {hospitals.map((hospital) => (
              <label key={hospital.id} style={{ display: "block" }}>
                <input
                  type="checkbox"
                  checked={selectedHospitalIds.includes(hospital.id)}
                  onChange={() => toggleHospital(hospital.id)}
                />
                {hospital.name} ({hospital.city})
              </label>
            ))}
          </fieldset>

          {submitError && <p style={{ color: "red" }}>{submitError}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : editingId === null ? "Create Guide" : "Save Guide"}
          </button>
        </form>
      )}

      <h2>Guides</h2>

      {isLoading && <p>Loading…</p>}
      {loadError && <p style={{ color: "red" }}>{loadError}</p>}

      {!isLoading && !loadError && guides.length === 0 && <p>No guides yet.</p>}

      {!isLoading && !loadError && guides.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cellStyle}>ID</th>
              <th style={cellStyle}>Title</th>
              <th style={cellStyle}>Slug</th>
              <th style={cellStyle}>Category</th>
              <th style={cellStyle}>Status</th>
              <th style={cellStyle}></th>
            </tr>
          </thead>
          <tbody>
            {guides.map((guide) => (
              <tr key={guide.id}>
                <td style={cellStyle}>{guide.id}</td>
                <td style={cellStyle}>{guide.title}</td>
                <td style={cellStyle}>{guide.slug}</td>
                <td style={cellStyle}>{guide.category}</td>
                <td style={cellStyle}>{guide.status}</td>
                <td style={cellStyle}>
                  <button type="button" onClick={() => openEditForm(guide)}>
                    Edit
                  </button>{" "}
                  <button type="button" onClick={() => handleToggleStatus(guide)}>
                    {guide.status === "published" ? "Set Draft" : "Publish"}
                  </button>{" "}
                  <button type="button" onClick={() => handleDelete(guide.id)}>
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
