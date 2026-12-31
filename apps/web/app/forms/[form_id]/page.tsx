"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { CheckCircle2, LoaderCircle, Send } from "lucide-react";

import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Progress } from "~/components/ui/progress";
import { useGetPublicFormById, useSubmitForm } from "~/hooks/api/forms";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default function PublicFormPage() {
  const params = useParams<{ form_id: string }>();
  const formId = params.form_id;
  const isValidFormId = uuidPattern.test(formId);
  const { form, error, isLoading, refetch } = useGetPublicFormById(
    formId,
    isValidFormId,
  );
  const { control, handleSubmit, register, reset, formState } = useForm<
    Record<string, string>
  >({
    defaultValues: {},
    mode: "onTouched",
    reValidateMode: "onChange",
  });
  const responseValues = useWatch({ control });
  const {
    submitFormAsync,
    error: submissionError,
    status: submissionStatus,
  } = useSubmitForm();
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (!form) return;
    reset(Object.fromEntries(form.fields.map((field) => [field.id, ""])));
    setIsSubmitted(false);
  }, [form, reset]);

  const submitHandler = async (values: Record<string, string>) => {
    if (!form) return;

    try {
      await submitFormAsync({
        formId: form.id,
        values: form.fields.map((field) => ({
          formFieldId: field.id,
          value: values[field.id] ?? "",
        })),
      });
      setIsSubmitted(true);
    } catch {
      // The mutation error is shown in the form.
    }
  };
  const completedFields = form?.fields.filter(
    (field) => Boolean(responseValues?.[field.id]?.trim()),
  ).length ?? 0;

  return (
    <main className="min-h-svh bg-gradient-to-br from-background via-muted/30 to-primary/5 px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-2xl">
        {!isValidFormId ? (
          <Card className="border-border/70 shadow-lg shadow-black/5">
            <CardHeader>
              <CardTitle>Form not found</CardTitle>
              <CardDescription>This form link is invalid.</CardDescription>
            </CardHeader>
          </Card>
        ) : isLoading ? (
          <Card className="border-border/70 shadow-lg shadow-black/5">
            <CardContent
              className="py-10 text-center text-muted-foreground"
              role="status"
            >
              Loading your form...
            </CardContent>
          </Card>
        ) : error ? (
          <Card className="border-border/70 shadow-lg shadow-black/5">
            <CardHeader>
              <CardTitle>Unable to load form</CardTitle>
              <CardDescription role="alert">{error.message}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button type="button" variant="outline" onClick={() => void refetch()}>
                Try again
              </Button>
            </CardContent>
          </Card>
        ) : !form ? (
          <Card className="border-border/70 shadow-lg shadow-black/5">
            <CardHeader>
              <CardTitle>Form not found</CardTitle>
              <CardDescription>
                This form may have been removed or the link is incorrect.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="space-y-4">
            <div className="px-1">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
                <span className="size-2 rounded-full bg-primary" />
                Public form
              </div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {form.title}
              </h1>
              {form.description && (
                <p className="mt-3 max-w-prose leading-relaxed text-muted-foreground">
                  {form.description}
                </p>
              )}
            </div>
            <Card className="overflow-hidden border-border/70 shadow-xl shadow-black/5">
              {!isSubmitted && form.fields.length > 0 && (
                <div className="border-b bg-muted/20 px-5 py-4 sm:px-8">
                  <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {completedFields} of {form.fields.length} answered
                    </span>
                    <span>* Required</span>
                  </div>
                  <Progress
                    value={(completedFields / form.fields.length) * 100}
                    aria-label="Form completion"
                  />
                </div>
              )}
              <CardContent className="p-5 sm:p-8">
                {isSubmitted ? (
                  <div className="flex flex-col items-center gap-3 py-10 text-center">
                    <div className="rounded-full bg-primary/10 p-3 text-primary">
                      <CheckCircle2 className="size-8" aria-hidden="true" />
                    </div>
                    <h2 className="text-xl font-semibold">Response submitted</h2>
                    <p className="max-w-sm text-muted-foreground">
                      Thank you for completing {form.title}. Your response has been recorded.
                    </p>
                  </div>
                ) : form.fields.length ? (
                  <form
                    className="space-y-6"
                    onSubmit={handleSubmit(submitHandler)}
                    noValidate
                  >
                    {form.fields.map((field, index) => {
                      const registration = register(field.id, {
                        validate: (value) => {
                          const normalizedValue = value.trim();
                          if (field.isRequired && !normalizedValue) {
                            return `${field.label} is required`;
                          }
                          if (!normalizedValue) return true;
                          if (
                            field.type === "EMAIL" &&
                            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedValue)
                          ) {
                            return "Enter a valid email address";
                          }
                          if (
                            field.type === "NUMBER" &&
                            !Number.isFinite(Number(normalizedValue))
                          ) {
                            return "Enter a valid number";
                          }
                          return true;
                        },
                      });
                      const fieldError = formState.errors[field.id];

                      return (
                        <div
                          key={field.id}
                          className="space-y-3 rounded-xl border bg-background p-4 transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10 sm:p-5"
                        >
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-muted-foreground">
                              Question {index + 1}
                            </p>
                            {field.type === "YES_NO" ? (
                              <fieldset>
                                <legend className="text-sm font-medium">
                                  {field.label}
                                  {field.isRequired && (
                                    <span className="ml-1 text-destructive" aria-hidden="true">
                                      *
                                    </span>
                                  )}
                                </legend>
                                {field.description && (
                                  <p className="mt-1 text-sm text-muted-foreground">
                                    {field.description}
                                  </p>
                                )}
                                <div className="mt-3 flex gap-6">
                                  {["Yes", "No"].map((choice) => (
                                    <Label
                                      key={choice}
                                      className="cursor-pointer font-normal"
                                    >
                                      <input
                                        {...registration}
                                        type="radio"
                                        value={choice.toLowerCase()}
                                        className="size-4 accent-primary"
                                      />
                                      {choice}
                                    </Label>
                                  ))}
                                </div>
                              </fieldset>
                            ) : (
                              <>
                                <Label
                                  htmlFor={field.id}
                                  className="text-sm font-medium"
                                >
                                  {field.label}
                                  {field.isRequired && (
                                    <span className="ml-1 text-destructive" aria-hidden="true">
                                      *
                                    </span>
                                  )}
                                </Label>
                                {field.description && (
                                  <p className="text-sm text-muted-foreground">
                                    {field.description}
                                  </p>
                                )}
                              </>
                            )}
                          </div>
                          {field.type === "YES_NO" ? null : field.type === "TEXT" ? (
                            <Input
                              {...registration}
                              id={field.id}
                              type="text"
                              placeholder={field.placeholder ?? ""}
                              aria-invalid={Boolean(fieldError)}
                            />
                          ) : (
                            <Input
                              {...registration}
                              id={field.id}
                              type={
                                field.type === "PASSWORD"
                                  ? "password"
                                  : field.type === "NUMBER"
                                    ? "number"
                                    : "email"
                              }
                              placeholder={field.placeholder ?? ""}
                              aria-invalid={Boolean(fieldError)}
                            />
                          )}
                          {fieldError?.message && (
                            <p className="text-sm text-destructive" role="alert">
                              {String(fieldError.message)}
                            </p>
                          )}
                        </div>
                      );
                    })}
                    {submissionError && (
                      <div
                        className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                        role="alert"
                      >
                        Unable to submit response: {submissionError.message}
                      </div>
                    )}
                    <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-muted-foreground">
                        Your response is saved when you submit this form.
                      </p>
                      <Button
                        type="submit"
                        className="w-full sm:min-w-44 sm:w-auto"
                        disabled={
                          formState.isSubmitting ||
                          submissionStatus === "pending" ||
                          !form.fields.length
                        }
                      >
                        {formState.isSubmitting || submissionStatus === "pending"
                          ? (
                              <>
                                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                                Submitting...
                              </>
                            )
                          : (
                              <>
                                <Send className="size-4" aria-hidden="true" />
                                Submit response
                              </>
                            )}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <p className="py-4 text-sm text-muted-foreground">
                    This form doesn&apos;t have any fields yet.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}