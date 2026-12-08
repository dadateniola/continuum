// docs/examples/modal.tsx
"use client";

import { useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { Presence, StagePortal } from "@/transition";
import { useStageModal } from "@/transition/advanced";

const Lightbox = () => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useStageModal(isOpen, { ref, onClose: () => setIsOpen(false) });

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open
      </button>
      <StagePortal>
        <Presence
          show={isOpen}
          animation={(el) =>
            gsap.from(el, { opacity: 0, duration: 0.3 })
          }
        >
          <div
            ref={ref}
            role="dialog"
            aria-modal="true"
            className="absolute inset-0 grid place-items-center bg-black/80"
          >
            <button type="button" onClick={() => setIsOpen(false)}>
              Close
            </button>
          </div>
        </Presence>
      </StagePortal>
    </>
  );
};

export default Lightbox;
