export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-48 animate-pulse rounded bg-line motion-reduce:animate-none" />
      <div className="space-y-3 pt-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-10 animate-pulse rounded bg-line/70 motion-reduce:animate-none"
          />
        ))}
      </div>
    </div>
  );
}
