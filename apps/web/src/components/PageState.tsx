export function LoadingState() {
  return <div className="rounded-md border border-line bg-white p-6 text-sm text-slate-600">Loading...</div>;
}

export function EmptyState({ title }: { title: string }) {
  return <div className="rounded-md border border-line bg-white p-6 text-sm text-slate-600">{title}</div>;
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm font-medium text-danger">
      {message}
    </div>
  );
}
