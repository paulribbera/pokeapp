export default function AppLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 animate-pulse">
      <div className="space-y-2 border-b border-border-subtle pb-5">
        <div className="h-5 w-32 rounded-lg bg-surface-muted" />
        <div className="h-8 w-64 rounded-xl bg-surface-muted" />
        <div className="h-4 w-96 max-w-full rounded-lg bg-surface-muted" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="h-28 rounded-2xl bg-surface-muted" />
        <div className="h-28 rounded-2xl bg-surface-muted" />
        <div className="h-28 rounded-2xl bg-surface-muted" />
        <div className="h-28 rounded-2xl bg-surface-muted" />
      </div>
    </div>
  );
}
