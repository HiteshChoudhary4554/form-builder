import { z } from "zod";

export const createFormInput = z.object({
  title: z.string().min(1).max(55).describe("Title of the form"),
  description: z
    .string()
    .max(300)
    .nullable()
    .optional()
    .describe("Optional description of the form"),
  createdBy: z.uuid().describe("UUID of the user who created the form"),
});

export type CreateFormInputType = z.infer<typeof createFormInput>;

export const listFormsByUserIdInput = z.object({
  userId: z.string().uuid().describe("UUID of the user whose forms to list"),
});

export type ListFormsByUserIdInputType = z.infer<typeof listFormsByUserIdInput>;

export const getFormByIdInput = z.object({
  formId: z.uuid().describe("UUID of the form to retrieve"),
});

export type GetFormByIdInputType = z.infer<typeof getFormByIdInput>;
