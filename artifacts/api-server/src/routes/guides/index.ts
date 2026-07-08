import { Router, type IRouter } from "express";
import {
  CreateGuideResponse,
  DeleteGuideParams,
  GetGuideBySlugParams,
  GetGuideBySlugResponse,
  GetGuideParams,
  GetGuideResponse,
  ListGuidesResponse,
  ListPublishedGuidesResponse,
  ListHospitalsForGuideParams,
  ListHospitalsForGuideResponse,
  SetHospitalsForGuideParams,
  SetHospitalsForGuideResponse,
  UpdateGuideParams,
  UpdateGuideResponse,
} from "@workspace/api-zod";
import { GuideRepository } from "../../repositories/guide.repository";
import {
  GuideCreateSchema,
  GuideUpdateSchema,
  GuideHospitalIdsSchema,
} from "../../validators/guide";
import { generateUniqueSlug } from "../../lib/slugify";

const router: IRouter = Router();

router.get("/guides", async (_req, res): Promise<void> => {
  const guides = await GuideRepository.list();
  res.json(ListGuidesResponse.parse(guides));
});

router.post("/guides", async (req, res): Promise<void> => {
  const parsed = GuideCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid guide create payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const slug = await generateUniqueSlug(
    parsed.data.title,
    async (candidate) => {
      const existing = await GuideRepository.findBySlug(candidate);
      return existing !== undefined;
    },
    "guide",
  );

  const guide = await GuideRepository.create({ ...parsed.data, slug });
  res.status(201).json(CreateGuideResponse.parse(guide));
});

router.get("/guides/published", async (_req, res): Promise<void> => {
  const guides = await GuideRepository.listPublished();
  res.json(ListPublishedGuidesResponse.parse(guides));
});

router.get("/guides/slug/:slug", async (req, res): Promise<void> => {
  const params = GetGuideBySlugParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const guide = await GuideRepository.findBySlug(params.data.slug);
  if (!guide) {
    res.status(404).json({ error: "Guide not found" });
    return;
  }

  res.json(GetGuideBySlugResponse.parse(guide));
});

router.get("/guides/:id/hospitals", async (req, res): Promise<void> => {
  const params = ListHospitalsForGuideParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const guide = await GuideRepository.findById(params.data.id);
  if (!guide) {
    res.status(404).json({ error: "Guide not found" });
    return;
  }

  const hospitals = await GuideRepository.listHospitalsForGuide(params.data.id);
  res.json(ListHospitalsForGuideResponse.parse(hospitals));
});

router.put("/guides/:id/hospitals", async (req, res): Promise<void> => {
  const params = SetHospitalsForGuideParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const guide = await GuideRepository.findById(params.data.id);
  if (!guide) {
    res.status(404).json({ error: "Guide not found" });
    return;
  }

  const parsed = GuideHospitalIdsSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid guide hospital-association payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const hospitals = await GuideRepository.setHospitalsForGuide(
    params.data.id,
    parsed.data.hospitalIds,
  );
  res.json(SetHospitalsForGuideResponse.parse(hospitals));
});

router.get("/guides/:id", async (req, res): Promise<void> => {
  const params = GetGuideParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const guide = await GuideRepository.findById(params.data.id);
  if (!guide) {
    res.status(404).json({ error: "Guide not found" });
    return;
  }

  res.json(GetGuideResponse.parse(guide));
});

router.patch("/guides/:id", async (req, res): Promise<void> => {
  const params = UpdateGuideParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = GuideUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid guide update payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const guide = await GuideRepository.update(params.data.id, parsed.data);
  if (!guide) {
    res.status(404).json({ error: "Guide not found" });
    return;
  }

  res.json(UpdateGuideResponse.parse(guide));
});

router.delete("/guides/:id", async (req, res): Promise<void> => {
  const params = DeleteGuideParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const guide = await GuideRepository.delete(params.data.id);
  if (!guide) {
    res.status(404).json({ error: "Guide not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;

// TODO(Capability-004+): AI, auth/permissions, comments, ratings, rich text
// editing, and media uploads are explicitly out of scope for Capability-003
// and are not implemented anywhere in this router.
