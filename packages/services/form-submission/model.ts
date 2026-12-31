import { z } from "zod";

export const createFormSubmissionInput = z.object({
  formId: z.uuid().describe("UUID of the form being submitted"),
  values: z
    .array(
      z.object({
        formFieldId: z.uuid().describe("UUID of the submitted form field"),
        value: z.string().describe("Submitted value for the form field"),
      }),
    )
    .describe("Values submitted for the form fields"),
});

export type CreateFormSubmissionInputType = z.infer<typeof createFormSubmissionInput>;

export const getFormSubmissionsInput = z.object({
  formId: z.uuid().describe("UUID of the form whose submissions to retrieve"),
});

export type GetFormSubmissionsInputType = z.infer<typeof getFormSubmissionsInput>;
