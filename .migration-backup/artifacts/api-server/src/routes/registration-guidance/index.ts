import { Router, type IRouter } from "express";
import {
  CreateRegistrationGuidanceResponse,
  DeleteRegistrationGuidanceParams,
  GetRegistrationGuidanceParams,
  GetRegistrationGuidanceResponse,
  GetRegistrationGuidanceForHospitalParams,
  GetRegistrationGuidanceForHospitalResponse,
  GetRegistrationGuidanceForOpdScheduleParams,
  GetRegistrationGuidanceForOpdScheduleResponse,
  ListRegistrationGuidanceResponse,
  UpdateRegistrationGuidanceParams,
  UpdateRegistrationGuidanceResponse,
} from "@workspace/api-zod";
import { RegistrationGuidanceRepository } from "../../repositories/registration-guidance.repository";
import {
  RegistrationGuidanceCreateSchema,
  RegistrationGuidanceUpdateSchema,
} from "../../validators/registration-guidance";

const router: IRouter = Router();

router.get("/registration-guidance", async (_req, res): Promise<void> => {
  const guidance = await RegistrationGuidanceRepository.list();
  res.json(ListRegistrationGuidanceResponse.parse(guidance));
});

router.post("/registration-guidance", async (req, res): Promise<void> => {
  const parsed = RegistrationGuidanceCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid Registration Guidance create payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const created = await RegistrationGuidanceRepository.create(parsed.data);
  const guidance = await RegistrationGuidanceRepository.findDetailById(created.id);
  res.status(201).json(CreateRegistrationGuidanceResponse.parse(guidance));
});

router.get("/registration-guidance/hospital/:hospitalId", async (req, res): Promise<void> => {
  const params = GetRegistrationGuidanceForHospitalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const guidance = await RegistrationGuidanceRepository.findDetailByHospitalId(
    params.data.hospitalId,
  );
  if (!guidance) {
    res.status(404).json({ error: "No Registration Guidance for this hospital" });
    return;
  }

  res.json(GetRegistrationGuidanceForHospitalResponse.parse(guidance));
});

router.get(
  "/registration-guidance/opd-schedule/:opdScheduleId",
  async (req, res): Promise<void> => {
    const params = GetRegistrationGuidanceForOpdScheduleParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const guidance = await RegistrationGuidanceRepository.findDetailByOpdScheduleId(
      params.data.opdScheduleId,
    );
    if (!guidance) {
      res.status(404).json({ error: "No Registration Guidance override for this OPD schedule" });
      return;
    }

    res.json(GetRegistrationGuidanceForOpdScheduleResponse.parse(guidance));
  },
);

router.get("/registration-guidance/:id", async (req, res): Promise<void> => {
  const params = GetRegistrationGuidanceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const guidance = await RegistrationGuidanceRepository.findDetailById(params.data.id);
  if (!guidance) {
    res.status(404).json({ error: "Registration Guidance not found" });
    return;
  }

  res.json(GetRegistrationGuidanceResponse.parse(guidance));
});

router.patch("/registration-guidance/:id", async (req, res): Promise<void> => {
  const params = UpdateRegistrationGuidanceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const existing = await RegistrationGuidanceRepository.findRawById(params.data.id);
  if (!existing) {
    res.status(404).json({ error: "Registration Guidance not found" });
    return;
  }

  const parsed = RegistrationGuidanceUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid Registration Guidance update payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // The "exactly one of hospitalId/opdScheduleId" rule is validated against
  // the merged result, since PATCH payloads can be partial (e.g. clearing
  // hospitalId while leaving opdScheduleId untouched).
  const merged = {
    hospitalId:
      parsed.data.hospitalId !== undefined ? parsed.data.hospitalId : existing.hospitalId,
    opdScheduleId:
      parsed.data.opdScheduleId !== undefined
        ? parsed.data.opdScheduleId
        : existing.opdScheduleId,
  };
  if ((merged.hospitalId != null) === (merged.opdScheduleId != null)) {
    res.status(400).json({
      error: "Exactly one of hospitalId or opdScheduleId is required",
    });
    return;
  }

  await RegistrationGuidanceRepository.update(params.data.id, parsed.data);
  const guidance = await RegistrationGuidanceRepository.findDetailById(params.data.id);
  res.json(UpdateRegistrationGuidanceResponse.parse(guidance));
});

router.delete("/registration-guidance/:id", async (req, res): Promise<void> => {
  const params = DeleteRegistrationGuidanceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const guidance = await RegistrationGuidanceRepository.delete(params.data.id);
  if (!guidance) {
    res.status(404).json({ error: "Registration Guidance not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;

// TODO(Capability-011+): appointment booking, live token numbers/queue
// position, payment, notifications, insurance verification, and patient
// login/auth are explicitly out of scope for Capability-010 and are not
// implemented anywhere in this router.
