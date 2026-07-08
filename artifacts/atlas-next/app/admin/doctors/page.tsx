"use client";

// Minimal internal Doctor Management admin page (Capability-008).
//
// Intentionally simple: no styling polish, no pagination, no search/filter,
// no auth — mirrors /admin/departments (Capability-004). It exists to
// exercise the Doctor CRUD API and hospital/department affiliations
// end-to-end, not to be a production admin console.
//
// A Doctor is standalone: its identity fields are edited separately from
// its affiliations. Affiliations are a repeatable list of
// {hospital, department?, designation, isPrimary} rows rather than a simple
// checkbox list, because each affiliation carries its own attributes.
//
// TODO(Capability-009+): once auth exists, gate this route behind an admin
// check.

import { useEffect, useState, type FormEvent } from "react";
import type {
  Doctor,
  DoctorInput,
  DoctorAffiliation,
  Hospital,
  Department,
} from "@workspace/api-client-react";
import { AdminSeoFields } from "@/components/admin/admin-seo-fields";
import { AdminStatusSelect } from "@/components/admin/admin-status-select";

const EMPTY_FORM: DoctorInput = {
  name: "",
  qualification: "",
  designation: "",
  shortBio: "",
  languages: "",
  experienceYears: 0,
  status: "draft",
  seoTitle: "",
  seoDescription: "",
};

type AffiliationRow = {
  hospitalId: number | "";
  departmentId: number | "";
  designation: string;
  isPrimary: boolean;
};

const EMPTY_AFFILIATION_ROW: AffiliationRow = {
  hospitalId: "",
  departmentId: "",
  designation: "",
  isPrimary: false,
};

function toPayload(form: DoctorInput): DoctorInput {
  return {
    ...form,
    seoTitle: form.seoTitle === "" ? null : form.seoTitle,
    seoDescription: form.seoDescription === "" ? null : form.seoDescription,
  };
}

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<DoctorInput>(EMPTY_FORM);
  const [affiliationRows, setAffiliationRows] = useState<AffiliationRow[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function loadAll() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [doctorsRes, hospitalsRes, departmentsRes] = await Promise.all([
        fetch("/api/doctors"),
        fetch("/api/hospitals"),
        fetch("/api/departments"),
      ]);
      if (!doctorsRes.ok) throw new Error(`Failed to load doctors (${doctorsRes.status})`);
      if (!hospitalsRes.ok) throw new Error(`Failed to load hospitals (${hospitalsRes.status})`);
      if (!departmentsRes.ok)
        throw new Error(`Failed to load departments (${departmentsRes.status})`);
      setDoctors((await doctorsRes.json()) as Doctor[]);
      setHospitals((await hospitalsRes.json()) as Hospital[]);
      setDepartments((await departmentsRes.json()) as Department[]);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load doctors");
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
    setAffiliationRows([]);
    setSubmitError(null);
    setIsFormOpen(true);
  }

  async function openEditForm(doctor: Doctor) {
    setEditingId(doctor.id);
    setForm({
      name: doctor.name,
      qualification: doctor.qualification,
      designation: doctor.designation,
      shortBio: doctor.shortBio,
      languages: doctor.languages,
      experienceYears: doctor.experienceYears,
      status: doctor.status,
      seoTitle: doctor.seoTitle ?? "",
      seoDescription: doctor.seoDescription ?? "",
      verified: doctor.verified,
      lastVerifiedAt: doctor.lastVerifiedAt ?? null,
    });
    setSubmitError(null);
    setIsFormOpen(true);

    try {
      const res = await fetch(`/api/doctors/${doctor.id}/affiliations`);
      if (res.ok) {
        const affiliations = (await res.json()) as DoctorAffiliation[];
        setAffiliationRows(
          affiliations.map((affiliation) => ({
            hospitalId: affiliation.hospitalId,
            departmentId: affiliation.departmentId ?? "",
            designation: affiliation.designation,
            isPrimary: affiliation.isPrimary,
          })),
        );
      } else {
        setAffiliationRows([]);
      }
    } catch {
      setAffiliationRows([]);
    }
  }

  function addAffiliationRow() {
    setAffiliationRows((rows) => [...rows, { ...EMPTY_AFFILIATION_ROW }]);
  }

  function updateAffiliationRow(index: number, patch: Partial<AffiliationRow>) {
    setAffiliationRows((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function removeAffiliationRow(index: number) {
    setAffiliationRows((rows) => rows.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const payload = toPayload(form);
      let doctorId = editingId;

      if (editingId === null) {
        const res = await fetch("/api/doctors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to create doctor (${res.status})`);
        }
        const created = (await res.json()) as Doctor;
        doctorId = created.id;
      } else {
        const res = await fetch(`/api/doctors/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to update doctor (${res.status})`);
        }
      }

      if (doctorId !== null) {
        const invalidRow = affiliationRows.find(
          (row) => row.hospitalId === "" || row.designation.trim() === "",
        );
        if (invalidRow) {
          throw new Error("Every affiliation needs a hospital and a designation.");
        }

        const affiliationsPayload = {
          affiliations: affiliationRows.map((row) => ({
            hospitalId: row.hospitalId as number,
            departmentId: row.departmentId === "" ? null : (row.departmentId as number),
            designation: row.designation,
            isPrimary: row.isPrimary,
          })),
        };

        const assocRes = await fetch(`/api/doctors/${doctorId}/affiliations`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(affiliationsPayload),
        });
        if (!assocRes.ok) {
          const body = await assocRes.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to save affiliations (${assocRes.status})`);
        }
      }

      setIsFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setAffiliationRows([]);
      await loadAll();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to save doctor");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm("Delete this doctor?");
    if (!confirmed) return;

    const res = await fetch(`/api/doctors/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) {
      window.alert(`Failed to delete doctor (${res.status})`);
      return;
    }
    await loadAll();
  }

  async function handleToggleStatus(doctor: Doctor) {
    const nextStatus = doctor.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/doctors/${doctor.id}`, {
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
      <h1>Doctor Management</h1>
      <p>Internal admin page for Capability-008. No styling polish, functionality only.</p>

      <div style={{ margin: "16px 0" }}>
        <button
          type="button"
          onClick={() => (isFormOpen ? setIsFormOpen(false) : openCreateForm())}
        >
          {isFormOpen ? "Cancel" : "Add Doctor"}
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
          <h2>{editingId === null ? "Create Doctor" : `Edit Doctor #${editingId}`}</h2>

          <label>
            Name
            <input
              required
              placeholder="e.g. Dr. Anita Rao"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>

          <label>
            Qualification
            <input
              required
              placeholder="e.g. MBBS, MD (Cardiology)"
              value={form.qualification}
              onChange={(e) => setForm({ ...form, qualification: e.target.value })}
            />
          </label>

          <label>
            Designation
            <input
              required
              placeholder="e.g. Senior Consultant"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
            />
          </label>

          <label>
            Short Bio
            <textarea
              required
              rows={3}
              value={form.shortBio}
              onChange={(e) => setForm({ ...form, shortBio: e.target.value })}
            />
          </label>

          <label>
            Languages
            <input
              required
              placeholder="e.g. English, Hindi, Tamil"
              value={form.languages}
              onChange={(e) => setForm({ ...form, languages: e.target.value })}
            />
          </label>

          <label>
            Experience (years)
            <input
              required
              type="number"
              min={0}
              value={form.experienceYears}
              onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })}
            />
          </label>

          <AdminStatusSelect
            value={form.status ?? "draft"}
            onChange={(v) => setForm({ ...form, status: v as DoctorInput["status"] })}
          />

          <AdminSeoFields
            seoTitle={form.seoTitle ?? ""}
            seoDescription={form.seoDescription ?? ""}
            onSeoTitleChange={(v) => setForm({ ...form, seoTitle: v })}
            onSeoDescriptionChange={(v) => setForm({ ...form, seoDescription: v })}
          />

          <fieldset style={{ border: "1px solid #ccc", padding: 8 }}>
            <legend>Affiliations</legend>
            {hospitals.length === 0 && <p>No hospitals exist yet.</p>}
            {affiliationRows.length === 0 && <p>No affiliations yet.</p>}
            {affiliationRows.map((row, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  alignItems: "center",
                  borderBottom: "1px solid #eee",
                  paddingBottom: 8,
                  marginBottom: 8,
                }}
              >
                <select
                  required
                  value={row.hospitalId}
                  onChange={(e) =>
                    updateAffiliationRow(index, {
                      hospitalId: e.target.value === "" ? "" : Number(e.target.value),
                    })
                  }
                >
                  <option value="">Select hospital…</option>
                  {hospitals.map((hospital) => (
                    <option key={hospital.id} value={hospital.id}>
                      {hospital.name}
                    </option>
                  ))}
                </select>

                <select
                  value={row.departmentId}
                  onChange={(e) =>
                    updateAffiliationRow(index, {
                      departmentId: e.target.value === "" ? "" : Number(e.target.value),
                    })
                  }
                >
                  <option value="">No department</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>

                <input
                  required
                  placeholder="Designation at this hospital"
                  value={row.designation}
                  onChange={(e) => updateAffiliationRow(index, { designation: e.target.value })}
                />

                <label>
                  <input
                    type="checkbox"
                    checked={row.isPrimary}
                    onChange={(e) => updateAffiliationRow(index, { isPrimary: e.target.checked })}
                  />
                  Primary
                </label>

                <button type="button" onClick={() => removeAffiliationRow(index)}>
                  Remove
                </button>
              </div>
            ))}
            <button type="button" onClick={addAffiliationRow}>
              Add Affiliation
            </button>
          </fieldset>

          {submitError && <p style={{ color: "red" }}>{submitError}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : editingId === null ? "Create Doctor" : "Save Doctor"}
          </button>
        </form>
      )}

      <h2>Doctors</h2>

      {isLoading && <p>Loading…</p>}
      {loadError && <p style={{ color: "red" }}>{loadError}</p>}

      {!isLoading && !loadError && doctors.length === 0 && <p>No doctors yet.</p>}

      {!isLoading && !loadError && doctors.length > 0 && (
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
            {doctors.map((doctor) => (
              <tr key={doctor.id}>
                <td style={cellStyle}>{doctor.id}</td>
                <td style={cellStyle}>{doctor.name}</td>
                <td style={cellStyle}>{doctor.slug}</td>
                <td style={cellStyle}>{doctor.status}</td>
                <td style={cellStyle}>
                  <button type="button" onClick={() => openEditForm(doctor)}>
                    Edit
                  </button>{" "}
                  <button type="button" onClick={() => handleToggleStatus(doctor)}>
                    {doctor.status === "published" ? "Set Draft" : "Publish"}
                  </button>{" "}
                  <button type="button" onClick={() => handleDelete(doctor.id)}>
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
