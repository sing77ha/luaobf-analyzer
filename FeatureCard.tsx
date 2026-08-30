interface FeatureCardProps {
  index: string;
  title: string;
  description: string;
}

export function FeatureCard({ index, title, description }: FeatureCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-lg border border-base-border bg-base-900/60 p-5 transition hover:border-signal-cyan/40 hover:bg-base-900">
      <div className="mb-3 font-mono text-xs text-signal-cyanDim group-hover:text-signal-cyan">{index}</div>
      <h3 className="mb-1.5 font-mono text-sm font-semibold text-ink-100">{title}</h3>
      <p className="text-sm leading-relaxed text-ink-500">{description}</p>
    </div>
  );
}
