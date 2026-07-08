import { z } from "zod/v4";
import { CreateHospitalSourceBody, UpdateHospitalSourceBody } from "@workspace/api-zod";

/**
 * Reusable validation schemas for the HospitalSource entity (ATLAS-012).
 * These re-export the generated OpenAPI-contract schemas under a stable
 * import path decoupled from the codegen output location.
 */
export const HospitalSourceCreateSchema = CreateHospitalSourceBody;
export const HospitalSourceUpdateSchema = UpdateHospitalSourceBody;

export type HospitalSourceCreateInput = z.infer<typeof HospitalSourceCreateSchema>;
export type HospitalSourceUpdateInput = z.infer<typeof HospitalSourceUpdateSchema>;
