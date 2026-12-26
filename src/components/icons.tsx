import type { Ref } from "react";

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const SUN =
  "M9 5.9C10.7 5.9 12.1 7.3 12.1 9C12.1 10.7 10.7 12.1 9 12.1C7.3 12.1 5.9 10.7 5.9 9C5.9 7.3 7.3 5.9 9 5.9Z";
const MOON =
  "M8.6 3C7.2 7.6 10.9 11.4 15 10.2C14.5 13.1 12 15.1 9 15.1C5.6 15.1 2.9 12.4 2.9 9C2.9 5.8 5.4 3.2 8.6 3Z";

export function ThemeIcon({
  dark,
  className,
  size = 16,
  ref,
}: {
  dark: boolean;
  className?: string;
  size?: number;
  ref?: Ref<SVGSVGElement>;
}) {
  return (
    <svg
      ref={ref}
      className={className}
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={dark ? MOON : SUN} />
      <path
        opacity={dark ? 0 : 1}
        style={{ transformOrigin: "9px 9px" }}
        d="m9 2.1.1 1.4M9 14.6l-.1 1.3M2.1 9.1l1.3-.1M14.6 8.9l1.3.1M4.1 4.1l1 1m7.8 7.8 1 1m.1-9.8-1 1m-7.9 7.8-1 1"
      />
    </svg>
  );
}

export function animateThemeIcon(icon: SVGSVGElement, toDark: boolean) {
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
  const [disc, rays] = icon.querySelectorAll("path");
  if (!disc || !rays) return;
  const running = [...disc.getAnimations(), ...rays.getAnimations()];
  if (running.length) {
    running.forEach((animation) => animation.reverse());
    return;
  }
  const direction = toDark ? "normal" : "reverse";
  if (CSS.supports("d", `path("${SUN}")`)) {
    disc.animate([{ d: `path("${SUN}")` }, { d: `path("${MOON}")` }], {
      duration: 310,
      direction,
      easing: "ease-in-out",
    });
  }
  rays.animate(
    [
      { transform: "none", opacity: 1 },
      { transform: "rotate(-26deg) scale(.5)", opacity: 0, offset: 0.52 },
      { transform: "rotate(-26deg) scale(.5)", opacity: 0 },
    ],
    { duration: 310, direction, easing: "ease-in-out" }
  );
}
