const PALETTE = [
  'bg-rose-400',
  'bg-brand-500',
  'bg-sky-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-fuchsia-500',
  'bg-indigo-500',
  'bg-teal-500',
];

const SIZES = {
  sm: 'size-8 text-[11px]',
  md: 'size-10 text-xs',
  lg: 'size-12 text-sm',
} as const;

const FALLBACK_NAME = 'User';

/** Returns a usable display name; missing/non-string/blank values fall back to "User". */
function safeName(name: unknown): string {
  return typeof name === 'string' && name.trim() ? name : FALLBACK_NAME;
}

export function getInitials(name: unknown): string {
  return safeName(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function colorFor(name: unknown): string {
  name = safeName(name);
  let hash = 0;
  for (const char of name as string) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

interface AvatarProps {
  name?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}

/** Initials avatar with a deterministic colour per name. */
export default function Avatar({ name, size = 'md', className = '' }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={`inline-grid shrink-0 place-items-center rounded-full font-semibold text-white ${SIZES[size]} ${colorFor(name)} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
