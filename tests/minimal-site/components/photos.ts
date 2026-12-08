// The demo's photos (public/images at the repo root), as static imports: this
// app has no public folder of its own. Static imports also carry each file's
// size and blur preview.

import oldTown from "@/public/images/pexels-dawidtkocz-38619872.jpg";
import colourStreet from "@/public/images/pexels-dawidtkocz-38620015.jpg";
import sunStreet from "@/public/images/pexels-efrem-efre-2786187-16938158.jpg";
import wisteria from "@/public/images/pexels-lea-claisse-2160105977-36968157.jpg";
import coffee from "@/public/images/pexels-tanita-lupa-2162270212-39948319.jpg";
import moon from "@/public/images/pexels-tobiandchris-35729089.jpg";
import snowCar from "@/public/images/pexels-ozgomz-849835.jpg";

export const photos = {
  oldTown: {
    src: oldTown,
    alt: "A narrow cobbled street between pale old houses",
  },
  colourStreet: {
    src: colourStreet,
    alt: "Tall ochre and green houses along a quiet lane",
  },
  sunStreet: {
    src: sunStreet,
    alt: "A sunlit limestone street with closed shutters",
  },
  wisteria: {
    src: wisteria,
    alt: "Wisteria in full bloom across Paris balconies",
  },
  coffee: {
    src: coffee,
    alt: "Two people holding coffee cups above a tiled floor",
  },
  moon: { src: moon, alt: "A half moon over snow-dusted mountain peaks" },
  snowCar: { src: snowCar, alt: "A blue vintage car parked in deep snow" },
};

/** A photo from public/images, served `delay` ms late (app/api/picture-lab). */
export const slow = (file: string, delay: number, version = 0) =>
  `/api/picture-lab?file=${file}&delay=${delay}&v=${version}`;

/** File names for `slow`. */
export const FILES = {
  street: "pexels-dawidtkocz-38620015.jpg",
  wisteria: "pexels-lea-claisse-2160105977-36968157.jpg",
  snow: "pexels-ozgomz-849835.jpg",
  moon: "pexels-tobiandchris-35729089.jpg",
};
