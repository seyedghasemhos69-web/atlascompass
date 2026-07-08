import { Router, type IRouter } from "express";
import {
  CreateMedicalKnowledgeResponse,
  DeleteMedicalKnowledgeParams,
  GetMedicalKnowledgeBySlugParams,
  GetMedicalKnowledgeBySlugResponse,
  GetMedicalKnowledgeByIdParams,
  GetMedicalKnowledgeByIdResponse,
  ListMedicalKnowledgeResponse,
  ListPublishedMedicalKnowledgeResponse,
  ListDepartmentsForKnowledgeParams,
  ListDepartmentsForKnowledgeResponse,
  SetDepartmentsForKnowledgeParams,
  SetDepartmentsForKnowledgeResponse,
  ListGuidesForKnowledgeParams,
  ListGuidesForKnowledgeResponse,
  SetGuidesForKnowledgeParams,
  SetGuidesForKnowledgeResponse,
  UpdateMedicalKnowledgeParams,
  UpdateMedicalKnowledgeResponse,
} from "@workspace/api-zod";
import { MedicalKnowledgeRepository } from "../../repositories/medical-knowledge.repository";
import {
  MedicalKnowledgeCreateSchema,
  MedicalKnowledgeUpdateSchema,
  MedicalKnowledgeDepartmentIdsSchema,
  MedicalKnowledgeGuideIdsSchema,
} from "../../validators/medical-knowledge";
import { generateUniqueSlug } from "../../lib/slugify";

const router: IRouter = Router();

router.get("/medical-knowledge", async (_req, res): Promise<void> => {
  const entries = await MedicalKnowledgeRepository.list();
  res.json(ListMedicalKnowledgeResponse.parse(entries));
});

router.post("/medical-knowledge", async (req, res): Promise<void> => {
  const parsed = MedicalKnowledgeCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid medical knowledge create payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const slug = await generateUniqueSlug(
    parsed.data.name,
    async (candidate) => {
      const existing = await MedicalKnowledgeRepository.findBySlug(candidate);
      return existing !== undefined;
    },
    "medical-knowledge",
  );

  const entry = await MedicalKnowledgeRepository.create({ ...parsed.data, slug });
  res.status(201).json(CreateMedicalKnowledgeResponse.parse(entry));
});

router.get("/medical-knowledge/published", async (_req, res): Promise<void> => {
  const entries = await MedicalKnowledgeRepository.listPublished();
  res.json(ListPublishedMedicalKnowledgeResponse.parse(entries));
});

router.get("/medical-knowledge/slug/:slug", async (req, res): Promise<void> => {
  const params = GetMedicalKnowledgeBySlugParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const entry = await MedicalKnowledgeRepository.findBySlug(params.data.slug);
  if (!entry) {
    res.status(404).json({ error: "Medical knowledge entry not found" });
    return;
  }

  res.json(GetMedicalKnowledgeBySlugResponse.parse(entry));
});

router.get("/medical-knowledge/:id/departments", async (req, res): Promise<void> => {
  const params = ListDepartmentsForKnowledgeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const entry = await MedicalKnowledgeRepository.findById(params.data.id);
  if (!entry) {
    res.status(404).json({ error: "Medical knowledge entry not found" });
    return;
  }

  const departments = await MedicalKnowledgeRepository.listDepartmentsForKnowledge(params.data.id);
  res.json(ListDepartmentsForKnowledgeResponse.parse(departments));
});

router.put("/medical-knowledge/:id/departments", async (req, res): Promise<void> => {
  const params = SetDepartmentsForKnowledgeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const entry = await MedicalKnowledgeRepository.findById(params.data.id);
  if (!entry) {
    res.status(404).json({ error: "Medical knowledge entry not found" });
    return;
  }

  const parsed = MedicalKnowledgeDepartmentIdsSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn(
      { errors: parsed.error.message },
      "Invalid medical knowledge department-association payload",
    );
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const departments = await MedicalKnowledgeRepository.setDepartmentsForKnowledge(
    params.data.id,
    parsed.data.departmentIds,
  );
  res.json(SetDepartmentsForKnowledgeResponse.parse(departments));
});

router.get("/medical-knowledge/:id/guides", async (req, res): Promise<void> => {
  const params = ListGuidesForKnowledgeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const entry = await MedicalKnowledgeRepository.findById(params.data.id);
  if (!entry) {
    res.status(404).json({ error: "Medical knowledge entry not found" });
    return;
  }

  const guides = await MedicalKnowledgeRepository.listGuidesForKnowledge(params.data.id);
  res.json(ListGuidesForKnowledgeResponse.parse(guides));
});

router.put("/medical-knowledge/:id/guides", async (req, res): Promise<void> => {
  const params = SetGuidesForKnowledgeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const entry = await MedicalKnowledgeRepository.findById(params.data.id);
  if (!entry) {
    res.status(404).json({ error: "Medical knowledge entry not found" });
    return;
  }

  const parsed = MedicalKnowledgeGuideIdsSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn(
      { errors: parsed.error.message },
      "Invalid medical knowledge guide-association payload",
    );
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const guides = await MedicalKnowledgeRepository.setGuidesForKnowledge(
    params.data.id,
    parsed.data.guideIds,
  );
  res.json(SetGuidesForKnowledgeResponse.parse(guides));
});

router.get("/medical-knowledge/:id", async (req, res): Promise<void> => {
  const params = GetMedicalKnowledgeByIdParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const entry = await MedicalKnowledgeRepository.findById(params.data.id);
  if (!entry) {
    res.status(404).json({ error: "Medical knowledge entry not found" });
    return;
  }

  res.json(GetMedicalKnowledgeByIdResponse.parse(entry));
});

router.patch("/medical-knowledge/:id", async (req, res): Promise<void> => {
  const params = UpdateMedicalKnowledgeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = MedicalKnowledgeUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid medical knowledge update payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const entry = await MedicalKnowledgeRepository.update(params.data.id, parsed.data);
  if (!entry) {
    res.status(404).json({ error: "Medical knowledge entry not found" });
    return;
  }

  res.json(UpdateMedicalKnowledgeResponse.parse(entry));
});

router.delete("/medical-knowledge/:id", async (req, res): Promise<void> => {
  const params = DeleteMedicalKnowledgeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const entry = await MedicalKnowledgeRepository.delete(params.data.id);
  if (!entry) {
    res.status(404).json({ error: "Medical knowledge entry not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;

// TODO(Capability-007+): AI, auth/permissions, homepage integration, and
// hospital-profile integration are explicitly out of scope for
// Capability-006 (Medical Knowledge only integrates with Search) and are
// not implemented anywhere in this router.
