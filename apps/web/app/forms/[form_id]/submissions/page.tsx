"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { AppSidebar } from "~/components/app-sidebar";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { SiteHeader } from "~/components/site-header";
import { SidebarInset, SidebarProvider } from "~/components/ui/sidebar";
import {
  useGetFormSubmissions,
  useListFieldsByFormId,
} from "~/hooks/api/forms";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const parseSubmissionDate = (value: Date | string | null) => {
  if (!value) return null;

  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
};

export default function FormSubmissionsPage() {
  const params = useParams<{ form_id: string }>();
  const formId = params.form_id;
  const isValidFormId = uuidPattern.test(formId);
  const {
    fields,
    error: fieldsError,
    isLoading: areFieldsLoading,
    refetch: refetchFields,
  } = useListFieldsByFormId({ formId }, isValidFormId);
  const canLoadSubmissions = isValidFormId && fields !== undefined && !fieldsError;
  const {
    submissions,
    error: submissionsError,
    isLoading: areSubmissionsLoading,
    refetch: refetchSubmissions,
  } = useGetFormSubmissions(formId, canLoadSubmissions);

  const sortedSubmissions = [...(submissions ?? [])].sort(
    (first, second) =>
      (parseSubmissionDate(second.createdAt)?.getTime() ?? 0) -
      (parseSubmissionDate(first.createdAt)?.getTime() ?? 0),
  );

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
        <SiteHeader title="Form submissions" />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <main className="flex flex-col gap-6 px-4 py-4 md:py-6 lg:px-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">Responses</h2>
                  <p className="text-sm text-muted-foreground">
                    Review each submission by the form field labels.
                  </p>
                </div>
                <Button variant="outline" asChild>
                  <Link href="/forms">
                    <ArrowLeft aria-hidden="true" />
                    Back to forms
                  </Link>
                </Button>
              </div>

              {!isValidFormId ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Invalid form link</CardTitle>
                    <CardDescription>
                      The form ID in this URL is not valid.
                    </CardDescription>
                  </CardHeader>
                </Card>
              ) : areFieldsLoading ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground" role="status">
                    Loading form fields...
                  </CardContent>
                </Card>
              ) : fieldsError ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Unable to load form fields</CardTitle>
                    <CardDescription role="alert">{fieldsError.message}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" onClick={() => void refetchFields()}>
                      Try again
                    </Button>
                  </CardContent>
                </Card>
              ) : areSubmissionsLoading ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground" role="status">
                    Loading submissions...
                  </CardContent>
                </Card>
              ) : submissionsError ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Unable to load submissions</CardTitle>
                    <CardDescription role="alert">
                      {submissionsError.message}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" onClick={() => void refetchSubmissions()}>
                      Try again
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle>All submissions</CardTitle>
                    <CardDescription>
                      {sortedSubmissions.length}{" "}
                      {sortedSubmissions.length === 1 ? "response" : "responses"} across{" "}
                      {fields?.length ?? 0}{" "}
                      {(fields?.length ?? 0) === 1 ? "field" : "fields"}.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {fields?.length === 0 && (
                      <p className="mb-4 text-sm text-muted-foreground">
                        This form has no fields. Only submission dates can be shown.
                      </p>
                    )}
                    <div className="overflow-hidden rounded-md border">
                      <Table aria-label="Form submissions">
                        <TableHeader>
                          <TableRow>
                            <TableHead className="min-w-40">Submitted</TableHead>
                            {fields?.map((field) => (
                              <TableHead className="min-w-40" key={field.id}>
                                {field.label}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {sortedSubmissions.length ? (
                            sortedSubmissions.map((submission) => {
                              const valuesByFieldId = new Map(
                                (submission.values ?? []).map(({ formFieldId, value }) => [
                                  formFieldId,
                                  value,
                                ]),
                              );

                              return (
                                <TableRow key={submission.id}>
                                  <TableCell className="font-medium">
                                    {parseSubmissionDate(submission.createdAt)?.toLocaleString() ??
                                      "—"}
                                  </TableCell>
                                  {fields?.map((field) => {
                                    const value = valuesByFieldId.get(field.id);
                                    const displayValue =
                                      value === "yes"
                                        ? "Yes"
                                        : value === "no"
                                          ? "No"
                                          : value?.trim() || "—";

                                    return (
                                      <TableCell
                                        className="max-w-xs whitespace-normal"
                                        key={field.id}
                                      >
                                        {displayValue}
                                      </TableCell>
                                    );
                                  })}
                                </TableRow>
                              );
                            })
                          ) : (
                            <TableRow>
                              <TableCell
                                className="h-24 text-center text-muted-foreground"
                                colSpan={(fields?.length ?? 0) + 1}
                              >
                                No submissions yet.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </main>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}