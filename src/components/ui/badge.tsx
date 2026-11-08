import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// Small rectangular labels. Status meaning comes from text + icon, never from extra colors.
const badgeVariants = cva(
  "inline-flex h-6 w-fit shrink-0 items-center gap-1 rounded-sm border px-2 text-xs font-medium whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        default: "border-forest bg-forest text-paper",
        outline: "border-line-strong bg-paper text-ink",
        ink: "border-ink bg-ink text-paper",
        green: "border-forest bg-paper text-forest",
        inverse: "border-paper/40 bg-transparent text-paper",
        // kept for shadcn API compatibility
        secondary: "border-line-strong bg-paper text-ink",
        destructive: "border-ink bg-ink text-paper",
        ghost: "border-transparent text-ink",
        link: "border-transparent text-forest underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
