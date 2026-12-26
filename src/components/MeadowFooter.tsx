"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { GardenButterfliesBackground } from "@/components/GardenButterfliesBackground";

const subscribe = () => () => {};

export function MeadowFooter() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const theme = mounted && resolvedTheme === "light" ? "light" : "dark";

  return (
    <div
      className="fixed inset-x-0 bottom-0 h-[55vh] w-full overflow-hidden pointer-events-none select-none z-0"
      aria-hidden="true"
    >
      <GardenButterfliesBackground theme={theme} density={1.25} butterflyCount={8} />
    </div>
  );
}
