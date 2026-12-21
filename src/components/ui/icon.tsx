import type { ComponentProps } from "react";
import { HugeiconsIcon } from "@hugeicons/react";

type IconProps = ComponentProps<typeof HugeiconsIcon>;

export function Icon({
  size = 18,
  strokeWidth = 1.75,
  color = "currentColor",
  ...props
}: IconProps) {
  return (
    <HugeiconsIcon
      size={size}
      strokeWidth={strokeWidth}
      color={color}
      {...props}
    />
  );
}