import { Router, type IRouter } from "express";
import {
  CreateHospitalResponse,
  DeleteHospitalParams,
  GetHospitalBySlugParams,
  GetHospitalBySlugResponse,
  GetHospitalParams,
  GetHospitalResponse,
  ListHospitalsResponse,
  ListGuidesForHospitalParams,
  ListGuidesForHospitalResponse,
  ListPublishedGuidesForHospitalParams,
  ListPublishedGuidesForHospitalResponse,
  ListDepartmentsForHospitalParams,
  ListDepartmentsForHospitalResponse,
  ListFacilitiesForHospitalParams,
  ListFacilitiesForHospitalResponse,
  UpdateHospitalParams,
  UpdateHospitalResponse,
} from "@workspace/api-zod";
import { HospitalRepository } from "../../repositories/hospital.repository";
import { GuideRepository } from "../../repositories/guide.repository";
import { DepartmentRepository } from "../../repositories/department.repository";
import { FacilityRepository } from "../../repositories/facility.repository";
import { HospitalCreateSchema, HospitalUpdateSchema } from "../../validators/hospital";
import { generateUniqueSlug } from "../../lib/slugify";

const router: IRouter = Router();

router.get("/hospitals", async (_req, res): Promise<void> => {
  const hospitals = await HospitalRepository.list();
  res.json(ListHospitalsResponse.parse(hospitals));
});

router.post("/hospitals", async (req, res): Promise<void> => {
  const parsed = HospitalCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid hospital create payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const slug = await generateUniqueSlug(parsed.data.name, async (candidate) => {
    const existing = await HospitalRepository.findBySlug(candidate);
    return existing !== undefined;
  });

  const hospital = await HospitalRepository.create({ ...parsed.data, slug });
  res.status(201).json(CreateHospitalResponse.parse(hospital));
});

router.get("/hospitals/slug/:slug", async (req, res): Promise<void> => {
  const params = GetHospitalBySlugParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const hospital = await HospitalRepository.findBySlug(params.data.slug);
  if (!hospital) {
    res.status(404).json({ error: "Hospital not found" });
    return;
  }

  res.json(GetHospitalBySlugResponse.parse(hospital));
});

router.get("/hospitals/:id/guides", async (req, res): Promise<void> => {
  const params = ListGuidesForHospitalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const hospital = await HospitalRepository.findById(params.data.id);
  if (!hospital) {
    res.status(404).json({ error: "Hospital not found" });
    return;
  }

  const guides = await GuideRepository.listByHospital(params.data.id, { publishedOnly: false });
  res.json(ListGuidesForHospitalResponse.parse(guides));
});

router.get("/hospitals/:id/guides/published", async (req, res): Promise<void> => {
  const params = ListPublishedGuidesForHospitalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const hospital = await HospitalRepository.findById(params.data.id);
  if (!hospital) {
    res.status(404).json({ error: "Hospital not found" });
    return;
  }

  const guides = await GuideRepository.listByHospital(params.data.id, { publishedOnly: true });
  res.json(ListPublishedGuidesForHospitalResponse.parse(guides));
});

router.get("/hospitals/:id/departments", async (req, res): Promise<void> => {
  const params = ListDepartmentsForHospitalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const hospital = await HospitalRepository.findById(params.data.id);
  if (!hospital) {
    res.status(404).json({ error: "Hospital not found" });
    return;
  }

  const departments = await DepartmentRepository.listByHospital(params.data.id, {
    publishedOnly: true,
  });
  res.json(ListDepartmentsForHospitalResponse.parse(departments));
});

router.get("/hospitals/:id/facilities", async (req, res): Promise<void> => {
  const params = ListFacilitiesForHospitalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const hospital = await HospitalRepository.findById(params.data.id);
  if (!hospital) {
    res.status(404).json({ error: "Hospital not found" });
    return;
  }

  const facilities = await FacilityRepository.listByHospital(params.data.id, {
    publishedOnly: true,
  });
  res.json(ListFacilitiesForHospitalResponse.parse(facilities));
});

router.get("/hospitals/:id", async (req, res): Promise<void> => {
  const params = GetHospitalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const hospital = await HospitalRepository.findById(params.data.id);
  if (!hospital) {
    res.status(404).json({ error: "Hospital not found" });
    return;
  }

  res.json(GetHospitalResponse.parse(hospital));
});

router.patch("/hospitals/:id", async (req, res): Promise<void> => {
  const params = UpdateHospitalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = HospitalUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid hospital update payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const hospital = await HospitalRepository.update(params.data.id, parsed.data);
  if (!hospital) {
    res.status(404).json({ error: "Hospital not found" });
    return;
  }

  res.json(UpdateHospitalResponse.parse(hospital));
});

router.delete("/hospitals/:id", async (req, res): Promise<void> => {
  const params = DeleteHospitalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const hospital = await HospitalRepository.delete(params.data.id);
  if (!hospital) {
    res.status(404).json({ error: "Hospital not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;

// TODO(Capability-005+): AI, auth/permissions, search, doctors, and OPD
// schedules are explicitly out of scope for Capability-004 and are not
// implemented anywhere in this router.
