"use client";

import Avatar from "@winkfold/avatars";

interface WinkfoldAvatarProps {
  name: string;
  size?: number;
  className?: string;
}

export function WinkfoldAvatar({ name, size = 40, className }: WinkfoldAvatarProps) {
  const seed = name.trim() || "winkfold";
  return (
    <span
      className={className}
      style={{
        display: "inline-grid",
        placeItems: "center",
        width: size,
        height: size,
        flexShrink: 0,
        filter: "var(--piece-shadow)",
      }}
    >
      <Avatar name={seed} size={size} />
    </span>
  );
}
