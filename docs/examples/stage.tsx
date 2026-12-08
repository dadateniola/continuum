// docs/examples/stage.tsx
import { defineLayers, defineStage } from "@/transition/advanced";

const layers = defineLayers(["overlay", "wipe"]);
const { layer } = layers;

const Layers = () => (
  <>
    <div
      {...layer("overlay")}
      aria-hidden
      className="absolute inset-0 bg-black opacity-0 pointer-events-none"
    />
    <div
      {...layer("wipe")}
      aria-hidden
      className="absolute inset-0 invisible bg-neutral-900 pointer-events-none"
    />
  </>
);

export const stage = defineStage({
  className: "bg-white",
  layers,
  Layers,
});
