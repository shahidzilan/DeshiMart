"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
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
import { deleteProductAction, setProductActiveAction } from "./actions";

export function ActiveToggle({ id, active, name }: { id: string; active: boolean; name: string }) {
  const [pending, start] = useTransition();
  return (
    <Switch
      checked={active}
      disabled={pending}
      aria-label={`Show ${name} in store`}
      onCheckedChange={(v) =>
        start(async () => {
          const r = await setProductActiveAction(id, v);
          if (r.ok) toast.success(r.message ?? "Saved");
          else toast.error(r.error);
        })
      }
    />
  );
}

export function ProductRowActions({ id, name }: { id: string; name: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex justify-end gap-1">
      <Button asChild variant="ghost" size="icon-sm" aria-label={`Edit ${name}`}>
        <Link href={`/vendor/products/${id}/edit`}>
          <Pencil aria-hidden />
        </Link>
      </Button>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Delete ${name}`}>
            <Trash2 aria-hidden />
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">Delete this product?</DialogTitle>
            <DialogDescription>
              &ldquo;{name}&rdquo; will be removed from your store and from customers&apos; carts. Past orders keep their
              details. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep it</Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await deleteProductAction(id);
                  if (r.ok) toast.success(r.message ?? "Deleted");
                  else toast.error(r.error);
                })
              }
            >
              <Trash2 aria-hidden /> Delete product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
