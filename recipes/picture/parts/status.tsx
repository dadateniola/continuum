// The indicator for a missing or failed image: a small icon (and label) in
// the bottom-left corner, which suits thumbnails and full-bleed heroes
// alike. The label hides when the frame is narrower than 16rem.

/** An image frame with a slash through it. */
const ImageOffIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    className={className}
  >
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="m3 16 5-5 4 4 3-3 6 6" />
    <path d="M3 3l18 18" />
  </svg>
);

export const Status = ({ label }: { label: string | false }) => (
  <div
    aria-hidden
    data-picture-status
    className="@container absolute inset-0 flex items-end pointer-events-none"
  >
    <div className="p-3 @xl:p-5 flex items-center gap-1.5 text-(--picture-indicator)">
      <ImageOffIcon className="size-4 @3xl:size-5 shrink-0" />
      {label && (
        <span className="@max-3xs:hidden text-xs @3xl:text-sm leading-none">
          {label}
        </span>
      )}
    </div>
  </div>
);
