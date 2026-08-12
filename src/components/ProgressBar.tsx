export default function ProgressBar({ value }: { value: number }) {
  return (
    <div className="w-full h-1.5 bg-trexo-panel2 rounded-full overflow-hidden">
      <div
        className="h-full bg-gradient-to-r from-trexo-accent to-trexo-accent2 rounded-full transition-all"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
