import { Router, type IRouter } from "express";
import {
  CreateFacilityResponse,
  DeleteFacilityParams,
  GetFacilityBySlugParams,
  GetFacilityBySlugResponse,
  GetFacilityParams,
  GetFacilityResponse,
  ListFacilitiesResponse,
  ListPublishedFacilitiesResponse,
  ListHospitalsForFacilityParams,
  ListHospitalsForFacilityResponse,
  SetHospitalsForFacilityParams,
  SetHospitalsForFacilityResponse,
  UpdateFacilityParams,
  UpdateFacilityResponse,
} from "@workspace/api-zod";
import { FacilityRepository } from "../../repositories/facility.repository";
import {
  FacilityCreateSchema,
  FacilityUpdateSchema,
  FacilityHospitalIdsSchema,
} from "../../validators/facility";
import { generateUniqueSlug } from "../../lib/slugify";

const router: IRouter = Router();

router.get("/facilities", async (_req, res): Promise<void> => {
  const facilities = await FacilityRepository.list();
  res.json(ListFacilitiesResponse.parse(facilities));
});

router.post("/facilities", async (req, res): Promise<void> => {
  const parsed = FacilityCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid facility create payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const slug = await generateUniqueSlug(
    parsed.data.name,
    async (candidate) => {
      const existing = await FacilityRepository.findBySlug(candidate);
      return existing !== undefined;
    },
    "facility",
  );

  const facility = await FacilityRepository.create({ ...parsed.data, slug });
  res.status(201).json(CreateFacilityResponse.parse(facility));
});

router.get("/facilities/published", async (_req, res): Promise<void> => {
  const facilities = await FacilityRepository.listPublished();
  res.json(ListPublishedFacilitiesResponse.parse(facilities));
});

router.get("/facilities/slug/:slug", async (req, res): Promise<void> => {
  const params = GetFacilityBySlugParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const facility = await FacilityRepository.findBySlug(params.data.slug);
  if (!facility) {
    res.status(404).json({ error: "Facility not found" });
    return;
  }

  res.json(GetFacilityBySlugResponse.parse(facility));
});

router.get("/facilities/:id/hospitals", async (req, res): Promise<void> => {
  const params = ListHospitalsForFacilityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const facility = await FacilityRepository.findById(params.data.id);
  if (!facility) {
    res.status(404).json({ error: "Facility not found" });
    return;
  }

  const hospitals = await FacilityRepository.listHospitalsForFacility(params.data.id);
  res.json(ListHospitalsForFacilityResponse.parse(hospitals));
});

router.put("/facilities/:id/hospitals", async (req, res): Promise<void> => {
  const params = SetHospitalsForFacilityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const facility = await FacilityRepository.findById(params.data.id);
  if (!facility) {
    res.status(404).json({ error: "Facility not found" });
    return;
  }

  const parsed = FacilityHospitalIdsSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid facility hospital-association payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const hospitals = await FacilityRepository.setHospitalsForFacility(
    params.data.id,
    parsed.data.hospitalIds,
  );
  res.json(SetHospitalsForFacilityResponse.parse(hospitals));
});

router.get("/facilities/:id", async (req, res): Promise<void> => {
  const params = GetFacilityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const facility = await FacilityRepository.findById(params.data.id);
  if (!facility) {
    res.status(404).json({ error: "Facility not found" });
    return;
  }

  res.json(GetFacilityResponse.parse(facility));
});

router.patch("/facilities/:id", async (req, res): Promise<void> => {
  const params = UpdateFacilityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = FacilityUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid facility update payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const facility = await FacilityRepository.update(params.data.id, parsed.data);
  if (!facility) {
    res.status(404).json({ error: "Facility not found" });
    return;
  }

  res.json(UpdateFacilityResponse.parse(facility));
});

router.delete("/facilities/:id", async (req, res): Promise<void> => {
  const params = DeleteFacilityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const facility = await FacilityRepository.delete(params.data.id);
  if (!facility) {
    res.status(404).json({ error: "Facility not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;

// TODO(Capability-006+): AI, auth/permissions, doctors, and OPD schedules
// are explicitly out of scope for Capability-005 and are not implemented
// anywhere in this router. A future canonical Procedure/Service entity
// (MRI, CT Scan, Dialysis, etc.) should get its own router rather than
// being folded into this one.
