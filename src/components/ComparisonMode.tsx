export function ComparisonMode({
  enabled,
  onToggle,
}: {
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`rounded-full px-3 py-1 font-sans text-xs ${
        enabled ? "bg-[#1c1c1c] text-[#faf9f7]" : "border border-[#d8d4ce] text-[#5c5854]"
      }`}
    >
      {enabled ? "Compare on" : "Compare"}
    </button>
  );
}