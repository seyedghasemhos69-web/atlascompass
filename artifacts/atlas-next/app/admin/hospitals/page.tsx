"use client";

// Minimal internal Hospital Management admin page (Capability-001, Phase 6).
//
// Intentionally simple: no styling polish, no pagination, no search/filter,
// no auth. It exists to exercise the Hospital CRUD API end-to-end, not to be
// a production admin console.
//
// TODO(Capability-002+): once auth exists, gate this route behind an admin
// check. Once departments/doctors/OPD schedules exist, link out to their
// own management pages from here rather than growing this file.

import { useEffect, useState, type FormEvent } from "react";
import type { Hospital, HospitalInput } from "@workspace/api-client-react";

const EMPTY_FORM: HospitalInput = {
  name: "",
  hospitalType: "",
  city: "",
  state: "",
  country: "",
  address: "",
  phone: "",
  website: "",
  emergencyAvailable: false,
  verified: false,
};

export default function AdminHospitalsPage() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<HospitalInput>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function loadHospitals() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/hospitals");
      if (!res.ok) {
        throw new Error(`Failed to load hospitals (${res.status})`);
      }
      const data: Hospital[] = await res.json();
      setHospitals(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load hospitals");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadHospitals();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    const payload: HospitalInput = {
      ...form,
      phone: form.phone === "" ? null : form.phone,
      website: form.website === "" ? null : form.website,
    };

    try {
      const res = await fetch("/api/hospitals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? `Failed to create hospital (${res.status})`);
      }

      setForm(EMPTY_FORM);
      setIsFormOpen(false);
      await loadHospitals();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to create hospital");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm("Delete this hospital?");
    if (!confirmed) return;

    const res = await fetch(`/api/hospitals/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) {
      window.alert(`Failed to delete hospital (${res.status})`);
      return;
    }
    await loadHospitals();
  }

  return (
    <main style={{ padding: 24, maxWidth: 800, margin: "0 auto" }}>
      <h1>Hospital Management</h1>
      <p>Internal admin page for Capability-001. No styling polish, functionality only.</p>

      <div style={{ margin: "16px 0" }}>
        <button type="button" onClick={() => setIsFormOpen((open) => !open)}>
          {isFormOpen ? "Cancel" : "Add Hospital"}
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            maxWidth: 400,
            marginBottom: 24,
          }}
        >
          <h2>Create Hospital</h2>

          <label>
            Name
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>

          <label>
            Hospital Type
            <input
              required
              placeholder="e.g. Government, Private, Multi-specialty"
              value={form.hospitalType}
              onChange={(e) => setForm({ ...form, hospitalType: e.target.value })}
            />
          </label>

          <label>
            City
            <input
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </label>

          <label>
            State
            <input
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
          </label>

          <label>
            Country
            <input
              required
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
          </label>

          <label>
            Address
            <input
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </label>

          <label>
            Phone (optional)
            <input
              value={form.phone ?? ""}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </label>

          <label>
            Website (optional)
            <input
              value={form.website ?? ""}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />
          </label>

          <label>
            <input
              type="checkbox"
              checked={form.emergencyAvailable ?? false}
              onChange={(e) => setForm({ ...form, emergencyAvailable: e.target.checked })}
            />
            Emergency Available
          </label>

          <label>
            <input
              type="checkbox"
              checked={form.verified ?? false}
              onChange={(e) => setForm({ ...form, verified: e.target.checked })}
            />
            Verified
          </label>

          {submitError && <p style={{ color: "red" }}>{submitError}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating…" : "Create Hospital"}
          </button>
        </form>
      )}

      <h2>Hospitals</h2>

      {isLoading && <p>Loading…</p>}
      {loadError && <p style={{ color: "red" }}>{loadError}</p>}

      {!isLoading && !loadError && hospitals.length === 0 && <p>No hospitals yet.</p>}

      {!isLoading && !loadError && hospitals.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cellStyle}>ID</th>
              <th style={cellStyle}>Name</th>
              <th style={cellStyle}>Slug</th>
              <th style={cellStyle}>Type</th>
              <th style={cellStyle}>City</th>
              <th style={cellStyle}>State</th>
              <th style={cellStyle}>Country</th>
              <th style={cellStyle}>Emergency</th>
              <th style={cellStyle}>Verified</th>
              <th style={cellStyle}></th>
            </tr>
          </thead>
          <tbody>
            {hospitals.map((hospital) => (
              <tr key={hospital.id}>
                <td style={cellStyle}>{hospital.id}</td>
                <td style={cellStyle}>{hospital.name}</td>
                <td style={cellStyle}>{hospital.slug}</td>
                <td style={cellStyle}>{hospital.hospitalType}</td>
                <td style={cellStyle}>{hospital.city}</td>
                <td style={cellStyle}>{hospital.state}</td>
                <td style={cellStyle}>{hospital.country}</td>
                <td style={cellStyle}>{hospital.emergencyAvailable ? "Yes" : "No"}</td>
                <td style={cellStyle}>{hospital.verified ? "Yes" : "No"}</td>
                <td style={cellStyle}>
                  <button type="button" onClick={() => handleDelete(hospital.id)}>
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
