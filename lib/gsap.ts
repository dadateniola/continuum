"use client";

// Imports
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// Smooth scroll (Lenis) runs on GSAP's ticker: no lag smoothing, so a slow
// frame never makes scrolling jump.
gsap.ticker.lagSmoothing(0);

export { gsap, ScrollTrigger, SplitText, useGSAP };
