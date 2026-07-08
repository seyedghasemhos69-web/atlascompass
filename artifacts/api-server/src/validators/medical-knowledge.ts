import { z } from "zod/v4";
import {
  CreateMedicalKnowledgeBody,
  UpdateMedicalKnowledgeBody,
  SetDepartmentsForKnowledgeBody,
  SetGuidesForKnowledgeBody,
} from "@workspace/api-zod";

/**
 * Reusable validation schemas for the Medical Knowledge entity, kept under
 * a stable `validators/` import path decoupled from the generated codegen
 * location. These are the same schemas generated from the OpenAPI contract
 * (`lib/api-spec/openapi.yaml`) — the contract is the single source of
 * truth, this module just gives the rest of the backend a stable place to
 * import "the" Medical Knowledge validators from.
 */
export const MedicalKnowledgeCreateSchema = CreateMedicalKnowledgeBody;
export const MedicalKnowledgeUpdateSchema = UpdateMedicalKnowledgeBody;
export const MedicalKnowledgeDepartmentIdsSchema = SetDepartmentsForKnowledgeBody;
export const MedicalKnowledgeGuideIdsSchema = SetGuidesForKnowledgeBody;

export type MedicalKnowledgeCreateInput = z.infer<typeof MedicalKnowledgeCreateSchema>;
export type MedicalKnowledgeUpdateInput = z.infer<typeof MedicalKnowledgeUpdateSchema>;
export type MedicalKnowledgeDepartmentIdsInput = z.infer<
  typeof MedicalKnowledgeDepartmentIdsSchema
>;
export type MedicalKnowledgeGuideIdsInput = z.infer<typeof MedicalKnowledgeGuideIdsSchema>;
