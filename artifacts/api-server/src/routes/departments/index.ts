import { Router, type IRouter } from "express";
import {
  CreateDepartmentResponse,
  DeleteDepartmentParams,
  GetDepartmentBySlugParams,
  GetDepartmentBySlugResponse,
  GetDepartmentParams,
  GetDepartmentResponse,
  ListDepartmentsResponse,
  ListPublishedDepartmentsResponse,
  ListHospitalsForDepartmentParams,
  ListHospitalsForDepartmentResponse,
  SetHospitalsForDepartmentParams,
  SetHospitalsForDepartmentResponse,
  UpdateDepartmentParams,
  UpdateDepartmentResponse,
} from "@workspace/api-zod";
import { DepartmentRepository } from "../../repositories/department.repository";
import {
  DepartmentCreateSchema,
  DepartmentUpdateSchema,
  DepartmentHospitalIdsSchema,
} from "../../validators/department";
import { generateUniqueSlug } from "../../lib/slugify";

const router: IRouter = Router();

router.get("/departments", async (_req, res): Promise<void> => {
  const departments = await DepartmentRepository.list();
  res.json(ListDepartmentsResponse.parse(departments));
});

router.post("/departments", async (req, res): Promise<void> => {
  const parsed = DepartmentCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid department create payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const slug = await generateUniqueSlug(
    parsed.data.name,
    async (candidate) => {
      const existing = await DepartmentRepository.findBySlug(candidate);
      return existing !== undefined;
    },
    "department",
  );

  const department = await DepartmentRepository.create({ ...parsed.data, slug });
  res.status(201).json(CreateDepartmentResponse.parse(department));
});

router.get("/departments/published", async (_req, res): Promise<void> => {
  const departments = await DepartmentRepository.listPublished();
  res.json(ListPublishedDepartmentsResponse.parse(departments));
});

router.get("/departments/slug/:slug", async (req, res): Promise<void> => {
  const params = GetDepartmentBySlugParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const department = await DepartmentRepository.findBySlug(params.data.slug);
  if (!department) {
    res.status(404).json({ error: "Department not found" });
    return;
  }

  res.json(GetDepartmentBySlugResponse.parse(department));
});

router.get("/departments/:id/hospitals", async (req, res): Promise<void> => {
  const params = ListHospitalsForDepartmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const department = await DepartmentRepository.findById(params.data.id);
  if (!department) {
    res.status(404).json({ error: "Department not found" });
    return;
  }

  const hospitals = await DepartmentRepository.listHospitalsForDepartment(params.data.id);
  res.json(ListHospitalsForDepartmentResponse.parse(hospitals));
});

router.put("/departments/:id/hospitals", async (req, res): Promise<void> => {
  const params = SetHospitalsForDepartmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const department = await DepartmentRepository.findById(params.data.id);
  if (!department) {
    res.status(404).json({ error: "Department not found" });
    return;
  }

  const parsed = DepartmentHospitalIdsSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn(
      { errors: parsed.error.message },
      "Invalid department hospital-association payload",
    );
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const hospitals = await DepartmentRepository.setHospitalsForDepartment(
    params.data.id,
    parsed.data.hospitalIds,
  );
  res.json(SetHospitalsForDepartmentResponse.parse(hospitals));
});

router.get("/departments/:id", async (req, res): Promise<void> => {
  const params = GetDepartmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const department = await DepartmentRepository.findById(params.data.id);
  if (!department) {
    res.status(404).json({ error: "Department not found" });
    return;
  }

  res.json(GetDepartmentResponse.parse(department));
});

router.patch("/departments/:id", async (req, res): Promise<void> => {
  const params = UpdateDepartmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = DepartmentUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid department update payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const department = await DepartmentRepository.update(params.data.id, parsed.data);
  if (!department) {
    res.status(404).json({ error: "Department not found" });
    return;
  }

  res.json(UpdateDepartmentResponse.parse(department));
});

router.delete("/departments/:id", async (req, res): Promise<void> => {
  const params = DeleteDepartmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const department = await DepartmentRepository.delete(params.data.id);
  if (!department) {
    res.status(404).json({ error: "Department not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;

// TODO(Capability-005+): AI, auth/permissions, doctors, and OPD schedules
// are explicitly out of scope for Capability-004 and are not implemented
// anywhere in this router.
