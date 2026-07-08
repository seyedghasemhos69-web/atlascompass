import { Router, type IRouter } from "express";
import {
  ListHospitalSourcesParams,
  ListHospitalSourcesResponse,
  CreateHospitalSourceParams,
  CreateHospitalSourceResponse,
  GetHospitalSourceParams,
  GetHospitalSourceResponse,
  UpdateHospitalSourceParams,
  UpdateHospitalSourceResponse,
} from "@workspace/api-zod";
import { HospitalRepository } from "../../repositories/hospital.repository";
import { HospitalSourcesRepository } from "../../repositories/hospital-sources.repository";
import {
  HospitalSourceCreateSchema,
  HospitalSourceUpdateSchema,
} from "../../validators/hospital-sources";

const router: IRouter = Router();

router.get("/hospitals/:id/sources", async (req, res): Promise<void> => {
  const params = ListHospitalSourcesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const hospital = await HospitalRepository.findById(params.data.id);
  if (!hospital) {
    res.status(404).json({ error: "Hospital not found" });
    return;
  }

  const sources = await HospitalSourcesRepository.listByHospitalId(params.data.id);
  res.json(ListHospitalSourcesResponse.parse(sources));
});

router.post("/hospitals/:id/sources", async (req, res): Promise<void> => {
  const params = CreateHospitalSourceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const hospital = await HospitalRepository.findById(params.data.id);
  if (!hospital) {
    res.status(404).json({ error: "Hospital not found" });
    return;
  }

  const parsed = HospitalSourceCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid hospital source create payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const source = await HospitalSourcesRepository.create({
    hospitalId: params.data.id,
    ...parsed.data,
  });
  res.status(201).json(CreateHospitalSourceResponse.parse(source));
});

router.get("/hospital-sources/:id", async (req, res): Promise<void> => {
  const params = GetHospitalSourceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const source = await HospitalSourcesRepository.getById(params.data.id);
  if (!source) {
    res.status(404).json({ error: "Source not found" });
    return;
  }

  res.json(GetHospitalSourceResponse.parse(source));
});

router.patch("/hospital-sources/:id", async (req, res): Promise<void> => {
  const params = UpdateHospitalSourceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = HospitalSourceUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid hospital source update payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const source = await HospitalSourcesRepository.update(params.data.id, parsed.data);
  if (!source) {
    res.status(404).json({ error: "Source not found" });
    return;
  }

  res.json(UpdateHospitalSourceResponse.parse(source));
});

export default router;
