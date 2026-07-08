import { z } from "zod/v4";
import { CreateRegistrationGuidanceBody, UpdateRegistrationGuidanceBody } from "@workspace/api-zod";

/**
 * Reusable validation schemas for the Registration Guidance entity, kept
 * under a stable `validators/` import path decoupled from the generated
 * codegen location. These are the same schemas generated from the OpenAPI
 * contract (`lib/api-spec/openapi.yaml`) — the contract is the single
 * source of truth, this module just gives the rest of the backend a
 * stable place to import "the" Registration Guidance validators from.
 *
 * The "exactly one of hospitalId/opdScheduleId" cross-field rule is NOT
 * expressed in the generated Zod schema (it comes straight from the
 * OpenAPI object schema, which has no cross-field concept) — it's layered
 * on here with `.refine()`, the same pattern OPD Schedule uses for its own
 * "at least one of departmentId/doctorAffiliationId" rule. Unlike that
 * rule, this one is EXACTLY one, not AT LEAST one — a Registration
 * Guidance row with both set, or neither set, is invalid (see
 * docs/ATLAS-010-REGISTRATION-PATIENT-JOURNEY-DOMAIN-DESIGN.md Section 3).
 */
export const RegistrationGuidanceCreateSchema = CreateRegistrationGuidanceBody.refine(
  (data) => (data.hospitalId != null) !== (data.opdScheduleId != null),
  {
    message: "Exactly one of hospitalId or opdScheduleId is required",
    path: ["hospitalId"],
  },
);

export const RegistrationGuidanceUpdateSchema = UpdateRegistrationGuidanceBody.refine(
  (data) =>
    data.hospitalId === undefined && data.opdScheduleId === undefined
      ? true
      : (data.hospitalId != null) !== (data.opdScheduleId != null),
  {
    message: "Exactly one of hospitalId or opdScheduleId is required",
    path: ["hospitalId"],
  },
);

export type RegistrationGuidanceCreateInput = z.infer<typeof RegistrationGuidanceCreateSchema>;
export type RegistrationGuidanceUpdateInput = z.infer<typeof RegistrationGuidanceUpdateSchema>;
