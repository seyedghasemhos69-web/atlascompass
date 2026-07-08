import { Router, type IRouter } from "express";
import {
  CreateDoctorResponse,
  DeleteDoctorParams,
  GetDoctorBySlugParams,
  GetDoctorBySlugResponse,
  GetDoctorParams,
  GetDoctorResponse,
  ListDoctorsResponse,
  ListPublishedDoctorsResponse,
  ListAffiliationsForDoctorParams,
  ListAffiliationsForDoctorResponse,
  ListDoctorAffiliationsResponse,
  SetAffiliationsForDoctorParams,
  SetAffiliationsForDoctorResponse,
  UpdateDoctorParams,
  UpdateDoctorResponse,
  ListDoctorsForHospitalParams,
  ListDoctorsForHospitalResponse,
  ListDoctorsForDepartmentParams,
  ListDoctorsForDepartmentResponse,
  UpdateDoctorAffiliationParams,
  UpdateDoctorAffiliationBody,
  UpdateDoctorAffiliationResponse,
} from "@workspace/api-zod";
import { DoctorRepository } from "../../repositories/doctor.repository";
import {
  DoctorCreateSchema,
  DoctorUpdateSchema,
  DoctorAffiliationsSchema,
} from "../../validators/doctor";
import { generateUniqueSlug } from "../../lib/slugify";

const router: IRouter = Router();

router.get("/hospitals/:id/doctors", async (req, res): Promise<void> => {
  const params = ListDoctorsForHospitalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const doctors = await DoctorRepository.listByHospital(params.data.id, { publishedOnly: true });
  res.json(ListDoctorsForHospitalResponse.parse(doctors));
});

router.get("/departments/:id/doctors", async (req, res): Promise<void> => {
  const params = ListDoctorsForDepartmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const doctors = await DoctorRepository.listByDepartment(params.data.id, { publishedOnly: true });
  res.json(ListDoctorsForDepartmentResponse.parse(doctors));
});

router.get("/doctors", async (_req, res): Promise<void> => {
  const doctors = await DoctorRepository.list();
  res.json(ListDoctorsResponse.parse(doctors));
});

router.post("/doctors", async (req, res): Promise<void> => {
  const parsed = DoctorCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid doctor create payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const slug = await generateUniqueSlug(
    parsed.data.name,
    async (candidate) => {
      const existing = await DoctorRepository.findBySlug(candidate);
      return existing !== undefined;
    },
    "doctor",
  );

  const doctor = await DoctorRepository.create({ ...parsed.data, slug });
  res.status(201).json(CreateDoctorResponse.parse(doctor));
});

router.get("/doctors/published", async (_req, res): Promise<void> => {
  const doctors = await DoctorRepository.listPublished();
  res.json(ListPublishedDoctorsResponse.parse(doctors));
});

router.get("/doctors/slug/:slug", async (req, res): Promise<void> => {
  const params = GetDoctorBySlugParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const doctor = await DoctorRepository.findBySlug(params.data.slug);
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }

  res.json(GetDoctorBySlugResponse.parse(doctor));
});

router.patch("/doctor-affiliations/:id", async (req, res): Promise<void> => {
  const params = UpdateDoctorAffiliationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateDoctorAffiliationBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const updated = await DoctorRepository.updateAffiliation(params.data.id, body.data);
  if (!updated) {
    res.status(404).json({ error: "Doctor affiliation not found" });
    return;
  }

  res.json(UpdateDoctorAffiliationResponse.parse(updated));
});

router.get("/doctor-affiliations", async (_req, res): Promise<void> => {
  const affiliations = await DoctorRepository.listAllAffiliations();
  res.json(ListDoctorAffiliationsResponse.parse(affiliations));
});

router.get("/doctors/:id/affiliations", async (req, res): Promise<void> => {
  const params = ListAffiliationsForDoctorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const doctor = await DoctorRepository.findById(params.data.id);
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }

  const affiliations = await DoctorRepository.listAffiliationsForDoctor(params.data.id);
  res.json(ListAffiliationsForDoctorResponse.parse(affiliations));
});

router.put("/doctors/:id/affiliations", async (req, res): Promise<void> => {
  const params = SetAffiliationsForDoctorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const doctor = await DoctorRepository.findById(params.data.id);
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }

  const parsed = DoctorAffiliationsSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid doctor affiliations payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const affiliations = await DoctorRepository.setAffiliationsForDoctor(
    params.data.id,
    parsed.data.affiliations,
  );
  res.json(SetAffiliationsForDoctorResponse.parse(affiliations));
});

router.get("/doctors/:id", async (req, res): Promise<void> => {
  const params = GetDoctorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const doctor = await DoctorRepository.findById(params.data.id);
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }

  res.json(GetDoctorResponse.parse(doctor));
});

router.patch("/doctors/:id", async (req, res): Promise<void> => {
  const params = UpdateDoctorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = DoctorUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid doctor update payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const doctor = await DoctorRepository.update(params.data.id, parsed.data);
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }

  res.json(UpdateDoctorResponse.parse(doctor));
});

router.delete("/doctors/:id", async (req, res): Promise<void> => {
  const params = DeleteDoctorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const doctor = await DoctorRepository.delete(params.data.id);
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;

// TODO(Capability-009+): OPD schedules, appointment booking,
// ratings/reviews, consultation fees, and contact details (phone/email)
// are explicitly out of scope for Capability-008 and are not implemented
// anywhere in this router.
