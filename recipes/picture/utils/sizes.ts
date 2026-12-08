// Inner parallax draws the image larger than its frame, so the browser must
// pick a larger file: these scale a `sizes` value to match.

/** The scale that covers a parallax shift with 1% to spare on each edge. */
export const parallaxScale = (shift: number) => 1 + (2 * shift + 2) / 100;

// Splits on commas outside parentheses, so calc(), min()… stay whole
const splitTopLevel = (value: string) => {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;

  for (let i = 0; i < value.length; i++) {
    if (value[i] === "(") depth++;
    else if (value[i] === ")") depth--;
    else if (value[i] === "," && depth === 0) {
      parts.push(value.slice(start, i));
      start = i + 1;
    }
  }

  return [...parts, value.slice(start)];
};

// One sizes entry → its optional media condition and its length (always last)
const splitEntry = (entry: string) => {
  // A function length like calc(…) ends in ")": walk back to its name
  if (entry.endsWith(")")) {
    let depth = 0;
    for (let i = entry.length - 1; i >= 0; i--) {
      if (entry[i] === ")") depth++;
      else if (entry[i] === "(") depth--;

      if (depth === 0) {
        const nameStart = entry.slice(0, i).search(/[a-z-]*$/i);
        return {
          media: entry.slice(0, nameStart),
          length: entry.slice(nameStart),
        };
      }
    }
  }

  const space = entry.lastIndexOf(" ");
  return { media: entry.slice(0, space + 1), length: entry.slice(space + 1) };
};

/**
 * Scales every length in a `sizes` value by `scale`. Plain vw lengths round
 * up to the next 5vw ("50vw" → "60vw" at 1.12); anything else (px, calc(),
 * min()…) becomes calc(<length> * scale). Media conditions stay as they are.
 */
export const scaleSizes = (sizes: string, scale: number) =>
  splitTopLevel(sizes)
    .map((part) => {
      const { media, length } = splitEntry(part.trim());
      if (!length || length === "auto") return part.trim();

      const vw = /^(\d*\.?\d+)vw$/.exec(length);
      const scaled = vw
        ? `${Math.ceil((Number(vw[1]) * scale) / 5 - 1e-9) * 5}vw`
        : `calc(${length} * ${Number(scale.toFixed(4))})`;

      return `${media}${scaled}`;
    })
    .join(", ");
