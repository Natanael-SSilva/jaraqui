export default function Loading() {
  return (
    <div className="mx-auto max-w-xl space-y-6 px-6 py-16">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="h-10 animate-pulse rounded bg-line motion-reduce:animate-none"
        />
      ))}
    </div>
  );
}
