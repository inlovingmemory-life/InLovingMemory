"use client"

import { forwardRef } from "react"
import { clsx } from "clsx"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger"
  size?: "sm" | "md" | "lg"
  loading?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = "primary", size = "md", loading, children, className, disabled, ...props },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={clsx(
          "inline-flex items-center justify-center font-sans tracking-wide transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed",
          {
            // Variants
            "bg-[#1a1a1a] text-white hover:bg-[#333]":
              variant === "primary",
            "border border-[#1a1a1a] text-[#1a1a1a] hover:bg-[#f5f5f5]":
              variant === "secondary",
            "text-[#1a1a1a] hover:underline":
              variant === "ghost",
            "bg-red-600 text-white hover:bg-red-700":
              variant === "danger",
            // Sizes
            "text-xs px-3 py-1.5": size === "sm",
            "text-sm px-5 py-2.5": size === "md",
            "text-base px-7 py-3.5": size === "lg",
          },
          className
        )}
        {...props}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            {children}
          </span>
        ) : (
          children
        )}
      </button>
    )
  }
)

Button.displayName = "Button"
export default Button
