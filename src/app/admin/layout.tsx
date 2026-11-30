import { ChartColumn, FolderTree, GalleryHorizontal, LayoutDashboard, Package, ScrollText, Settings, ShoppingCart, Store, Users } from "lucide-react";
import { AppShell } from "@/components/app-shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      area="Admin"
      nav={[
        { href: "/admin", label: "Overview", icon: <LayoutDashboard aria-hidden />, exact: true },
        { href: "/admin/stores", label: "Stores", icon: <Store aria-hidden /> },
        { href: "/admin/products", label: "Products", icon: <Package aria-hidden /> },
        { href: "/admin/orders", label: "Orders", icon: <ShoppingCart aria-hidden /> },
        { href: "/admin/reports", label: "Reports", icon: <ChartColumn aria-hidden /> },
        { href: "/admin/users", label: "Users", icon: <Users aria-hidden /> },
        { href: "/admin/banners", label: "Banners", icon: <GalleryHorizontal aria-hidden /> },
        { href: "/admin/categories", label: "Categories", icon: <FolderTree aria-hidden /> },
        { href: "/admin/logs", label: "Audit log", icon: <ScrollText aria-hidden /> },
        { href: "/admin/settings", label: "Settings", icon: <Settings aria-hidden /> },
      ]}
    >
      {children}
    </AppShell>
  );
}
