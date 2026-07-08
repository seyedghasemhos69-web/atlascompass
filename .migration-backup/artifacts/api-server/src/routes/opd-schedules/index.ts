import { Router, type IRouter } from "express";
import {
  CreateOpdScheduleResponse,
  DeleteOpdScheduleParams,
  GetOpdScheduleBySlugParams,
  GetOpdScheduleBySlugResponse,
  GetOpdScheduleParams,
  GetOpdScheduleResponse,
  ListOpdSchedulesResponse,
  ListPublishedOpdSchedulesResponse,
  ListSlotsForOpdScheduleParams,
  ListSlotsForOpdScheduleResponse,
  SetSlotsForOpdScheduleParams,
  SetSlotsForOpdScheduleResponse,
  UpdateOpdScheduleParams,
  UpdateOpdScheduleResponse,
  ListOpdSchedulesForHospitalParams,
  ListOpdSchedulesForHospitalResponse,
  ListOpdSchedulesForDepartmentParams,
  ListOpdSchedulesForDepartmentResponse,
  ListOpdSchedulesForDoctorAffiliationParams,
  ListOpdSchedulesForDoctorAffiliationResponse,
} from "@workspace/api-zod";
import { OpdScheduleRepository } from "../../repositories/opd-schedule.repository";
import {
  OpdScheduleCreateSchema,
  OpdScheduleUpdateSchema,
  OpdScheduleSlotsSchema,
} from "../../validators/opd-schedule";
import { generateUniqueSlug } from "../../lib/slugify";

const router: IRouter = Router();

router.get("/hospitals/:id/opd-schedules", async (req, res): Promise<void> => {
  const params = ListOpdSchedulesForHospitalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const schedules = await OpdScheduleRepository.listByHospital(params.data.id, {
    publishedOnly: true,
  });
  res.json(ListOpdSchedulesForHospitalResponse.parse(schedules));
});

router.get("/departments/:id/opd-schedules", async (req, res): Promise<void> => {
  const params = ListOpdSchedulesForDepartmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const schedules = await OpdScheduleRepository.listByDepartment(params.data.id, {
    publishedOnly: true,
  });
  res.json(ListOpdSchedulesForDepartmentResponse.parse(schedules));
});

router.get("/doctor-affiliations/:id/opd-schedules", async (req, res): Promise<void> => {
  const params = ListOpdSchedulesForDoctorAffiliationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const schedules = await OpdScheduleRepository.listByDoctorAffiliation(params.data.id, {
    publishedOnly: true,
  });
  res.json(ListOpdSchedulesForDoctorAffiliationResponse.parse(schedules));
});

router.get("/opd-schedules", async (_req, res): Promise<void> => {
  const schedules = await OpdScheduleRepository.list();
  res.json(ListOpdSchedulesResponse.parse(schedules));
});

router.post("/opd-schedules", async (req, res): Promise<void> => {
  const parsed = OpdScheduleCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid OPD schedule create payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const slug = await generateUniqueSlug(
    parsed.data.title,
    async (candidate) => {
      const existing = await OpdScheduleRepository.findBySlug(candidate);
      return existing !== undefined;
    },
    "opd-schedule",
  );

  const created = await OpdScheduleRepository.create({ ...parsed.data, slug });
  const schedule = await OpdScheduleRepository.findDetailById(created.id);
  res.status(201).json(CreateOpdScheduleResponse.parse(schedule));
});

router.get("/opd-schedules/published", async (_req, res): Promise<void> => {
  const schedules = await OpdScheduleRepository.listPublished();
  res.json(ListPublishedOpdSchedulesResponse.parse(schedules));
});

router.get("/opd-schedules/slug/:slug", async (req, res): Promise<void> => {
  const params = GetOpdScheduleBySlugParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const schedule = await OpdScheduleRepository.findDetailBySlug(params.data.slug);
  if (!schedule) {
    res.status(404).json({ error: "OPD schedule not found" });
    return;
  }

  res.json(GetOpdScheduleBySlugResponse.parse(schedule));
});

router.get("/opd-schedules/:id/slots", async (req, res): Promise<void> => {
  const params = ListSlotsForOpdScheduleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const schedule = await OpdScheduleRepository.findRawById(params.data.id);
  if (!schedule) {
    res.status(404).json({ error: "OPD schedule not found" });
    return;
  }

  const slots = await OpdScheduleRepository.listSlots(params.data.id);
  res.json(ListSlotsForOpdScheduleResponse.parse(slots));
});

router.put("/opd-schedules/:id/slots", async (req, res): Promise<void> => {
  const params = SetSlotsForOpdScheduleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const schedule = await OpdScheduleRepository.findRawById(params.data.id);
  if (!schedule) {
    res.status(404).json({ error: "OPD schedule not found" });
    return;
  }

  const parsed = OpdScheduleSlotsSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid OPD schedule slots payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const slots = await OpdScheduleRepository.setSlots(params.data.id, parsed.data.slots);
  res.json(SetSlotsForOpdScheduleResponse.parse(slots));
});

router.get("/opd-schedules/:id", async (req, res): Promise<void> => {
  const params = GetOpdScheduleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const schedule = await OpdScheduleRepository.findDetailById(params.data.id);
  if (!schedule) {
    res.status(404).json({ error: "OPD schedule not found" });
    return;
  }

  res.json(GetOpdScheduleResponse.parse(schedule));
});

router.patch("/opd-schedules/:id", async (req, res): Promise<void> => {
  const params = UpdateOpdScheduleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const existing = await OpdScheduleRepository.findRawById(params.data.id);
  if (!existing) {
    res.status(404).json({ error: "OPD schedule not found" });
    return;
  }

  const parsed = OpdScheduleUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid OPD schedule update payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // The "at least one of department/doctorAffiliation" rule is validated
  // against the merged result, since PATCH payloads can be partial (e.g.
  // clearing departmentId while leaving doctorAffiliationId untouched).
  const merged = {
    departmentId:
      parsed.data.departmentId !== undefined ? parsed.data.departmentId : existing.departmentId,
    doctorAffiliationId:
      parsed.data.doctorAffiliationId !== undefined
        ? parsed.data.doctorAffiliationId
        : existing.doctorAffiliationId,
  };
  if (merged.departmentId == null && merged.doctorAffiliationId == null) {
    res.status(400).json({
      error: "At least one of departmentId or doctorAffiliationId is required",
    });
    return;
  }

  await OpdScheduleRepository.update(params.data.id, parsed.data);
  const schedule = await OpdScheduleRepository.findDetailById(params.data.id);
  res.json(UpdateOpdScheduleResponse.parse(schedule));
});

router.delete("/opd-schedules/:id", async (req, res): Promise<void> => {
  const params = DeleteOpdScheduleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const schedule = await OpdScheduleRepository.delete(params.data.id);
  if (!schedule) {
    res.status(404).json({ error: "OPD schedule not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;

// TODO(Capability-010+): appointment booking, patient queue/token numbers,
// calendar recurrence, holiday overrides, doctor leave, weekly rotation,
// and notifications are explicitly out of scope for Capability-009 and are
// not implemented anywhere in this router.
