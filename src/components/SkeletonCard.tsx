export default function SkeletonCard() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 animate-pulse">
      <div className="h-4 w-1/3 rounded bg-border mb-4" />
      <div className="space-y-3">
        <div className="h-6 w-2/3 rounded bg-border" />
        <div className="h-4 w-1/2 rounded bg-border" />
        <div className="h-4 w-3/4 rounded bg-border" />
      </div>
    </div>
  );
}
