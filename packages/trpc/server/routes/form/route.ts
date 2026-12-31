import { formFieldService, formService, formSubmissionService } from "../../services";
import { authenticatedProcedure, publicProcedure, router } from "../../trpc";
import { generatePath } from "../../utils/path-generator";
import { z } from "zod";
import {
  createFieldInputModel,
  createFieldOutputModel,
  createFormInputModel,
  createFormOutputModel,
  getPublicFormByIdInputModel,
  getPublicFormByIdOutputModel,
  deleteFieldInputModel,
  deleteFieldOutputModel,
  getFieldsInputModel,
  getFieldsOutputModel,
  listFieldsByFormIdInputModel,
  listFieldsByFormIdOutputModel,
  listFormsByUserIdInputModel,
  listFormsByUserIdOutputModel,
  submitFormInputModel,
  submitFormOutputModel,
  updateFieldInputModel,
  updateFieldOutputModel,
  getFormSubmissionsInputModel,
  getFormSubmissionsOutputModel,
} from "./model";

const TAGS = ["Forms"];
const getPath = generatePath("/form");

export const formRouter = router({
  getFormSubmissions: authenticatedProcedure
    .meta({
      openapi: {
        method: "GET",
        path: getPath("/getFormSubmissions"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(getFormSubmissionsInputModel)
    .output(getFormSubmissionsOutputModel)
    .query(async ({ input }) => {
      const formSubmissions = await formSubmissionService.getFormSubmissions({
        formId: input.formId,
      });
      return [...formSubmissions];
    }),
  submitForm: publicProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/submitForm"),
        tags: TAGS,
        protect: false,
      },
    })
    .input(submitFormInputModel)
    .output(submitFormOutputModel)
    .mutation(async ({ input }) => {
      const { formId, values } = input;
      const { id } = await formSubmissionService.createFormSubmission({ formId, values });

      return { id };
    }),
  getFormById: publicProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/getPublicFormById"),
        tags: TAGS,
        protect: false,
      },
    })
    .input(getPublicFormByIdInputModel)
    .output(getPublicFormByIdOutputModel)
    .query(async ({ input }) => {
      const { formId } = input;
      const form = await formService.getFormById({ formId });

      return {
        id: form.id,
        title: form.title,
        description: form.description,
        fields: [...form.fields],
      };
    }),
  createForm: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/createForm"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(createFormInputModel)
    .output(createFormOutputModel)
    .mutation(async ({ input, ctx }) => {
      const { title, description } = input;
      const { id } = await formService.createFormFunction({
        title,
        description,
        createdBy: ctx.user.id,
      });

      return { id };
    }),
  listFormsByUserId: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/listFormsByUserId"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(listFormsByUserIdInputModel)
    .output(listFormsByUserIdOutputModel)
    .query(async ({ ctx }) => {
      const forms = await formService.listFormsByUserId({ userId: ctx.user.id });

      return [...forms];
    }),
  createField: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/createField"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(createFieldInputModel)
    .output(createFieldOutputModel)
    .mutation(async ({ input }) => {
      const { label, description, placeholder, isRequired, type, index, formId } = input;
      const { id } = await formFieldService.createField({
        label,
        description,
        placeholder,
        isRequired,
        type,
        index,
        formId,
      });

      return { id };
    }),
  getFields: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/getFields"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(getFieldsInputModel)
    .output(getFieldsOutputModel)
    .query(async ({ input }) => {
      const { id } = input;
      const fields = await formFieldService.getFields({ id });

      return {
        id: fields.id,
        label: fields.label,
        labelKey: fields.labelKey,
        description: fields.description,
        placeholder: fields.placeholder,
        isRequired: fields.isRequired,
        type: fields.type,
        index: fields.index,
        formId: fields.formId,
        createdAt: fields.createdAt,
        updatedAt: fields.updatedAt,
      };
    }),
  listFieldsByFormId: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/listFieldsByFormId"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(listFieldsByFormIdInputModel)
    .output(listFieldsByFormIdOutputModel)
    .query(async ({ input }) => {
      const { formId } = input;
      const fields = await formFieldService.listFieldsByFormId({ formId });

      return [...fields];
    }),
  deleteField: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/deleteField"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(deleteFieldInputModel)
    .output(deleteFieldOutputModel)
    .mutation(async ({ input }) => {
      const { id } = input;
      const deletedField = await formFieldService.deleteField({ id });

      return { id: deletedField.id };
    }),
  updateField: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/updateField"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(updateFieldInputModel)
    .output(updateFieldOutputModel)
    .mutation(async ({ input }) => {
      const { id, label, description, placeholder, isRequired, type, index } = input;
      const updatedField = await formFieldService.updateField({
        id,
        label,
        description,
        placeholder,
        isRequired,
        type,
        index,
      });

      return { id: updatedField.id };
    }),
});
