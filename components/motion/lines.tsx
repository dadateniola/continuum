// Text split into lines by hand, each behind a mask, for intros: they're
// built before fonts may have loaded, so the line breaks can't depend on
// measuring (scroll reveals use SplitText, which re-splits when they load).

// Imports
import { cn } from "@/utils/cn";

type LinesProps = {
  lines: React.ReactNode[];
  /** Classes per line (indents, italics), by index. */
  lineClassNames?: (string | undefined)[];
  className?: string;
};

/**
 * Each line is a mask (`overflow-hidden`) around a `[data-line]` span an
 * intro animates up from below. The extra bottom padding keeps descenders
 * (g, y, p) inside the mask at tight line heights.
 */
export const Lines = ({
  lines,
  lineClassNames = [],
  className,
}: LinesProps) => (
  <span className={cn("block", className)}>
    {lines.map((line, i) => (
      <span
        key={i}
        className={cn(
          "block overflow-hidden pb-[0.12em] -mb-[0.12em]",
          lineClassNames[i],
        )}
      >
        <span data-line className="block">
          {line}
        </span>
      </span>
    ))}
  </span>
);
