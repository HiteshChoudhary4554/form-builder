import { trpc } from "~/trpc/client";

export const useSubmitForm = () => {
  const utils = trpc.useUtils();
  const {
    mutateAsync: submitFormAsync,
    mutate: submitForm,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.form.submitForm.useMutation({
    onSuccess: async (_data, input) => {
      await utils.form.getFormSubmissions.invalidate({ formId: input.formId });
    },
  });

  return {
    submitFormAsync,
    submitForm,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};

export const useGetFormSubmissions = (formId: string, enabled = true) => {
  const {
    data: submissions,
    error,
    isFetched,
    isFetching,
    isLoading,
    refetch,
    status,
  } = trpc.form.getFormSubmissions.useQuery({ formId }, { enabled });

  return {
    submissions,
    error,
    isFetched,
    isFetching,
    isLoading,
    refetch,
    status,
  };
};

export const useGetPublicFormById = (formId: string, enabled = true) => {
  const {
    data: form,
    error,
    isFetched,
    isFetching,
    isLoading,
    refetch,
    status,
  } = trpc.form.getFormById.useQuery({ formId }, { enabled });

  return {
    form,
    error,
    isFetched,
    isFetching,
    isLoading,
    refetch,
    status,
  };
};

export const useCreateForm = () => {
  const utils = trpc.useUtils();
  const {
    mutateAsync: createFormAsync,
    mutate: createForm,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.form.createForm.useMutation({
    onSuccess: async () => {
      await utils.form.listFormsByUserId.invalidate();
    },
  });

  return {
    createFormAsync,
    createForm,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};

export const useListFormsByUserId = () => {
  const {
    data: forms,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
  } = trpc.form.listFormsByUserId.useQuery();

  return {
    forms,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
  };
};

export const useCreateField = () => {
  const utils = trpc.useUtils();
  const {
    mutateAsync: createFieldAsync,
    mutate: createField,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.form.createField.useMutation({
    onSuccess: async (_data, input) => {
      await utils.form.listFieldsByFormId.invalidate({ formId: input.formId });
    },
  });

  return {
    createFieldAsync,
    createField,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};

export const useListFieldsByFormId = (
  input: { formId: string },
  enabled = true,
) => {
  const {
    data: fields,
    error,
    isFetched,
    isFetching,
    isLoading,
    refetch,
    status,
  } = trpc.form.listFieldsByFormId.useQuery(input, { enabled });

  return {
    fields,
    error,
    isFetched,
    isFetching,
    isLoading,
    refetch,
    status,
  };
};

export const useGetFields = (input: { id: string }) => {
  const {
    data: field,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
  } = trpc.form.getFields.useQuery(input);

  return {
    field,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
  };
};

export const useDeleteField = (formId?: string) => {
  const utils = trpc.useUtils();
  const {
    mutateAsync: deleteFieldAsync,
    mutate: deleteField,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.form.deleteField.useMutation({
    onSuccess: async (_data, input) => {
      await Promise.all([
        utils.form.getFields.invalidate({ id: input.id }),
        formId ? utils.form.listFieldsByFormId.invalidate({ formId }) : Promise.resolve(),
      ]);
    },
  });

  return {
    deleteFieldAsync,
    deleteField,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};

export const useUpdateField = (formId?: string) => {
  const utils = trpc.useUtils();
  const {
    mutateAsync: updateFieldAsync,
    mutate: updateField,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.form.updateField.useMutation({
    onSuccess: async (_data, input) => {
      await Promise.all([
        utils.form.getFields.invalidate({ id: input.id }),
        formId ? utils.form.listFieldsByFormId.invalidate({ formId }) : Promise.resolve(),
      ]);
    },
  });

  return {
    updateFieldAsync,
    updateField,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};
