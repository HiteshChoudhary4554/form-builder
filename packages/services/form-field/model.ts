import { fieldTypeEnum } from "@repo/database/models/form-field";
import { z } from "zod";

export const fieldType = z.enum(fieldTypeEnum.enumValues);
const fieldIndex = z.number().finite();

export const createFieldInput = z.object({
  label: z.string().trim().min(1).max(100).describe("Display label of the form field"),
  description: z.string().nullable().optional().describe("Optional description of the form field"),
  placeholder: z.string().nullable().optional().describe("Optional placeholder text"),
  isRequired: z.boolean().optional().describe("Whether the form field is required"),
  type: fieldType.describe("Input type of the form field"),
  index: fieldIndex.describe("Fractional index used to order form fields"),
  formId: z.uuid().describe("UUID of the form this field belongs to"),
});

export type CreateFieldInputType = z.infer<typeof createFieldInput>;

export const listFieldsByFormIdInput = z.object({
  formId: z.uuid().describe("UUID of the form whose fields to list"),
});

export type ListFieldsByFormIdInputType = z.infer<typeof listFieldsByFormIdInput>;

export const getFieldsInput = z.object({
  id: z.uuid().describe("UUID of the form field to get"),
});

export type GetFieldsInputType = z.infer<typeof getFieldsInput>;

export const deleteFieldInput = z.object({
  id: z.uuid().describe("UUID of the form field to delete"),
});

export type DeleteFieldInputType = z.infer<typeof deleteFieldInput>;

export const updateFieldInput = z
  .object({
    id: z.uuid().describe("UUID of the form field to update"),
    label: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .optional()
      .describe("Updated display label of the form field"),
    description: z.string().nullable().optional().describe("Updated description of the form field"),
    placeholder: z.string().nullable().optional().describe("Updated placeholder text"),
    isRequired: z.boolean().optional().describe("Whether the form field is required"),
    type: fieldType.optional().describe("Updated input type of the form field"),
    index: fieldIndex.optional().describe("Updated fractional order index"),
  })
  .refine(
    (payload) =>
      Object.entries(payload).some(([key, value]) => key !== "id" && value !== undefined),
    { message: "At least one field must be provided for update" },
  );

export type UpdateFieldInputType = z.infer<typeof updateFieldInput>;
