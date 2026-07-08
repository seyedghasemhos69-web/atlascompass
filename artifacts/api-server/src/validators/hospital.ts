import { z } from "zod/v4";
import { CreateHospitalBody, UpdateHospitalBody } from "@workspace/api-zod";

/**
 * Reusable validation schemas for the Hospital entity, kept under a stable
 * `validators/` import path decoupled from the generated codegen location.
 * These are the same schemas generated from the OpenAPI contract
 * (`lib/api-spec/openapi.yaml`) — the contract is the single source of
 * truth, this module just gives the rest of the backend a stable place to
 * import "the" Hospital validators from.
 */
export const HospitalCreateSchema = CreateHospitalBody;
export const HospitalUpdateSchema = UpdateHospitalBody;

export type HospitalCreateInput = z.infer<typeof HospitalCreateSchema>;
export type HospitalUpdateInput = z.infer<typeof HospitalUpdateSchema>;
