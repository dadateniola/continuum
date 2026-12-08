// Decor: Picture for decorative assets (flowers, shapes, textures). No alt,
// its own proportions, no placeholder or indicator (it fades in once loaded,
// or isn't there), floats on scroll, and never catches the pointer: clicks,
// hovers and selection pass through. Any prop overrides these.

// Types
import type { DecorProps } from "../types";

// Imports
import Picture from "../picture";
import { cn } from "@/utils/cn";

const Decor = ({ className, ...props }: DecorProps) => (
  <Picture
    alt=""
    ratio="intrinsic"
    states={false}
    parallax="float"
    {...props}
    className={cn("pointer-events-none select-none", className)}
  />
);

export default Decor;
