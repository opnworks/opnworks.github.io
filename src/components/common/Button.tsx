import type { ReactNode } from "react";

export type ButtonVariant = "primary" | "text";

export interface ButtonProps {
  readonly id?: string;
  readonly type?: "button" | "submit" | "reset";
  readonly variant?: ButtonVariant;
  readonly disabled?: boolean;
  readonly onClick?: () => void;
  readonly children: ReactNode;
}

const VARIANT_CLASSES: Readonly<Record<ButtonVariant, string>> = {
  primary: "primary-action",
  text: "text-button",
};

export default function Button({
  id,
  type = "button",
  variant = "primary",
  disabled,
  onClick,
  children,
}: ButtonProps) {
  return (
    <button
      id={id}
      className={VARIANT_CLASSES[variant]}
      type={type}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
