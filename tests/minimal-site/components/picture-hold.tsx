"use client";

// Test only (/picture-hold): a hero served 3s late, with `holdIntro`, so the
// page's intro must wait for it. Rendered by the server like any real hero,
// so its hold is in place before the first page's intro gate is checked.

// Imports
import { gsap } from "@/lib/gsap";
import { useStageGSAP } from "@/transition";
import { FILES, slow } from "./photos";
import { Picture, PictureConfig } from "@/recipes/picture";

// Wait longer than the image takes (the default is 2s)
const LONG_WAIT = { loadTimeout: 10_000 };

const PictureHoldPage = () => {
  useStageGSAP(
    ({ q }) => gsap.from(q("[data-hold-title]"), { opacity: 0, duration: 0.6 }),
    { intro: true },
  );

  return (
    <main className="p-8">
      <h1 data-hold-title className="text-6xl font-semibold">
        Held intro
      </h1>
      <PictureConfig value={LONG_WAIT}>
        <Picture
          src={slow(FILES.snow, 3000)}
          alt=""
          ratio={3}
          sizes="100vw"
          imageProps={{ unoptimized: true }}
          preload
          holdIntro
          className="mt-8"
        />
      </PictureConfig>
    </main>
  );
};

export default PictureHoldPage;
