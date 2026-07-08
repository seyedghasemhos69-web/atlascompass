"use client";

// Minimal internal Facility Management admin page (Capability-005).
//
// Intentionally simple: no styling polish, no pagination, no search/filter,
// no auth — mirrors /admin/departments (Capability-004). It exists to
// exercise the Facility CRUD API and hospital associations end-to-end, not
// to be a production admin console.
//
// TODO(Capability-006+): once auth exists, gate this route behind an admin
// check.

import { useEffect, useState, type FormEvent } from "react";
import type { Facility, FacilityInput, Hospital } from "@workspace/api-client-react";
import { AdminSeoFields } from "@/components/admin/admin-seo-fields";
import { AdminStatusSelect } from "@/components/admin/admin-status-select";

const EMPTY_FORM: FacilityInput = {
  name: "",
  category: "",
  summary: "",
  overview: "",
  patientInformation: "",
  status: "draft",
  seoTitle: "",
  seoDescription: "",
};

function toPayload(form: FacilityInput): FacilityInput {
  return {
    ...form,
    seoTitle: form.seoTitle === "" ? null : form.seoTitle,
    seoDescription: form.seoDescription === "" ? null : form.seoDescription,
  };
}

export default function AdminFacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FacilityInput>(EMPTY_FORM);
  const [selectedHospitalIds, setSelectedHospitalIds] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function loadAll() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [facilitiesRes, hospitalsRes] = await Promise.all([
        fetch("/api/facilities"),
        fetch("/api/hospitals"),
      ]);
      if (!facilitiesRes.ok) throw new Error(`Failed to load facilities (${facilitiesRes.status})`);
      if (!hospitalsRes.ok) throw new Error(`Failed to load hospitals (${hospitalsRes.status})`);
      setFacilities((await facilitiesRes.json()) as Facility[]);
      setHospitals((await hospitalsRes.json()) as Hospital[]);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load facilities");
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

  async function openEditForm(facility: Facility) {
    setEditingId(facility.id);
    setForm({
      name: facility.name,
      category: facility.category,
      summary: facility.summary,
      overview: facility.overview,
      patientInformation: facility.patientInformation,
      status: facility.status,
      seoTitle: facility.seoTitle ?? "",
      seoDescription: facility.seoDescription ?? "",
      verified: facility.verified,
      lastVerifiedAt: facility.lastVerifiedAt ?? null,
    });
    setSubmitError(null);
    setIsFormOpen(true);

    try {
      const res = await fetch(`/api/facilities/${facility.id}/hospitals`);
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
      let facilityId = editingId;

      if (editingId === null) {
        const res = await fetch("/api/facilities", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to create facility (${res.status})`);
        }
        const created = (await res.json()) as Facility;
        facilityId = created.id;
      } else {
        const res = await fetch(`/api/facilities/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to update facility (${res.status})`);
        }
      }

      if (facilityId !== null) {
        const assocRes = await fetch(`/api/facilities/${facilityId}/hospitals`, {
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
      setSubmitError(err instanceof Error ? err.message : "Failed to save facility");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm("Delete this facility?");
    if (!confirmed) return;

    const res = await fetch(`/api/facilities/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) {
      window.alert(`Failed to delete facility (${res.status})`);
      return;
    }
    await loadAll();
  }

  async function handleToggleStatus(facility: Facility) {
    const nextStatus = facility.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/facilities/${facility.id}`, {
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
      <h1>Facility Management</h1>
      <p>Internal admin page for Capability-005. No styling polish, functionality only.</p>

      <div style={{ margin: "16px 0" }}>
        <button
          type="button"
          onClick={() => (isFormOpen ? setIsFormOpen(false) : openCreateForm())}
        >
          {isFormOpen ? "Cancel" : "Add Facility"}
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
          <h2>{editingId === null ? "Create Facility" : `Edit Facility #${editingId}`}</h2>

          <label>
            Name
            <input
              required
              placeholder="e.g. Blood Bank"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>

          <label>
            Category
            <input
              required
              placeholder="e.g. Emergency, Diagnostics, Support"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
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
            Patient Information
            <textarea
              required
              rows={3}
              placeholder="Generic information about this facility (not hospital-specific timing)"
              value={form.patientInformation}
              onChange={(e) => setForm({ ...form, patientInformation: e.target.value })}
            />
          </label>

          <AdminStatusSelect
            value={form.status ?? "draft"}
            onChange={(v) => setForm({ ...form, status: v as FacilityInput["status"] })}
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
            {isSubmitting ? "Saving…" : editingId === null ? "Create Facility" : "Save Facility"}
          </button>
        </form>
      )}

      <h2>Facilities</h2>

      {isLoading && <p>Loading…</p>}
      {loadError && <p style={{ color: "red" }}>{loadError}</p>}

      {!isLoading && !loadError && facilities.length === 0 && <p>No facilities yet.</p>}

      {!isLoading && !loadError && facilities.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cellStyle}>ID</th>
              <th style={cellStyle}>Name</th>
              <th style={cellStyle}>Category</th>
              <th style={cellStyle}>Slug</th>
              <th style={cellStyle}>Status</th>
              <th style={cellStyle}></th>
            </tr>
          </thead>
          <tbody>
            {facilities.map((facility) => (
              <tr key={facility.id}>
                <td style={cellStyle}>{facility.id}</td>
                <td style={cellStyle}>{facility.name}</td>
                <td style={cellStyle}>{facility.category}</td>
                <td style={cellStyle}>{facility.slug}</td>
                <td style={cellStyle}>{facility.status}</td>
                <td style={cellStyle}>
                  <button type="button" onClick={() => openEditForm(facility)}>
                    Edit
                  </button>{" "}
                  <button type="button" onClick={() => handleToggleStatus(facility)}>
                    {facility.status === "published" ? "Set Draft" : "Publish"}
                  </button>{" "}
                  <button type="button" onClick={() => handleDelete(facility.id)}>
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
