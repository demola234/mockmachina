const PATHS = {
  check: 'M8 1.8a6.2 6.2 0 100 12.4 6.2 6.2 0 000-12.4zM5.4 8.2l1.8 1.8 3.5-3.8',
  cross: 'M8 1.8a6.2 6.2 0 100 12.4 6.2 6.2 0 000-12.4zM6 6l4 4M10 6l-4 4',
  wait: 'M4 2h8M4 14h8M5 2v2.5L8 8l3-3.5V2M5 14v-2.5L8 8l3 3.5V14',
  chevron: 'M6 3.5l4.5 4.5L6 12.5',
  up: 'M8 13V3M4 7l4-4 4 4'
} as const;

export type IconName = keyof typeof PATHS;

/** A 16-unit line icon that takes the text colour. */
export function Icon({ name, size = 15 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
      <path d={PATHS[name]} />
    </svg>
  );
}

/** An icon with a short label, for statuses like "Paid" or "Needs review". */
export function Stat({ icon, children, color }: { icon: IconName; children: React.ReactNode; color?: string }) {
  return (
    <span className="stat" style={color ? { color } : undefined}>
      <Icon name={icon} />
      {children}
    </span>
  );
}
