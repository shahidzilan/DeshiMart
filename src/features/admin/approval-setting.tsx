"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { setProductApprovalSettingAction } from "./actions";

export function ApprovalSetting({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [pending, start] = useTransition();

  return (
    <div className="flex items-start justify-between gap-6 rounded-md border border-line-strong p-5">
      <div>
        <Label htmlFor="require-approval" className="font-heading text-xl">Require approval for new products</Label>
        <p className="mt-1 max-w-xl text-sm text-ink-soft">
          Off: products from approved stores go live immediately. On: new products wait for your approval, and a
          product goes back to pending when its vendor changes the price, photos or description.
        </p>
      </div>
      <Switch
        id="require-approval"
        checked={on}
        disabled={pending}
        onCheckedChange={(v) =>
          start(async () => {
            setOn(v);
            const r = await setProductApprovalSettingAction(v);
            if (r.ok) toast.success(r.message ?? "Saved");
            else {
              setOn(!v);
              toast.error(r.error);
            }
          })
        }
      />
    </div>
  );
}
