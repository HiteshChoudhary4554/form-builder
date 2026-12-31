import { asc, db, eq } from "@repo/database";
import { formFieldsTable } from "@repo/database/models/form-field";
import {
  createFieldInput,
  deleteFieldInput,
  getFieldsInput,
  listFieldsByFormIdInput,
  updateFieldInput,
  type CreateFieldInputType,
  type DeleteFieldInputType,
  type GetFieldsInputType,
  type ListFieldsByFormIdInputType,
  type UpdateFieldInputType,
} from "./model";

class FormFieldService {
  private createLabelKey(label: string) {
    const labelKey = label
      .normalize("NFKD")
      .toLowerCase()
      .replace(/\p{M}/gu, "")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 100)
      .replace(/-$/g, "");

    if (!labelKey) throw new Error("Field label must contain letters or numbers");
    return labelKey;
  }

  public async createField(payload: CreateFieldInputType) {
    const { label, description, placeholder, isRequired, type, index, formId } =
      await createFieldInput.parseAsync(payload);

    const [field] = await db
      .insert(formFieldsTable)
      .values({
        label,
        labelKey: this.createLabelKey(label),
        description,
        placeholder,
        isRequired,
        type,
        index: String(index),
        formId,
      })
      .returning({ id: formFieldsTable.id });

    if (!field || !field.id) throw new Error("Something went wrong while creating form field");

    return { id: field.id };
  }

  public async listFieldsByFormId(payload: ListFieldsByFormIdInputType) {
    const { formId } = await listFieldsByFormIdInput.parseAsync(payload);
    return db
      .select()
      .from(formFieldsTable)
      .where(eq(formFieldsTable.formId, formId))
      .orderBy(asc(formFieldsTable.index));
  }

  public async getFields(payload: GetFieldsInputType) {
    const { id } = await getFieldsInput.parseAsync(payload);
    const [field] = await db.select().from(formFieldsTable).where(eq(formFieldsTable.id, id));

    if (!field) throw new Error("Form field not found");

    return field;
  }

  public async deleteField(payload: DeleteFieldInputType) {
    const { id } = await deleteFieldInput.parseAsync(payload);
    const [field] = await db
      .delete(formFieldsTable)
      .where(eq(formFieldsTable.id, id))
      .returning({ id: formFieldsTable.id });

    if (!field || !field.id) throw new Error("Form field not found");

    return { id: field.id };
  }

  public async updateField(payload: UpdateFieldInputType) {
    const { id, index, ...updates } = await updateFieldInput.parseAsync(payload);
    const [field] = await db
      .update(formFieldsTable)
      .set({
        ...updates,
        ...(index === undefined ? {} : { index: String(index) }),
      })
      .where(eq(formFieldsTable.id, id))
      .returning({ id: formFieldsTable.id });

    if (!field || !field.id) throw new Error("Form field not found");

    return { id: field.id };
  }
}

export default FormFieldService;
