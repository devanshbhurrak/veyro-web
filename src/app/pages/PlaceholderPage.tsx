export function PlaceholderPage({ label }: { label: string }) {
  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">{label}</h1>
      <p className="text-muted-foreground">Coming soon</p>
    </div>
  );
}
