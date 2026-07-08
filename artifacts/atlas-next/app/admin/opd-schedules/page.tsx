"use client";

// Minimal internal OPD Schedule Management admin page (Capability-009 /
// ATLAS-009).
//
// Intentionally simple: no styling polish, no pagination, no search/filter,
// no auth — mirrors /admin/doctors (Capability-008). It exists to exercise
// the OPD Schedule CRUD API and its slot sub-resource end-to-end, not to be
// a production admin console.
//
// An OPD Schedule attaches to a Hospital (required) with an optional
// Department and/or Doctor Affiliation refining it further. Its day/time
// slots are a repeatable list of {dayOfWeek, startTime, endTime} rows,
// edited the same way affiliation rows are edited on /admin/doctors.
//
// Out of scope: appointment booking, patient queue/token numbers, calendar
// recurrence, holiday overrides, doctor leave, weekly rotation,
// notifications.
//
// TODO(Capability-010+): once auth exists, gate this route behind an admin
// check.

import { useEffect, useState, type FormEvent } from "react";
import type {
  OpdSchedule,
  OpdScheduleInput,
  OpdScheduleSlot,
  OpdScheduleSlotInput,
  Hospital,
  Department,
  DoctorAffiliationWithDoctor,
} from "@workspace/api-client-react";
import { AdminSeoFields } from "@/components/admin/admin-seo-fields";
import { AdminStatusSelect } from "@/components/admin/admin-status-select";

const EMPTY_FORM: OpdScheduleInput = {
  hospitalId: 0,
  departmentId: null,
  doctorAffiliationId: null,
  title: "",
  registrationRequired: false,
  onlineRegistrationAvailable: false,
  notes: "",
  status: "draft",
  seoTitle: "",
  seoDescription: "",
};

type SlotRow = {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

const EMPTY_SLOT_ROW: SlotRow = {
  dayOfWeek: 1,
  startTime: "09:00",
  endTime: "13:00",
};

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function toPayload(form: OpdScheduleInput): OpdScheduleInput {
  return {
    ...form,
    departmentId:
      form.departmentId === undefined || form.departmentId === null ? null : form.departmentId,
    doctorAffiliationId:
      form.doctorAffiliationId === undefined || form.doctorAffiliationId === null
        ? null
        : form.doctorAffiliationId,
    notes: form.notes === "" ? null : form.notes,
    seoTitle: form.seoTitle === "" ? null : form.seoTitle,
    seoDescription: form.seoDescription === "" ? null : form.seoDescription,
  };
}

export default function AdminOpdSchedulesPage() {
  const [schedules, setSchedules] = useState<OpdSchedule[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctorAffiliations, setDoctorAffiliations] = useState<DoctorAffiliationWithDoctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<OpdScheduleInput>(EMPTY_FORM);
  const [slotRows, setSlotRows] = useState<SlotRow[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function loadAll() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [schedulesRes, hospitalsRes, departmentsRes, affiliationsRes] = await Promise.all([
        fetch("/api/opd-schedules"),
        fetch("/api/hospitals"),
        fetch("/api/departments"),
        fetch("/api/doctor-affiliations"),
      ]);
      if (!schedulesRes.ok)
        throw new Error(`Failed to load OPD schedules (${schedulesRes.status})`);
      if (!hospitalsRes.ok) throw new Error(`Failed to load hospitals (${hospitalsRes.status})`);
      if (!departmentsRes.ok)
        throw new Error(`Failed to load departments (${departmentsRes.status})`);
      if (!affiliationsRes.ok)
        throw new Error(`Failed to load doctor affiliations (${affiliationsRes.status})`);
      setSchedules((await schedulesRes.json()) as OpdSchedule[]);
      setHospitals((await hospitalsRes.json()) as Hospital[]);
      setDepartments((await departmentsRes.json()) as Department[]);
      setDoctorAffiliations((await affiliationsRes.json()) as DoctorAffiliationWithDoctor[]);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load OPD schedules");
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
    setSlotRows([]);
    setSubmitError(null);
    setIsFormOpen(true);
  }

  async function openEditForm(schedule: OpdSchedule) {
    setEditingId(schedule.id);
    setForm({
      hospitalId: schedule.hospitalId,
      departmentId: schedule.departmentId ?? null,
      doctorAffiliationId: schedule.doctorAffiliationId ?? null,
      title: schedule.title,
      registrationRequired: schedule.registrationRequired,
      onlineRegistrationAvailable: schedule.onlineRegistrationAvailable,
      notes: schedule.notes ?? "",
      status: schedule.status,
      seoTitle: schedule.seoTitle ?? "",
      seoDescription: schedule.seoDescription ?? "",
      verified: schedule.verified,
      lastVerifiedAt: schedule.lastVerifiedAt ?? null,
    });
    setSubmitError(null);
    setIsFormOpen(true);

    try {
      const res = await fetch(`/api/opd-schedules/${schedule.id}/slots`);
      if (res.ok) {
        const slots = (await res.json()) as OpdScheduleSlot[];
        setSlotRows(
          slots.map((slot) => ({
            dayOfWeek: slot.dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime,
          })),
        );
      } else {
        setSlotRows([]);
      }
    } catch {
      setSlotRows([]);
    }
  }

  function addSlotRow() {
    setSlotRows((rows) => [...rows, { ...EMPTY_SLOT_ROW }]);
  }

  function updateSlotRow(index: number, patch: Partial<SlotRow>) {
    setSlotRows((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function removeSlotRow(index: number) {
    setSlotRows((rows) => rows.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      if (!form.hospitalId) {
        throw new Error("Hospital is required.");
      }
      if (!form.departmentId && !form.doctorAffiliationId) {
        throw new Error("Select a department and/or a doctor affiliation.");
      }

      const payload = toPayload(form);
      let scheduleId = editingId;

      if (editingId === null) {
        const res = await fetch("/api/opd-schedules", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to create OPD schedule (${res.status})`);
        }
        const created = (await res.json()) as OpdSchedule;
        scheduleId = created.id;
      } else {
        const res = await fetch(`/api/opd-schedules/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to update OPD schedule (${res.status})`);
        }
      }

      if (scheduleId !== null) {
        const invalidRow = slotRows.find(
          (row) => row.startTime.trim() === "" || row.endTime.trim() === "",
        );
        if (invalidRow) {
          throw new Error("Every slot needs a start time and an end time.");
        }

        const slotsPayload: { slots: OpdScheduleSlotInput[] } = {
          slots: slotRows.map((row) => ({
            dayOfWeek: row.dayOfWeek,
            startTime: row.startTime,
            endTime: row.endTime,
          })),
        };

        const slotsRes = await fetch(`/api/opd-schedules/${scheduleId}/slots`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(slotsPayload),
        });
        if (!slotsRes.ok) {
          const body = await slotsRes.json().catch(() => null);
          throw new Error(body?.error ?? `Failed to save slots (${slotsRes.status})`);
        }
      }

      setIsFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setSlotRows([]);
      await loadAll();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to save OPD schedule");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm("Delete this OPD schedule?");
    if (!confirmed) return;

    const res = await fetch(`/api/opd-schedules/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) {
      window.alert(`Failed to delete OPD schedule (${res.status})`);
      return;
    }
    await loadAll();
  }

  async function handleToggleStatus(schedule: OpdSchedule) {
    const nextStatus = schedule.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/opd-schedules/${schedule.id}`, {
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
      <h1>OPD Schedule Management</h1>
      <p>Internal admin page for Capability-009. No styling polish, functionality only.</p>

      <div style={{ margin: "16px 0" }}>
        <button
          type="button"
          onClick={() => (isFormOpen ? setIsFormOpen(false) : openCreateForm())}
        >
          {isFormOpen ? "Cancel" : "Add OPD Schedule"}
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
          <h2>{editingId === null ? "Create OPD Schedule" : `Edit OPD Schedule #${editingId}`}</h2>

          <label>
            Hospital
            <select
              required
              value={form.hospitalId || ""}
              onChange={(e) =>
                setForm({ ...form, hospitalId: e.target.value === "" ? 0 : Number(e.target.value) })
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

          <label>
            Department (optional)
            <select
              value={form.departmentId ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  departmentId: e.target.value === "" ? null : Number(e.target.value),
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
          </label>

          <label>
            Doctor Affiliation (optional)
            <select
              value={form.doctorAffiliationId ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  doctorAffiliationId: e.target.value === "" ? null : Number(e.target.value),
                })
              }
            >
              <option value="">No doctor</option>
              {doctorAffiliations.map((affiliation) => (
                <option key={affiliation.id} value={affiliation.id}>
                  {affiliation.doctorName} — {affiliation.hospitalName}
                  {affiliation.departmentName ? ` (${affiliation.departmentName})` : ""}
                </option>
              ))}
            </select>
          </label>
          <p style={{ fontSize: 12, color: "#666", margin: 0 }}>
            At least one of Department / Doctor Affiliation must be set.
          </p>

          <label>
            Title
            <input
              required
              placeholder="e.g. General OPD, Cardiology OPD"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>

          <label>
            <input
              type="checkbox"
              checked={form.registrationRequired ?? false}
              onChange={(e) => setForm({ ...form, registrationRequired: e.target.checked })}
            />
            Registration Required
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
            Notes (optional)
            <textarea
              rows={3}
              value={form.notes ?? ""}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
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
            onChange={(v) => setForm({ ...form, status: v as OpdScheduleInput["status"] })}
          />

          <AdminSeoFields
            seoTitle={form.seoTitle ?? ""}
            seoDescription={form.seoDescription ?? ""}
            onSeoTitleChange={(v) => setForm({ ...form, seoTitle: v })}
            onSeoDescriptionChange={(v) => setForm({ ...form, seoDescription: v })}
          />

          <fieldset style={{ border: "1px solid #ccc", padding: 8 }}>
            <legend>Slots</legend>
            {slotRows.length === 0 && <p>No slots yet.</p>}
            {slotRows.map((row, index) => (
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
                  value={row.dayOfWeek}
                  onChange={(e) => updateSlotRow(index, { dayOfWeek: Number(e.target.value) })}
                >
                  {DAY_NAMES.map((name, dayIndex) => (
                    <option key={dayIndex} value={dayIndex}>
                      {name}
                    </option>
                  ))}
                </select>

                <input
                  required
                  type="time"
                  value={row.startTime}
                  onChange={(e) => updateSlotRow(index, { startTime: e.target.value })}
                />
                <span>to</span>
                <input
                  required
                  type="time"
                  value={row.endTime}
                  onChange={(e) => updateSlotRow(index, { endTime: e.target.value })}
                />

                <button type="button" onClick={() => removeSlotRow(index)}>
                  Remove
                </button>
              </div>
            ))}
            <button type="button" onClick={addSlotRow}>
              Add Slot
            </button>
          </fieldset>

          {submitError && <p style={{ color: "red" }}>{submitError}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving…"
              : editingId === null
                ? "Create OPD Schedule"
                : "Save OPD Schedule"}
          </button>
        </form>
      )}

      <h2>OPD Schedules</h2>

      {isLoading && <p>Loading…</p>}
      {loadError && <p style={{ color: "red" }}>{loadError}</p>}

      {!isLoading && !loadError && schedules.length === 0 && <p>No OPD schedules yet.</p>}

      {!isLoading && !loadError && schedules.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cellStyle}>ID</th>
              <th style={cellStyle}>Title</th>
              <th style={cellStyle}>Hospital</th>
              <th style={cellStyle}>Department</th>
              <th style={cellStyle}>Doctor</th>
              <th style={cellStyle}>Slug</th>
              <th style={cellStyle}>Status</th>
              <th style={cellStyle}></th>
            </tr>
          </thead>
          <tbody>
            {schedules.map((schedule) => (
              <tr key={schedule.id}>
                <td style={cellStyle}>{schedule.id}</td>
                <td style={cellStyle}>{schedule.title}</td>
                <td style={cellStyle}>{schedule.hospitalName}</td>
                <td style={cellStyle}>{schedule.departmentName ?? "—"}</td>
                <td style={cellStyle}>{schedule.doctorName ?? "—"}</td>
                <td style={cellStyle}>{schedule.slug}</td>
                <td style={cellStyle}>{schedule.status}</td>
                <td style={cellStyle}>
                  <button type="button" onClick={() => openEditForm(schedule)}>
                    Edit
                  </button>{" "}
                  <button type="button" onClick={() => handleToggleStatus(schedule)}>
                    {schedule.status === "published" ? "Set Draft" : "Publish"}
                  </button>{" "}
                  <button type="button" onClick={() => handleDelete(schedule.id)}>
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
