export function StatusBadge({ active, status }: { active?: boolean; status?: string }) {
  const label = status ?? (active ? 'Active' : 'Inactive');
  const tone =
    label === 'CONFIRMED' || label === 'Active'
      ? 'bg-green-50 text-good ring-green-200'
      : label === 'PENDING'
        ? 'bg-amber-50 text-warn ring-amber-200'
        : 'bg-red-50 text-danger ring-red-200';

  return (
    <span
      className={`inline-flex h-7 items-center rounded-full px-2.5 text-xs font-semibold ring-1 ${tone}`}
    >
      {label}
    </span>
  );
}
