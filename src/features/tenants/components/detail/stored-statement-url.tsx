// Read-only on purpose: the query string may be hidden, so this value must not be saved back
export function StoredStatementUrl({ url }: { url: string }) {
  return (
    <div className='text-[12px]'>
      <div className='text-z-muted'>Địa chỉ sao kê đang dùng (phần sau dấu ? được ẩn)</div>
      <div className='font-mono break-all'>{url}</div>
    </div>
  );
}
