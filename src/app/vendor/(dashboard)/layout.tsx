import { ChartColumn, LayoutDashboard, Package, ShoppingCart, Store } from "lucide-react";
import { AppShell } from "@/components/app-shell";

export default function VendorDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      area="Vendor"
      nav={[
        { href: "/vendor", label: "Dashboard", icon: <LayoutDashboard aria-hidden />, exact: true },
        { href: "/vendor/products", label: "Products", icon: <Package aria-hidden /> },
        { href: "/vendor/orders", label: "Orders", icon: <ShoppingCart aria-hidden /> },
        { href: "/vendor/sales", label: "Sales report", icon: <ChartColumn aria-hidden /> },
        { href: "/vendor/store", label: "Store", icon: <Store aria-hidden /> },
      ]}
    >
      {children}
    </AppShell>
  );
}
