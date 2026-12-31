import { z } from "zod";
import { fieldTypes as fieldType } from "../../services/index";

export const createFormInputModel = z.object({
  title: z.string().min(1).max(55).describe("Title of the form"),
  description: z
    .string()
    .max(300)
    .nullable()
    .optional()
    .describe("Optional description of the form"),
});

export const createFormOutputModel = z.object({
  id: z.string().uuid().describe("UUID of the created form"),
});

export const listFormsByUserIdInputModel = z.undefined().describe("No input is required");

export const listFormsByUserIdOutputModel = z.array(
  z.object({
    id: z.string().uuid().describe("UUID of the form"),
    title: z.string().describe("Title of the form"),
    description: z.string().nullable().describe("Description of the form"),
    createdAt: z.date().nullable().describe("Date the form was created"),
    updatedAt: z.date().nullable().describe("Date the form was last updated"),
  }),
);

export const getPublicFormByIdInputModel = z.object({
  formId: z.string().uuid().describe("UUID of the form to retrieve"),
});

export const getPublicFormByIdOutputModel = z.object({
  id: z.string().uuid().describe("UUID of the form"),
  title: z.string().describe("Title of the form"),
  description: z.string().nullable().describe("Description of the form"),
  fields: z.array(
    z.object({
      id: z.string().uuid().describe("UUID of the form field"),
      label: z.string().describe("Display label of the form field"),
      labelKey: z.string().describe("Stable slug generated from the field label"),
      description: z.string().nullable().describe("Description of the form field"),
      placeholder: z.string().nullable().describe("Placeholder text for the form field"),
      isRequired: z.boolean().describe("Whether the form field is required"),
      type: fieldType.describe("Input type of the form field"),
      index: z.string().describe("Fractional index used to order form fields"),
    }),
  ),
});

export const submitFormInputModel = z.object({
  formId: z.string().uuid().describe("UUID of the form being submitted"),
  values: z
    .array(
      z.object({
        formFieldId: z.string().uuid().describe("UUID of the submitted form field"),
        value: z.string().describe("Submitted value for the form field"),
      }),
    )
    .describe("Values submitted for the form fields"),
});

export const submitFormOutputModel = z.object({
  id: z.string().uuid().describe("UUID of the created form submission"),
});

export const createFieldInputModel = z.object({
  label: z.string().trim().min(1).max(100).describe("Display label of the form field"),
  description: z.string().nullable().optional().describe("Optional description of the form field"),
  placeholder: z.string().nullable().optional().describe("Optional placeholder text"),
  isRequired: z.boolean().optional().default(false).describe("Whether the form field is required"),
  type: fieldType.describe("Input type of the form field"),
  index: z.number().finite().describe("Fractional index used to order form fields"),
  formId: z.string().uuid().describe("UUID of the form this field belongs to"),
});

export const createFieldOutputModel = z.object({
  id: z.string().uuid().describe("UUID of the created form field"),
});

export const getFieldsInputModel = z.object({
  id: z.string().uuid().describe("UUID of the form field to get"),
});

export const getFieldsOutputModel = z.object({
  id: z.string().uuid().describe("UUID of the form field"),
  label: z.string().describe("Display label of the form field"),
  labelKey: z.string().describe("Stable slug generated from the field label"),
  description: z.string().nullable().describe("Description of the form field"),
  placeholder: z.string().nullable().describe("Placeholder text for the form field"),
  isRequired: z.boolean().describe("Whether the form field is required"),
  type: fieldType.describe("Input type of the form field"),
  index: z.string().describe("Fractional index used to order form fields"),
  formId: z.string().uuid().nullable().describe("UUID of the form this field belongs to"),
  createdAt: z.date().nullable().describe("Date the form field was created"),
  updatedAt: z.date().nullable().describe("Date the form field was last updated"),
});

export const listFieldsByFormIdInputModel = z.object({
  formId: z.string().uuid().describe("UUID of the form whose fields to list"),
});

export const listFieldsByFormIdOutputModel = z.array(getFieldsOutputModel);

export const deleteFieldInputModel = z.object({
  id: z.string().uuid().describe("UUID of the form field to delete"),
});

export const deleteFieldOutputModel = z.object({
  id: z.string().uuid().describe("UUID of the deleted form field"),
});

export const updateFieldInputModel = z.object({
  id: z.string().uuid().describe("UUID of the form field to update"),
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
  index: z.number().finite().optional().describe("Updated fractional order index"),
});

export const updateFieldOutputModel = z.object({
  id: z.string().uuid().describe("UUID of the updated form field"),
});

export const getFormSubmissionsInputModel = z.object({
  formId: z.string().uuid().describe("UUID of the form whose submissions to retrieve"),
});

export const getFormSubmissionsOutputModel = z.array(
  z.object({
    id: z.string().uuid().describe("UUID of the form submission"),
    formId: z.string().uuid().nullable().describe("UUID of the submitted form"),
    values: z
      .array(
        z.object({
          formFieldId: z.string().uuid().describe("UUID of the submitted form field"),
          value: z.string().describe("Submitted value"),
        }),
      )
      .nullable()
      .describe("Values submitted for the form"),
    createdAt: z.date().nullable().describe("Date the submission was created"),
    updatedAt: z.date().nullable().describe("Date the submission was last updated"),
  }),
);
