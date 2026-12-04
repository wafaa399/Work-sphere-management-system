interface LogoProps {
  /** Show the "WorkSphere" wordmark next to the mark. */
  withText?: boolean;
  className?: string;
}

/** WorkSphere brand mark — violet rounded square with two pill strokes. */
export default function Logo({ withText = true, className = '' }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <span className="relative grid size-9 place-items-center rounded-xl bg-linear-to-br from-brand-400 to-brand-700 shadow-brand">
        <span className="flex flex-col gap-1.5">
          <span className="block h-1.5 w-4 -translate-x-0.5 rounded-full border-2 border-white" />
          <span className="block h-1.5 w-4 translate-x-0.5 rounded-full border-2 border-white" />
        </span>
      </span>
      {withText && <span className="text-lg font-bold tracking-tight text-white">WorkSphere</span>}
    </div>
  );
}
