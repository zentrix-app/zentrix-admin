type FieldMeta = { errors: ({ message?: string } | string | undefined)[] };

// First validation message of a field, if any
export const fieldError = (meta: FieldMeta): string | undefined => {
  const first = meta.errors[0];
  return typeof first === 'string' ? first : first?.message;
};

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className='text-z-down-text m-0 mt-1.5 text-[11px]'>
      {message}
    </p>
  );
}
