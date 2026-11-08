"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ActionResult } from "@/lib/action-result";

type Props = {
  label: React.ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  variant?: "default" | "outline" | "destructive" | "ghost";
  size?: "default" | "sm" | "lg" | "icon-sm";
  /** "required" forces a reason, "optional" shows the box. */
  reason?: "required" | "optional";
  reasonLabel?: string;
  run: (reason?: string) => Promise<ActionResult>;
  /** Navigate after success (e.g. back to a list). */
  afterHref?: string;
  ariaLabel?: string;
};

/** Button + confirm dialog (+ optional reason) for admin actions. */
export function ConfirmAction({
  label, title, description, confirmLabel, variant = "outline", size = "default",
  reason, reasonLabel = "Reason", run, afterHref, ariaLabel,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  const blocked = reason === "required" && text.trim().length < 3;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size={size} aria-label={ariaLabel}>{label}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {reason && (
          <div className="space-y-2">
            <Label htmlFor="confirm-reason">
              {reasonLabel}
              {reason === "optional" && <span className="font-normal text-ink-soft"> (optional)</span>}
            </Label>
            <Textarea id="confirm-reason" rows={3} value={text} onChange={(e) => setText(e.target.value)} maxLength={500} />
          </div>
        )}
        <DialogFooter>
          <DialogClose asChild><Button variant="outline">Back</Button></DialogClose>
          <Button
            variant={variant === "destructive" ? "destructive" : "default"}
            disabled={pending || blocked}
            onClick={() =>
              start(async () => {
                const r = await run(text || undefined);
                if (r.ok) {
                  toast.success(r.message ?? "Done");
                  setOpen(false);
                  setText("");
                  if (afterHref) router.push(afterHref);
                } else {
                  toast.error(r.error);
                }
              })
            }
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
