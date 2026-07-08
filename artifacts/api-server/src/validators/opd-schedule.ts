import { z } from "zod/v4";
import {
  CreateOpdScheduleBody,
  UpdateOpdScheduleBody,
  SetSlotsForOpdScheduleBody,
} from "@workspace/api-zod";

/**
 * Reusable validation schemas for the OPD Schedule entity and its slots,
 * kept under a stable `validators/` import path decoupled from the
 * generated codegen location. These are the same schemas generated from
 * the OpenAPI contract (`lib/api-spec/openapi.yaml`) — the contract is the
 * single source of truth, this module just gives the rest of the backend a
 * stable place to import "the" OPD Schedule validators from.
 *
 * The "at least one of departmentId/doctorAffiliationId" cross-field rule
 * is NOT expressed in the generated Zod schema (it comes straight from the
 * OpenAPI object schema, which has no cross-field concept) — it's layered
 * on here with `.refine()` so both create and update still return the same
 * inferred type shape callers expect.
 */
export const OpdScheduleCreateSchema = CreateOpdScheduleBody.refine(
  (data) => data.departmentId != null || data.doctorAffiliationId != null,
  {
    message: "At least one of departmentId or doctorAffiliationId is required",
    path: ["departmentId"],
  },
);

export const OpdScheduleUpdateSchema = UpdateOpdScheduleBody.refine(
  (data) =>
    data.departmentId === undefined && data.doctorAffiliationId === undefined
      ? true
      : data.departmentId != null || data.doctorAffiliationId != null,
  {
    message: "At least one of departmentId or doctorAffiliationId is required",
    path: ["departmentId"],
  },
);

export const OpdScheduleSlotsSchema = SetSlotsForOpdScheduleBody;

export type OpdScheduleCreateInput = z.infer<typeof OpdScheduleCreateSchema>;
export type OpdScheduleUpdateInput = z.infer<typeof OpdScheduleUpdateSchema>;
export type OpdScheduleSlotsInput = z.infer<typeof OpdScheduleSlotsSchema>;
