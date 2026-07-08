"use client";

// Minimal internal Department Management admin page (Capability-004).
//
// Intentionally simple: no styling polish, no pagination, no search/filter,
// no auth — mirrors /admin/guides (Capability-003). It exists to exercise
// the Department CRUD API and hospital associations end-to-end, not to be
// a production admin console.
//
// TODO(Capability-005+): once auth exists, gate this route behind an admin
// check.

import { useEffect, useState, type FormEvent } from "react";
import type { Department, DepartmentInput, Hospital } from "@workspace/api-client-react";
import { AdminSeoFields } from "@/components/admin/admin-seo-fields";
import { AdminStatusSelect } from "@/components/admin/admin-status-select";

const EMPTY_FORM: DepartmentInput = {
  name: "",
  summary: "",
  overview: "",
  whatItTreats: "",
  commonSymptoms: "",
  whenToVisit: "",
  commonProcedures: "",
  status: "draft",
  seoTitle: "",
  seoDescription: "",
};

function toPayload(form: DepartmentInput): DepartmentInput {
  return {
    ...form,
    seoTitle: form.seoTitle === "" ? null : form.seoTitle,
    seoDescription: form.seoDescription === "" ? null : form.seoDescription,
  };
}

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<DepartmentInput>(EMPTY_FORM);
  const [selectedHospitalIds, setSelectedHospitalIds] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function loadAll() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [departmentsRes, hospitalsRes] = await Promise.all([
        fetch("/api/departments"),
        fetch("/api/hospitals"),
      ]);
      if (!departmentsRes.ok)
        throw new Error(`Failed to load departments (${departmentsRes.status})`);
      if (!hospitalsRes.ok) throw new Error(`Failed to load hospitals (${hospitalsRes.status})`);
      setDepartments((await departmentsRes.json()) as Department[]);
      setHospitals((await hospitalsRes.json()) as Hospital[]);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load departments");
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

  async function openEditForm(department: Department) {
    setEditingId(department.id);
    setForm({
      name: department.name,
      summary: department.summary,
      overview: department.overview,
      whatItTreats: department.whatItTreats,
      commonSymptoms: department.commonSymptoms,
      whenToVisit: department.whenToVisit,
      commonProcedures: department.commonProcedures,
      status: department.status,
      seoTitle: department.seoTitle ?? "",
      seoDescription: department.seoDescription ?? "",
      verified: department.verified,
      lastVerifiedAt: department.lastVerifiedAt ?? null,
    });
    setSubmitError(null);
    setIsFormOpen(true);

    try {
      const res = await fetch(`/api/departments/${department.id}/hospitals`);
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
      let departmentId = editingId;

      if (editingId === null) {
        const res = await fetch("/api/departments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to create department (${res.status})`);
        }
        const created = (await res.json()) as Department;
        departmentId = created.id;
      } else {
        const res = await fetch(`/api/departments/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to update department (${res.status})`);
        }
      }

      if (departmentId !== null) {
        const assocRes = await fetch(`/api/departments/${departmentId}/hospitals`, {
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
      setSubmitError(err instanceof Error ? err.message : "Failed to save department");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm("Delete this department?");
    if (!confirmed) return;

    const res = await fetch(`/api/departments/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) {
      window.alert(`Failed to delete department (${res.status})`);
      return;
    }
    await loadAll();
  }

  async function handleToggleStatus(department: Department) {
    const nextStatus = department.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/departments/${department.id}`, {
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
      <h1>Department Management</h1>
      <p>Internal admin page for Capability-004. No styling polish, functionality only.</p>

      <div style={{ margin: "16px 0" }}>
        <button
          type="button"
          onClick={() => (isFormOpen ? setIsFormOpen(false) : openCreateForm())}
        >
          {isFormOpen ? "Cancel" : "Add Department"}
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
          <h2>{editingId === null ? "Create Department" : `Edit Department #${editingId}`}</h2>

          <label>
            Name
            <input
              required
              placeholder="e.g. Cardiology"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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
            Overview
            <textarea
              required
              rows={4}
              value={form.overview}
              onChange={(e) => setForm({ ...form, overview: e.target.value })}
            />
          </label>

          <label>
            What It Treats
            <textarea
              required
              rows={3}
              value={form.whatItTreats}
              onChange={(e) => setForm({ ...form, whatItTreats: e.target.value })}
            />
          </label>

          <label>
            Common Symptoms
            <textarea
              required
              rows={3}
              value={form.commonSymptoms}
              onChange={(e) => setForm({ ...form, commonSymptoms: e.target.value })}
            />
          </label>

          <label>
            When to Visit
            <textarea
              required
              rows={3}
              value={form.whenToVisit}
              onChange={(e) => setForm({ ...form, whenToVisit: e.target.value })}
            />
          </label>

          <label>
            Common Procedures
            <textarea
              required
              rows={3}
              value={form.commonProcedures}
              onChange={(e) => setForm({ ...form, commonProcedures: e.target.value })}
            />
          </label>

          <AdminStatusSelect
            value={form.status ?? "draft"}
            onChange={(v) => setForm({ ...form, status: v as DepartmentInput["status"] })}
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
            {isSubmitting
              ? "Saving…"
              : editingId === null
                ? "Create Department"
                : "Save Department"}
          </button>
        </form>
      )}

      <h2>Departments</h2>

      {isLoading && <p>Loading…</p>}
      {loadError && <p style={{ color: "red" }}>{loadError}</p>}

      {!isLoading && !loadError && departments.length === 0 && <p>No departments yet.</p>}

      {!isLoading && !loadError && departments.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cellStyle}>ID</th>
              <th style={cellStyle}>Name</th>
              <th style={cellStyle}>Slug</th>
              <th style={cellStyle}>Status</th>
              <th style={cellStyle}></th>
            </tr>
          </thead>
          <tbody>
            {departments.map((department) => (
              <tr key={department.id}>
                <td style={cellStyle}>{department.id}</td>
                <td style={cellStyle}>{department.name}</td>
                <td style={cellStyle}>{department.slug}</td>
                <td style={cellStyle}>{department.status}</td>
                <td style={cellStyle}>
                  <button type="button" onClick={() => openEditForm(department)}>
                    Edit
                  </button>{" "}
                  <button type="button" onClick={() => handleToggleStatus(department)}>
                    {department.status === "published" ? "Set Draft" : "Publish"}
                  </button>{" "}
                  <button type="button" onClick={() => handleDelete(department.id)}>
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
