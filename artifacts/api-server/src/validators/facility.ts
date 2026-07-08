import { z } from "zod/v4";
import {
  CreateFacilityBody,
  UpdateFacilityBody,
  SetHospitalsForFacilityBody,
} from "@workspace/api-zod";

/**
 * Reusable validation schemas for the Facility entity, kept under a stable
 * `validators/` import path decoupled from the generated codegen location.
 * These are the same schemas generated from the OpenAPI contract
 * (`lib/api-spec/openapi.yaml`) — the contract is the single source of
 * truth, this module just gives the rest of the backend a stable place to
 * import "the" Facility validators from.
 */
export const FacilityCreateSchema = CreateFacilityBody;
export const FacilityUpdateSchema = UpdateFacilityBody;
export const FacilityHospitalIdsSchema = SetHospitalsForFacilityBody;

export type FacilityCreateInput = z.infer<typeof FacilityCreateSchema>;
export type FacilityUpdateInput = z.infer<typeof FacilityUpdateSchema>;
export type FacilityHospitalIdsInput = z.infer<typeof FacilityHospitalIdsSchema>;
