import { db, eq } from "@repo/database";
import { formFieldsTable } from "@repo/database/models/form-field";
import { formSubmissionTabel } from "@repo/database/models/form-submission";
import { formsTable } from "@repo/database/models/form";
import {
  createFormSubmissionInput,
  type CreateFormSubmissionInputType,
  GetFormSubmissionsInputType,
  getFormSubmissionsInput,
} from "./model";

class FormSubmissionService {
  public async getFormSubmissions(payload: GetFormSubmissionsInputType) {
    const { formId } = await getFormSubmissionsInput.parseAsync(payload);

    const submissions = await db
      .select()
      .from(formSubmissionTabel)
      .where(eq(formSubmissionTabel.formId, formId));

    return [...submissions];
  }

  public async createFormSubmission(payload: CreateFormSubmissionInputType) {
    const { formId, values } = await createFormSubmissionInput.parseAsync(payload);
    const [form] = await db
      .select({ id: formsTable.id })
      .from(formsTable)
      .where(eq(formsTable.id, formId));

    if (!form) throw new Error("Form not found");

    const fields = await db
      .select({
        id: formFieldsTable.id,
        isRequired: formFieldsTable.isRequired,
        type: formFieldsTable.type,
      })
      .from(formFieldsTable)
      .where(eq(formFieldsTable.formId, formId));
    const fieldsById = new Map(fields.map((field) => [field.id, field]));
    const submittedFieldIds = new Set<string>();

    for (const submittedValue of values) {
      if (!fieldsById.has(submittedValue.formFieldId)) {
        throw new Error("A submitted field does not belong to this form");
      }

      if (submittedFieldIds.has(submittedValue.formFieldId)) {
        throw new Error("A form field can only be submitted once");
      }

      submittedFieldIds.add(submittedValue.formFieldId);
    }

    for (const field of fields) {
      const submittedValue = values.find((value) => value.formFieldId === field.id);
      const value = submittedValue?.value.trim() ?? "";

      if (field.isRequired && !value) {
        throw new Error("A required form field is missing a value");
      }

      if (!value) continue;

      if (field.type === "EMAIL" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        throw new Error("A submitted email address is invalid");
      }

      if (field.type === "NUMBER" && !Number.isFinite(Number(value))) {
        throw new Error("A submitted number is invalid");
      }

      if (field.type === "YES_NO" && value !== "yes" && value !== "no") {
        throw new Error("A yes/no field must contain yes or no");
      }
    }

    const [submission] = await db
      .insert(formSubmissionTabel)
      .values({ formId, values })
      .returning({ id: formSubmissionTabel.id });

    if (!submission?.id) throw new Error("Something went wrong while submitting the form");

    return { id: submission.id };
  }
}

export default FormSubmissionService;
