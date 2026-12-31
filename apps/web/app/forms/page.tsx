"use client";

import { useState } from "react";

import { AppSidebar } from "~/components/app-sidebar";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { SiteHeader } from "~/components/site-header";
import { SidebarInset, SidebarProvider } from "~/components/ui/sidebar";
import { Checkbox } from "~/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { Textarea } from "~/components/ui/textarea";
import {
  useCreateField,
  useCreateForm,
  useDeleteField,
  useListFieldsByFormId,
  useListFormsByUserId,
  useUpdateField,
} from "~/hooks/api/forms";

const fieldTypes = ["TEXT", "NUMBER", "EMAIL", "YES_NO", "PASSWORD"] as const;
type FieldType = (typeof fieldTypes)[number];

export default function FormsPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isFormEditorOpen, setIsFormEditorOpen] = useState(false);
  const [selectedForm, setSelectedForm] = useState<{
    id: string;
    title: string;
    description: string | null;
  } | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isFieldDialogOpen, setIsFieldDialogOpen] = useState(false);
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [fieldLabel, setFieldLabel] = useState("");
  const [fieldDescription, setFieldDescription] = useState("");
  const [fieldPlaceholder, setFieldPlaceholder] = useState("");
  const [fieldIsRequired, setFieldIsRequired] = useState(false);
  const [fieldType, setFieldType] = useState<FieldType>("TEXT");
  const { createFormAsync, error, isError, status } = useCreateForm();
  const { forms, error: formsError, isLoading: isFormsLoading } = useListFormsByUserId();
  const { createFieldAsync, error: createFieldError, status: createFieldStatus } = useCreateField();
  const {
    fields,
    error: fieldsError,
    isLoading: areFieldsLoading,
    isFetching: areFieldsFetching,
    refetch: refetchFields,
  } = useListFieldsByFormId({ formId: selectedForm?.id ?? "" }, selectedForm !== null);
  const {
    deleteFieldAsync,
    error: deleteFieldError,
    status: deleteFieldStatus,
  } = useDeleteField(selectedForm?.id);
  const {
    updateFieldAsync,
    error: updateFieldError,
    status: updateFieldStatus,
  } = useUpdateField(selectedForm?.id);

  const resetFieldEditor = () => {
    setIsFieldDialogOpen(false);
    setEditingFieldId(null);
    setFieldLabel("");
    setFieldDescription("");
    setFieldPlaceholder("");
    setFieldIsRequired(false);
    setFieldType("TEXT");
  };

  const handleCreateForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await createFormAsync({
        title: title.trim(),
        description: description.trim() || null,
      });
      setIsCreateDialogOpen(false);
      setTitle("");
      setDescription("");
    } catch {
      // The mutation error is rendered in the create form.
    }
  };

  const handleSaveField = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedForm || (!editingFieldId && (!fields || areFieldsFetching))) return;

    const fieldValues = {
      label: fieldLabel.trim(),
      description: fieldDescription.trim() || null,
      placeholder: fieldPlaceholder.trim() || null,
      isRequired: fieldIsRequired,
      type: fieldType,
    };

    try {
      if (editingFieldId) {
        await updateFieldAsync({ id: editingFieldId, ...fieldValues });
      } else {
        const currentMaxIndex = fields?.reduce(
          (maxIndex, field) => Math.max(maxIndex, Number(field.index)),
          0,
        );

        await createFieldAsync({
          ...fieldValues,
          index: (currentMaxIndex ?? 0) + 1,
          formId: selectedForm.id,
        });
      }
      resetFieldEditor();
    } catch {
      // The mutation error is rendered in the field dialog.
    }
  };

  const handleDeleteField = async (id: string) => {
    try {
      await deleteFieldAsync({ id });
    } catch {
      // The mutation error is rendered above the fields table.
    }
  };

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Forms" />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 px-4 py-4 md:gap-6 md:py-6 lg:px-6">
              {isFormEditorOpen ? (
                <div className="flex min-h-[60vh] flex-col gap-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-2">
                      <h2 className="text-xl font-semibold">{selectedForm?.title}</h2>
                      <p className="text-muted-foreground">
                        {selectedForm?.description || "No description provided."}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsFormEditorOpen(false);
                        setSelectedForm(null);
                      }}
                    >
                      Back to forms
                    </Button>
                  </div>
                  <section aria-label="Form fields" className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold">Form fields</h3>
                        <p className="text-sm text-muted-foreground">
                          Add and manage the fields in this form.
                        </p>
                      </div>
                      <Button
                        type="button"
                        disabled={!fields || areFieldsFetching}
                        onClick={() => {
                          resetFieldEditor();
                          setIsFieldDialogOpen(true);
                        }}
                      >
                        Add field
                      </Button>
                    </div>
                    {deleteFieldError && (
                      <p role="alert" className="text-sm text-destructive">
                        {deleteFieldError.message}
                      </p>
                    )}
                    {areFieldsLoading ? (
                      <p role="status" className="text-muted-foreground">
                        Loading fields...
                      </p>
                    ) : fieldsError ? (
                      <div className="space-y-2">
                        <p role="alert" className="text-sm text-destructive">
                          Unable to load fields: {fieldsError.message}
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            void refetchFields();
                          }}
                        >
                          Retry
                        </Button>
                      </div>
                    ) : fields?.length ? (
                      <div className="overflow-hidden rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Label</TableHead>
                              <TableHead>Type</TableHead>
                              <TableHead>Required</TableHead>
                              <TableHead>Order</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {fields.map((field) => (
                              <TableRow key={field.id}>
                                <TableCell className="font-medium">{field.label}</TableCell>
                                <TableCell>{field.type.replace(/_/g, " ")}</TableCell>
                                <TableCell>{field.isRequired ? "Yes" : "No"}</TableCell>
                                <TableCell>{field.index}</TableCell>
                                <TableCell className="space-x-2 text-right">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setEditingFieldId(field.id);
                                      setFieldLabel(field.label);
                                      setFieldDescription(field.description ?? "");
                                      setFieldPlaceholder(field.placeholder ?? "");
                                      setFieldIsRequired(field.isRequired);
                                      setFieldType(field.type);
                                      setIsFieldDialogOpen(true);
                                    }}
                                  >
                                    Edit
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="destructive"
                                    disabled={deleteFieldStatus === "pending"}
                                    onClick={() => handleDeleteField(field.id)}
                                  >
                                    {deleteFieldStatus === "pending" ? "Deleting..." : "Delete"}
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <p className="text-muted-foreground">
                        No fields yet. Add the first field to this form.
                      </p>
                    )}
                  </section>
                  <Dialog
                    open={isFieldDialogOpen}
                    onOpenChange={(open) => {
                      if (open) {
                        setIsFieldDialogOpen(true);
                      } else {
                        resetFieldEditor();
                      }
                    }}
                  >
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{editingFieldId ? "Edit field" : "Add a field"}</DialogTitle>
                        <DialogDescription>
                          Configure the label and behavior for this form field.
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleSaveField} className="space-y-4">
                        <div className="space-y-2">
                          <label htmlFor="field-label" className="text-sm font-medium">
                            Label
                          </label>
                          <Input
                            id="field-label"
                            value={fieldLabel}
                            onChange={(event) => setFieldLabel(event.target.value)}
                            maxLength={100}
                            required
                            autoFocus
                            placeholder="e.g. Email address"
                          />
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="field-description" className="text-sm font-medium">
                            Description
                          </label>
                          <Textarea
                            id="field-description"
                            value={fieldDescription}
                            onChange={(event) => setFieldDescription(event.target.value)}
                            placeholder="Explain what this field is for"
                          />
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="field-placeholder" className="text-sm font-medium">
                            Placeholder
                          </label>
                          <Input
                            id="field-placeholder"
                            value={fieldPlaceholder}
                            onChange={(event) => setFieldPlaceholder(event.target.value)}
                            placeholder="Placeholder shown in the field"
                          />
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="field-type" className="text-sm font-medium">
                            Field type
                          </label>
                          <Select
                            value={fieldType}
                            onValueChange={(value) => {
                              const nextType = fieldTypes.find((type) => type === value);
                              if (nextType) setFieldType(nextType);
                            }}
                          >
                            <SelectTrigger id="field-type" className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {fieldTypes.map((type) => (
                                <SelectItem key={type} value={type}>
                                  {type.replace(/_/g, " ")}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="field-required"
                            checked={fieldIsRequired}
                            onCheckedChange={(checked) => setFieldIsRequired(checked === true)}
                          />
                          <label htmlFor="field-required" className="text-sm font-medium">
                            Required
                          </label>
                        </div>
                        {(editingFieldId ? updateFieldError : createFieldError) && (
                          <p role="alert" className="text-sm text-destructive">
                            {(editingFieldId ? updateFieldError : createFieldError)?.message}
                          </p>
                        )}
                        <DialogFooter>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={resetFieldEditor}
                            disabled={
                              createFieldStatus === "pending" || updateFieldStatus === "pending"
                            }
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={
                              createFieldStatus === "pending" || updateFieldStatus === "pending"
                            }
                          >
                            {createFieldStatus === "pending" || updateFieldStatus === "pending"
                              ? "Saving..."
                              : editingFieldId
                                ? "Save changes"
                                : "Add field"}
                          </Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-muted-foreground">Create and manage your forms here.</p>
                    <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                      <DialogTrigger asChild>
                        <Button type="button">Create new form</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Create a new form</DialogTitle>
                          <DialogDescription>
                            Enter a title and an optional description for your form.
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreateForm} className="space-y-4">
                          <div className="space-y-2">
                            <label htmlFor="form-title" className="text-sm font-medium">
                              Title
                            </label>
                            <Input
                              id="form-title"
                              value={title}
                              onChange={(event) => setTitle(event.target.value)}
                              maxLength={55}
                              required
                              autoFocus
                              placeholder="e.g. Customer feedback"
                            />
                          </div>
                          <div className="space-y-2">
                            <label htmlFor="form-description" className="text-sm font-medium">
                              Description
                            </label>
                            <Textarea
                              id="form-description"
                              value={description}
                              onChange={(event) => setDescription(event.target.value)}
                              maxLength={300}
                              placeholder="What is this form for?"
                            />
                          </div>
                          {isError && (
                            <p role="alert" className="text-sm text-destructive">
                              {error?.message}
                            </p>
                          )}
                          <DialogFooter>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setIsCreateDialogOpen(false)}
                              disabled={status === "pending"}
                            >
                              Cancel
                            </Button>
                            <Button type="submit" disabled={status === "pending"}>
                              {status === "pending" ? "Creating..." : "Create form"}
                            </Button>
                          </DialogFooter>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <section aria-label="Your forms">
                    {isFormsLoading ? (
                      <p role="status" className="text-muted-foreground">
                        Loading forms...
                      </p>
                    ) : formsError ? (
                      <p role="alert" className="text-sm text-destructive">
                        Unable to load forms: {formsError.message}
                      </p>
                    ) : forms?.length ? (
                      <div className="overflow-hidden rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Title</TableHead>
                              <TableHead>Created</TableHead>
                              <TableHead>Updated</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {forms.map((form) => (
                              <TableRow key={form.id}>
                                <TableCell className="font-medium">{form.title}</TableCell>
                                <TableCell>
                                  {form.createdAt
                                    ? new Date(form.createdAt).toLocaleDateString()
                                    : "—"}
                                </TableCell>
                                <TableCell>
                                  {form.updatedAt
                                    ? new Date(form.updatedAt).toLocaleDateString()
                                    : "—"}
                                </TableCell>
                                <TableCell className="text-right">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    aria-label={`Edit ${form.title}`}
                                    onClick={() => {
                                      setSelectedForm({
                                        id: form.id,
                                        title: form.title,
                                        description: form.description,
                                      });
                                      setIsFormEditorOpen(true);
                                    }}
                                  >
                                    Edit
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <p className="text-muted-foreground">
                        No forms yet. Create your first form to get started.
                      </p>
                    )}
                  </section>
                </>
              )}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
