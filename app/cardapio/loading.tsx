export default function Loading() {
  return (
    <div>
      <div className="bg-river">
        <div className="mx-auto h-40 max-w-3xl px-6" />
      </div>
      <div className="mx-auto max-w-3xl space-y-6 px-6 py-10">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-5 w-1/2 animate-pulse rounded bg-line motion-reduce:animate-none" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-line/70 motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    </div>
  );
}
