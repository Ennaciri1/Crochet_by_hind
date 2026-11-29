"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const TAG_ID = "2612776260596";

type Pintrk = {
  (...args: string[]): void;
  queue: string[][];
  version: string;
};

declare global {
  interface Window {
    pintrk?: Pintrk;
  }
}

/** Load the base tag once, then count each public route as a page visit. */
export default function PinterestTag() {
  const pathname = usePathname();
  const trackedPath = useRef<string | null>(null);

  useEffect(() => {
    if (trackedPath.current === pathname) return;

    if (!window.pintrk) {
      const pintrk = ((...args: string[]) => {
        pintrk.queue.push(args);
      }) as Pintrk;
      pintrk.queue = [];
      pintrk.version = "3.0";
      window.pintrk = pintrk;

      const script = document.createElement("script");
      script.async = true;
      script.src = "https://s.pinimg.com/ct/core.js";
      document.head.appendChild(script);

      pintrk("load", TAG_ID);
    }

    window.pintrk("page");
    trackedPath.current = pathname;
  }, [pathname]);

  return (
    <noscript>
      <img
        height="1"
        width="1"
        style={{ display: "none" }}
        alt=""
        src={`https://ct.pinterest.com/v3/?event=init&tid=${TAG_ID}&noscript=1`}
      />
    </noscript>
  );
}
