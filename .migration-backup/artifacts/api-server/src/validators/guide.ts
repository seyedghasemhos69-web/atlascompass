import { z } from "zod/v4";
import { CreateGuideBody, UpdateGuideBody, SetHospitalsForGuideBody } from "@workspace/api-zod";

/**
 * Reusable validation schemas for the Guide entity, kept under a stable
 * `validators/` import path decoupled from the generated codegen location.
 * These are the same schemas generated from the OpenAPI contract
 * (`lib/api-spec/openapi.yaml`) — the contract is the single source of
 * truth, this module just gives the rest of the backend a stable place to
 * import "the" Guide validators from.
 */
export const GuideCreateSchema = CreateGuideBody;
export const GuideUpdateSchema = UpdateGuideBody;
export const GuideHospitalIdsSchema = SetHospitalsForGuideBody;

export type GuideCreateInput = z.infer<typeof GuideCreateSchema>;
export type GuideUpdateInput = z.infer<typeof GuideUpdateSchema>;
export type GuideHospitalIdsInput = z.infer<typeof GuideHospitalIdsSchema>;
