import { z } from "zod/v4";
import {
  CreateDoctorBody,
  UpdateDoctorBody,
  SetAffiliationsForDoctorBody,
} from "@workspace/api-zod";

/**
 * Reusable validation schemas for the Doctor entity and its affiliations,
 * kept under a stable `validators/` import path decoupled from the
 * generated codegen location. These are the same schemas generated from
 * the OpenAPI contract (`lib/api-spec/openapi.yaml`) — the contract is the
 * single source of truth, this module just gives the rest of the backend a
 * stable place to import "the" Doctor validators from.
 */
export const DoctorCreateSchema = CreateDoctorBody;
export const DoctorUpdateSchema = UpdateDoctorBody;
export const DoctorAffiliationsSchema = SetAffiliationsForDoctorBody;

export type DoctorCreateInput = z.infer<typeof DoctorCreateSchema>;
export type DoctorUpdateInput = z.infer<typeof DoctorUpdateSchema>;
export type DoctorAffiliationsInput = z.infer<typeof DoctorAffiliationsSchema>;
