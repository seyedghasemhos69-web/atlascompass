"use client";

// Minimal internal Registration Guidance Management admin page
// (Capability-010 / ATLAS-010).
//
// Intentionally simple: no styling polish, no pagination, no search/filter,
// no auth — mirrors /admin/opd-schedules (Capability-009). It exists to
// exercise the Registration Guidance CRUD API end-to-end, not to be a
// production admin console.
//
// A Registration Guidance row attaches to exactly one owner: either a
// Hospital (the general/default case) or a specific OPD Schedule (an
// override). See
// docs/ATLAS-010-REGISTRATION-PATIENT-JOURNEY-DOMAIN-DESIGN.md.
//
// Out of scope: live token numbers/queue position, appointment booking,
// payment, notifications, insurance verification, patient login/auth.
//
// TODO(Capability-011+): once auth exists, gate this route behind an admin
// check.

import { useEffect, useState, type FormEvent } from "react";
import type {
  RegistrationGuidance,
  RegistrationGuidanceInput,
  Hospital,
  OpdSchedule,
} from "@workspace/api-client-react";
import { AdminStatusSelect } from "@/components/admin/admin-status-select";

type OwnerType = "hospital" | "opd-schedule";

const EMPTY_FORM: RegistrationGuidanceInput = {
  hospitalId: null,
  opdScheduleId: null,
  registrationTiming: "",
  counterLocation: "",
  walkInAllowed: true,
  onlineRegistrationAvailable: false,
  onlinePortalUrl: "",
  documentsRequired: "",
  firstVisitInstructions: "",
  followUpVisitInstructions: "",
  patientTips: "",
  status: "draft",
};

function toPayload(form: RegistrationGuidanceInput): RegistrationGuidanceInput {
  return {
    ...form,
    counterLocation: form.counterLocation === "" ? null : form.counterLocation,
    onlinePortalUrl: form.onlinePortalUrl === "" ? null : form.onlinePortalUrl,
    documentsRequired: form.documentsRequired === "" ? null : form.documentsRequired,
    firstVisitInstructions:
      form.firstVisitInstructions === "" ? null : form.firstVisitInstructions,
    followUpVisitInstructions:
      form.followUpVisitInstructions === "" ? null : form.followUpVisitInstructions,
    patientTips: form.patientTips === "" ? null : form.patientTips,
  };
}

export default function AdminRegistrationGuidancePage() {
  const [guidanceRows, setGuidanceRows] = useState<RegistrationGuidance[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [opdSchedules, setOpdSchedules] = useState<OpdSchedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [ownerType, setOwnerType] = useState<OwnerType>("hospital");
  const [form, setForm] = useState<RegistrationGuidanceInput>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function loadAll() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [guidanceRes, hospitalsRes, opdSchedulesRes] = await Promise.all([
        fetch("/api/registration-guidance"),
        fetch("/api/hospitals"),
        fetch("/api/opd-schedules"),
      ]);
      if (!guidanceRes.ok)
        throw new Error(`Failed to load Registration Guidance (${guidanceRes.status})`);
      if (!hospitalsRes.ok) throw new Error(`Failed to load hospitals (${hospitalsRes.status})`);
      if (!opdSchedulesRes.ok)
        throw new Error(`Failed to load OPD schedules (${opdSchedulesRes.status})`);
      setGuidanceRows((await guidanceRes.json()) as RegistrationGuidance[]);
      setHospitals((await hospitalsRes.json()) as Hospital[]);
      setOpdSchedules((await opdSchedulesRes.json()) as OpdSchedule[]);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load Registration Guidance");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  function openCreateForm() {
    setEditingId(null);
    setOwnerType("hospital");
    setForm(EMPTY_FORM);
    setSubmitError(null);
    setIsFormOpen(true);
  }

  function openEditForm(guidance: RegistrationGuidance) {
    setEditingId(guidance.id);
    setOwnerType(guidance.hospitalId != null ? "hospital" : "opd-schedule");
    setForm({
      hospitalId: guidance.hospitalId ?? null,
      opdScheduleId: guidance.opdScheduleId ?? null,
      registrationTiming: guidance.registrationTiming,
      counterLocation: guidance.counterLocation ?? "",
      walkInAllowed: guidance.walkInAllowed,
      onlineRegistrationAvailable: guidance.onlineRegistrationAvailable,
      onlinePortalUrl: guidance.onlinePortalUrl ?? "",
      documentsRequired: guidance.documentsRequired ?? "",
      firstVisitInstructions: guidance.firstVisitInstructions ?? "",
      followUpVisitInstructions: guidance.followUpVisitInstructions ?? "",
      patientTips: guidance.patientTips ?? "",
      status: guidance.status,
      verified: guidance.verified,
      lastVerifiedAt: guidance.lastVerifiedAt ?? null,
    });
    setSubmitError(null);
    setIsFormOpen(true);
  }

  function handleOwnerTypeChange(next: OwnerType) {
    setOwnerType(next);
    setForm((f) => ({
      ...f,
      hospitalId: next === "hospital" ? f.hospitalId : null,
      opdScheduleId: next === "opd-schedule" ? f.opdScheduleId : null,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      if (ownerType === "hospital" && !form.hospitalId) {
        throw new Error("Hospital is required.");
      }
      if (ownerType === "opd-schedule" && !form.opdScheduleId) {
        throw new Error("OPD schedule is required.");
      }
      if (!form.registrationTiming.trim()) {
        throw new Error("Registration timing is required.");
      }

      const payload = toPayload(form);

      if (editingId === null) {
        const res = await fetch("/api/registration-guidance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to create Registration Guidance (${res.status})`);
        }
      } else {
        const res = await fetch(`/api/registration-guidance/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to update Registration Guidance (${res.status})`);
        }
      }

      setIsFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadAll();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to save Registration Guidance");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm("Delete this Registration Guidance row?");
    if (!confirmed) return;

    const res = await fetch(`/api/registration-guidance/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) {
      window.alert(`Failed to delete Registration Guidance (${res.status})`);
      return;
    }
    await loadAll();
  }

  async function handleToggleStatus(guidance: RegistrationGuidance) {
    const nextStatus = guidance.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/registration-guidance/${guidance.id}`, {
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
    <main style={{ padding: 24, maxWidth: 960, margin: "0 auto" }}>
      <h1>Registration Guidance Management</h1>
      <p>Internal admin page for Capability-010. No styling polish, functionality only.</p>

      <div style={{ margin: "16px 0" }}>
        <button
          type="button"
          onClick={() => (isFormOpen ? setIsFormOpen(false) : openCreateForm())}
        >
          {isFormOpen ? "Cancel" : "Add Registration Guidance"}
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            maxWidth: 560,
            marginBottom: 24,
          }}
        >
          <h2>
            {editingId === null
              ? "Create Registration Guidance"
              : `Edit Registration Guidance #${editingId}`}
          </h2>

          <label>
            Owner
            <select
              value={ownerType}
              onChange={(e) => handleOwnerTypeChange(e.target.value as OwnerType)}
            >
              <option value="hospital">Hospital (general default)</option>
              <option value="opd-schedule">OPD Schedule (override)</option>
            </select>
          </label>
          <p style={{ fontSize: 12, color: "#666", margin: 0 }}>
            Exactly one owner must be set — Hospital (general/default) or OPD Schedule
            (override).
          </p>

          {ownerType === "hospital" ? (
            <label>
              Hospital
              <select
                required
                value={form.hospitalId ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    hospitalId: e.target.value === "" ? null : Number(e.target.value),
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
            </label>
          ) : (
            <label>
              OPD Schedule
              <select
                required
                value={form.opdScheduleId ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    opdScheduleId: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
              >
                <option value="">Select OPD schedule…</option>
                {opdSchedules.map((schedule) => (
                  <option key={schedule.id} value={schedule.id}>
                    {schedule.title} — {schedule.hospitalName}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label>
            Registration Timing
            <input
              required
              placeholder="e.g. Mon–Sat, 8:00 AM – 1:00 PM"
              value={form.registrationTiming}
              onChange={(e) => setForm({ ...form, registrationTiming: e.target.value })}
            />
          </label>

          <label>
            Counter Location (optional)
            <input
              placeholder="e.g. Main Building, Ground Floor, Counter 3"
              value={form.counterLocation ?? ""}
              onChange={(e) => setForm({ ...form, counterLocation: e.target.value })}
            />
          </label>

          <label>
            <input
              type="checkbox"
              checked={form.walkInAllowed ?? true}
              onChange={(e) => setForm({ ...form, walkInAllowed: e.target.checked })}
            />
            Walk-in Allowed
          </label>

          <label>
            <input
              type="checkbox"
              checked={form.onlineRegistrationAvailable ?? false}
              onChange={(e) => setForm({ ...form, onlineRegistrationAvailable: e.target.checked })}
            />
            Online Registration Available
          </label>

          <label>
            Online Portal URL (optional)
            <input
              placeholder="https://…"
              value={form.onlinePortalUrl ?? ""}
              onChange={(e) => setForm({ ...form, onlinePortalUrl: e.target.value })}
            />
          </label>

          <label>
            Documents Required (optional)
            <textarea
              rows={2}
              placeholder="e.g. Previous prescription, ID proof"
              value={form.documentsRequired ?? ""}
              onChange={(e) => setForm({ ...form, documentsRequired: e.target.value })}
            />
          </label>

          <label>
            First-Visit Instructions (optional)
            <textarea
              rows={2}
              value={form.firstVisitInstructions ?? ""}
              onChange={(e) => setForm({ ...form, firstVisitInstructions: e.target.value })}
            />
          </label>

          <label>
            Follow-up Visit Instructions (optional)
            <textarea
              rows={2}
              value={form.followUpVisitInstructions ?? ""}
              onChange={(e) => setForm({ ...form, followUpVisitInstructions: e.target.value })}
            />
          </label>

          <label>
            Patient Tips (optional)
            <textarea
              rows={2}
              value={form.patientTips ?? ""}
              onChange={(e) => setForm({ ...form, patientTips: e.target.value })}
            />
          </label>

          <label>
            <input
              type="checkbox"
              checked={form.verified ?? false}
              onChange={(e) => setForm({ ...form, verified: e.target.checked })}
            />
            Verified
          </label>

          <AdminStatusSelect
            value={form.status ?? "draft"}
            onChange={(v) => setForm({ ...form, status: v as RegistrationGuidanceInput["status"] })}
          />

          {submitError && <p style={{ color: "red" }}>{submitError}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving…"
              : editingId === null
                ? "Create Registration Guidance"
                : "Save Registration Guidance"}
          </button>
        </form>
      )}

      <h2>Registration Guidance</h2>

      {isLoading && <p>Loading…</p>}
      {loadError && <p style={{ color: "red" }}>{loadError}</p>}

      {!isLoading && !loadError && guidanceRows.length === 0 && (
        <p>No Registration Guidance rows yet.</p>
      )}

      {!isLoading && !loadError && guidanceRows.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cellStyle}>ID</th>
              <th style={cellStyle}>Owner</th>
              <th style={cellStyle}>Timing</th>
              <th style={cellStyle}>Status</th>
              <th style={cellStyle}></th>
            </tr>
          </thead>
          <tbody>
            {guidanceRows.map((guidance) => (
              <tr key={guidance.id}>
                <td style={cellStyle}>{guidance.id}</td>
                <td style={cellStyle}>
                  {guidance.hospitalName
                    ? `Hospital: ${guidance.hospitalName}`
                    : `OPD Schedule: ${guidance.opdScheduleTitle}`}
                </td>
                <td style={cellStyle}>{guidance.registrationTiming}</td>
                <td style={cellStyle}>{guidance.status}</td>
                <td style={cellStyle}>
                  <button type="button" onClick={() => openEditForm(guidance)}>
                    Edit
                  </button>{" "}
                  <button type="button" onClick={() => handleToggleStatus(guidance)}>
                    {guidance.status === "published" ? "Set Draft" : "Publish"}
                  </button>{" "}
                  <button type="button" onClick={() => handleDelete(guidance.id)}>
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
