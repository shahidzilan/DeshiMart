"use client";

import { Ban, Check, Eye, EyeOff, RotateCcw, Trash2, X } from "lucide-react";
import type { ProductStatus, StoreStatus } from "@/types/db";
import { ConfirmAction } from "./confirm-action";
import { moderateProductAction, removeUserAction, reviewStoreAction, setUserSuspendedAction } from "./actions";

/** Remove a customer account for good. The database refuses customers with orders (suspend them instead). */
export function UserRemoveButton({ userId, name }: { userId: string; name: string }) {
  return (
    <ConfirmAction size="sm" variant="outline" label={<><Trash2 aria-hidden /> Remove</>}
      title={`Remove ${name}?`}
      description="Their account, cart and reviews are deleted and they can no longer log in. This can't be undone. Customers who have placed orders can only be suspended."
      confirmLabel="Remove account" run={() => removeUserAction(userId)} />
  );
}

export function StoreReviewButtons({ storeId, status, name }: { storeId: string; status: StoreStatus; name: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {(status === "pending" || status === "rejected") && (
        <ConfirmAction
          variant="default"
          label={<><Check aria-hidden /> Approve</>}
          title={`Approve ${name}?`}
          description="The store goes live and the vendor can start adding products immediately."
          confirmLabel="Approve store"
          run={() => reviewStoreAction(storeId, "approve")}
        />
      )}
      {status === "pending" && (
        <ConfirmAction
          label={<><X aria-hidden /> Reject</>}
          title={`Reject ${name}?`}
          description="The vendor will see your reason and can edit and resubmit their application."
          confirmLabel="Reject application"
          reason="required"
          reasonLabel="What should the vendor change?"
          run={(r) => reviewStoreAction(storeId, "reject", r)}
        />
      )}
      {status === "approved" && (
        <ConfirmAction
          variant="destructive"
          label={<><Ban aria-hidden /> Suspend</>}
          title={`Suspend ${name}?`}
          description="The store and all of its products disappear from the marketplace right away. Existing orders stay visible to the vendor."
          confirmLabel="Suspend store"
          reason="optional"
          reasonLabel="Reason shown to the vendor"
          run={(r) => reviewStoreAction(storeId, "suspend", r)}
        />
      )}
      {status === "suspended" && (
        <ConfirmAction
          variant="default"
          label={<><RotateCcw aria-hidden /> Restore</>}
          title={`Restore ${name}?`}
          description="The store and its products become visible again."
          confirmLabel="Restore store"
          run={() => reviewStoreAction(storeId, "restore")}
        />
      )}
    </div>
  );
}

export function ProductModerationButtons({
  productId,
  name,
  status,
  hidden,
}: {
  productId: string;
  name: string;
  status: ProductStatus;
  hidden: boolean;
}) {
  return (
    <div className="flex flex-wrap justify-end gap-1">
      {status !== "approved" && (
        <ConfirmAction size="sm" variant="default" label={<><Check aria-hidden /> Approve</>}
          title={`Approve ${name}?`} description="It goes live if the store is approved and the vendor has it switched on."
          confirmLabel="Approve" run={() => moderateProductAction(productId, "approve")} />
      )}
      {status !== "rejected" && (
        <ConfirmAction size="sm" label={<><X aria-hidden /> Reject</>}
          title={`Reject ${name}?`} description="The vendor sees your reason. Editing the product sends it back for review."
          confirmLabel="Reject" reason="required" reasonLabel="Reason for the vendor"
          run={(r) => moderateProductAction(productId, "reject", r)} />
      )}
      {hidden ? (
        <ConfirmAction size="sm" label={<><Eye aria-hidden /> Unhide</>}
          title={`Unhide ${name}?`} description="The product becomes visible again (if it is approved and active)."
          confirmLabel="Unhide" run={() => moderateProductAction(productId, "unhide")} />
      ) : (
        <ConfirmAction size="sm" label={<><EyeOff aria-hidden /> Hide</>}
          title={`Hide ${name}?`} description="Customers will no longer see it. The vendor cannot unhide it."
          confirmLabel="Hide product" reason="optional" run={(r) => moderateProductAction(productId, "hide", r)} />
      )}
      <ConfirmAction size="sm" variant="destructive" label={<Trash2 aria-hidden />} ariaLabel={`Remove ${name}`}
        title={`Remove ${name} permanently?`} description="The product is deleted for good. Past orders keep their details. This cannot be undone."
        confirmLabel="Remove product" reason="optional" run={(r) => moderateProductAction(productId, "delete", r)} />
    </div>
  );
}

export function UserSuspendButton({ userId, name, suspended }: { userId: string; name: string; suspended: boolean }) {
  return suspended ? (
    <ConfirmAction size="sm" variant="default" label={<><RotateCcw aria-hidden /> Restore</>}
      title={`Restore ${name}?`} description="They can log in, shop and manage their store again."
      confirmLabel="Restore user" run={() => setUserSuspendedAction(userId, false)} />
  ) : (
    <ConfirmAction size="sm" variant="destructive" label={<><Ban aria-hidden /> Suspend</>}
      title={`Suspend ${name}?`} description="They are blocked from ordering and from managing a store. Suspend their store separately to hide its products."
      confirmLabel="Suspend user" reason="optional" run={(r) => setUserSuspendedAction(userId, true, r)} />
  );
}
