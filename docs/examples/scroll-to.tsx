// docs/examples/scroll-to.tsx
"use client";

import { useStage } from "@/transition";

const BackToTop = () => {
  const { scrollTo } = useStage();

  return (
    <button type="button" onClick={() => scrollTo(0)}>
      Back to top
    </button>
  );
};

export default BackToTop;
