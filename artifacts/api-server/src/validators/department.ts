import { z } from "zod/v4";
import {
  CreateDepartmentBody,
  UpdateDepartmentBody,
  SetHospitalsForDepartmentBody,
} from "@workspace/api-zod";

/**
 * Reusable validation schemas for the Department entity, kept under a
 * stable `validators/` import path decoupled from the generated codegen
 * location. These are the same schemas generated from the OpenAPI contract
 * (`lib/api-spec/openapi.yaml`) — the contract is the single source of
 * truth, this module just gives the rest of the backend a stable place to
 * import "the" Department validators from.
 */
export const DepartmentCreateSchema = CreateDepartmentBody;
export const DepartmentUpdateSchema = UpdateDepartmentBody;
export const DepartmentHospitalIdsSchema = SetHospitalsForDepartmentBody;

export type DepartmentCreateInput = z.infer<typeof DepartmentCreateSchema>;
export type DepartmentUpdateInput = z.infer<typeof DepartmentUpdateSchema>;
export type DepartmentHospitalIdsInput = z.infer<typeof DepartmentHospitalIdsSchema>;
