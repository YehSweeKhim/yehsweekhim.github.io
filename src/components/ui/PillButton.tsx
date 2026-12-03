import React from "react";

export type PillVariant =
  | "primary"
  | "secondary"
  | "warm"
  | "butter"
  | "accent"
  | "ghost";
export type PillSize = "sm" | "md";

const BASE_CLASSES =
  "group inline-flex items-center justify-center rounded-full font-semibold tracking-tight leading-none transition-all duration-200 cursor-pointer select-none shrink-0";

const SIZE_CLASSES: Record<PillSize, string> = {
  sm: "h-9 px-3.5 text-[13px] gap-2",
  md: "h-10 px-5 text-sm gap-2",
};

const VARIANT_CLASSES: Record<PillVariant, string> = {
  primary:
    "bg-[#332d29] hover:bg-black text-white border border-transparent shadow-xs",
  secondary:
    "bg-white hover:bg-neutral-50 text-[#1d1d1f] border border-[#eae5db] shadow-2xs",
  warm:
    "bg-[#faeee8] hover:bg-[#f5e1d7] text-[#332d29] border border-[#e7c5b6] shadow-2xs",
  butter:
    "bg-[#faefc8] hover:bg-[#f5e3a4] text-[#332d29] border border-[#e3cd84] hover:border-[#d6ba62] shadow-2xs hover:-translate-y-0.5 active:scale-[0.98]",
  accent:
    "bg-[#c87d65] hover:bg-[#b56b53] text-white border border-[#c87d65] shadow-xs",
  ghost:
    "bg-transparent hover:bg-[#332d29]/[0.05] text-[#5c5248] hover:text-[#1d1d1f] border border-transparent",
};

interface SharedProps {
  variant?: PillVariant;
  size?: PillSize;
  className?: string;
  children: React.ReactNode;
}

type AnchorPillProps = SharedProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof SharedProps> & {
    href: string;
  };

type ButtonPillProps = SharedProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof SharedProps> & {
    href?: undefined;
  };

export type PillButtonProps = AnchorPillProps | ButtonPillProps;

export default function PillButton(props: PillButtonProps) {
  const {
    variant = "primary",
    size = "sm",
    className = "",
    children,
    ...rest
  } = props;

  const classes = `${BASE_CLASSES} ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${className}`.trim();

  if ("href" in props && props.href !== undefined) {
    const { href, ...anchorProps } = rest as Omit<
      AnchorPillProps,
      keyof SharedProps
    >;
    return (
      <a href={href} className={classes} {...anchorProps}>
        {children}
      </a>
    );
  }

  const buttonProps = rest as Omit<ButtonPillProps, keyof SharedProps>;
  return (
    <button type={buttonProps.type ?? "button"} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
