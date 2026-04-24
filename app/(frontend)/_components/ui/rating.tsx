"use client";

interface RatingStarsProps {
  value: number;
  count?: number;
  size?: "sm" | "md";
  onChange?: (next: number) => void;
}

export default function RatingStars({
  value,
  count,
  size = "sm",
  onChange,
}: RatingStarsProps) {
  const dim = size === "sm" ? 14 : 20;
  const interactive = !!onChange;

  return (
    <div className="inline-flex items-center gap-1">
      <div className="flex items-center" role={interactive ? "radiogroup" : undefined}>
        {[1, 2, 3, 4, 5].map((i) => {
          const filled = i <= Math.round(value);
          const Comp = interactive ? "button" : "span";
          return (
            <Comp
              key={i}
              type={interactive ? "button" : undefined}
              onClick={interactive ? () => onChange?.(i) : undefined}
              className={`p-0.5 ${interactive ? "cursor-pointer" : ""}`}
              aria-label={interactive ? `Rate ${i}` : undefined}
            >
              <svg
                width={dim}
                height={dim}
                viewBox="0 0 24 24"
                fill={filled ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={1.5}
                className={filled ? "text-warning" : "text-border"}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.48 3.5a.6.6 0 0 1 1.04 0l2.36 4.78 5.27.77a.6.6 0 0 1 .33 1.02l-3.81 3.71.9 5.24a.6.6 0 0 1-.87.63L12 17.27l-4.7 2.47a.6.6 0 0 1-.87-.63l.9-5.24-3.81-3.71a.6.6 0 0 1 .33-1.02l5.27-.77 2.36-4.87Z"
                />
              </svg>
            </Comp>
          );
        })}
      </div>
      {count !== undefined && (
        <span className="text-xs text-muted">
          {value.toFixed(1)} ({count})
        </span>
      )}
    </div>
  );
}
