import type { AnyFormApi } from '@tanstack/react-form';

// Clears old submit errors first: fixing a two-field rule through the other field keeps its error and blocks submit
export function submitFresh(form: AnyFormApi): Promise<void> {
  for (const name of Object.keys(form.state.fieldMeta)) {
    form.setFieldMeta(name, (meta) => ({
      ...meta,
      errorMap: { ...meta.errorMap, onSubmit: undefined }
    }));
  }
  form.setErrorMap({ onSubmit: undefined });
  return form.handleSubmit();
}
