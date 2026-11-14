import Link from "next/link";
import { LayoutDashboard, LogOut, Package, Shield, Store, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getSession } from "@/lib/auth/session";
import { signOutAction } from "@/features/auth/actions";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export async function AccountMenu() {
  const session = hasSupabaseEnv() ? await getSession() : null;

  if (!session) {
    return (
      <Link href="/login" className="nav-word inline-flex h-11 items-center px-1 text-[15px] font-medium">
        Log in
      </Link>
    );
  }

  const { profile } = session;
  const firstName = profile.full_name.split(" ")[0] || "Account";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-11 px-2" aria-label="Account menu">
          <User aria-hidden />
          <span className="hidden max-w-24 truncate sm:inline">{firstName}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate font-medium">{profile.full_name}</span>
          <span className="block truncate text-xs text-ink-soft">{session.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {profile.role === "admin" && (
          <DropdownMenuItem asChild>
            <Link href="/admin">
              <Shield aria-hidden /> Admin panel
            </Link>
          </DropdownMenuItem>
        )}
        {profile.role === "vendor" && (
          <DropdownMenuItem asChild>
            <Link href="/vendor">
              <LayoutDashboard aria-hidden /> Vendor dashboard
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild>
          <Link href="/orders">
            <Package aria-hidden /> My orders
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/shop">
            <Store aria-hidden /> Shop
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <form action={signOutAction}>
          <DropdownMenuItem asChild>
            <button type="submit" className="w-full">
              <LogOut aria-hidden /> Log out
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
