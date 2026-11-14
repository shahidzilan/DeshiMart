import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// Flat buttons per DESIGN.md: solid green primary, 1px black outline secondary.
// Motion (taste-skill motion.md): on hover the fill steps 14% toward the ink (an outline gains a
// faint fill) and the box steps up 1px; a press sinks it 1px below rest and scales .985. No shadows.
const STEP =
  "hover:-translate-y-px active:translate-y-px active:scale-[0.985] focus-visible:-translate-y-px"
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-md border text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] select-none active:duration-[90ms] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          `border-forest bg-forest text-paper hover:border-[color-mix(in_oklab,var(--forest)_86%,var(--ink))] hover:bg-[color-mix(in_oklab,var(--forest)_86%,var(--ink))] ${STEP}`,
        outline:
          `border-ink bg-paper text-ink hover:bg-ink/5 ${STEP}`,
        secondary:
          `border-ink bg-paper text-ink hover:bg-ink/5 ${STEP}`,
        inverse:
          `border-paper bg-paper text-ink hover:bg-[color-mix(in_oklab,var(--paper)_86%,var(--ink))] ${STEP}`,
        ghost:
          "border-transparent bg-transparent text-ink hover:border-line active:scale-[0.985]",
        destructive:
          `border-ink bg-ink text-paper hover:border-forest hover:bg-forest ${STEP}`,
        link: "h-auto border-transparent px-0 text-forest underline-offset-4 hover:underline active:scale-[0.985]",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-8 px-3 text-[0.8125rem]",
        lg: "h-11 px-6 text-base",
        xs: "h-7 px-2 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        icon: "size-10",
        "icon-sm": "size-8",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
