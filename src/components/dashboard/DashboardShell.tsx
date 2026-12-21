"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ClipboardList,
  Home,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  PackagePlus,
  Receipt,
  Settings,
  ShoppingCart,
  Store,
  User,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { getRoleLabel } from "@/lib/roles";
import { useCart } from "@/context/CartContext";
import Avatar from "@/components/layout/Avatar";

type NavItem = { href: string; label: string; icon: LucideIcon };

const overview: NavItem = { href: "/dashboard", label: "Overview", icon: LayoutDashboard };
const profile: NavItem = { href: "/dashboard/profile", label: "Profile", icon: User };

// More links are added here as new dashboard pages are built
const navByRole: Record<string, NavItem[]> = {
  admin: [
    overview,
    { href: "/dashboard/managers", label: "Manage Managers", icon: Users },
    { href: "/dashboard/transactions", label: "Transactions", icon: Receipt },
    profile,
  ],
  manager: [
    overview,
    { href: "/dashboard/my-store", label: "My Store", icon: Store },
    { href: "/dashboard/add-product", label: "Add Product", icon: PackagePlus },
    { href: "/dashboard/manage-orders", label: "Manage Orders", icon: ClipboardList },
    { href: "/dashboard/store-settings", label: "Store Settings", icon: Settings },
    profile,
  ],
  customer: [
    overview,
    { href: "/dashboard/cart", label: "My Cart", icon: ShoppingCart },
    { href: "/dashboard/orders", label: "My Orders", icon: ClipboardList },
    profile,
  ],
};

type DashboardShellProps = {
  user: { name: string; email: string; image: string | null; role: string };
  children: React.ReactNode;
};

export default function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  const items = navByRole[user.role] ?? navByRole.customer;

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    // The checkout page belongs to "My Cart"
    if (href === "/dashboard/cart" && pathname.startsWith("/dashboard/checkout")) return true;
    return pathname.startsWith(href);
  };

  const handleLogout = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          toast.success("Logged out successfully");
          router.push("/login");
          router.refresh();
        },
      },
    });
  };

  return (
    <div className="min-h-screen bg-green-50/40">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-green-100 bg-white px-4 lg:hidden">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-green-800">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-700 text-white">
            <Leaf className="h-4 w-4" />
          </span>
          GreenBasket
        </Link>
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="flex h-10 w-10 items-center justify-center rounded-full text-gray-700 hover:bg-green-50"
        >
          <Menu className="h-6 w-6" />
        </button>
      </header>

      {/* Overlay for the mobile menu */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-green-950 text-green-100 transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-600">
              <Leaf className="h-5 w-5" />
            </span>
            GreenBasket
          </Link>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-full text-green-200 hover:bg-green-900 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive(item.href)
                  ? "bg-green-700 text-white"
                  : "text-green-200 hover:bg-green-900 hover:text-white"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="flex-1">{item.label}</span>
              {item.href === "/dashboard/cart" && count > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-600 px-1.5 text-[11px] font-bold text-white">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
          ))}

          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="mt-4 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-green-200 transition hover:bg-green-900 hover:text-white"
          >
            <Home className="h-5 w-5" />
            Back to Website
          </Link>
        </nav>

        {/* Profile section */}
        <div className="border-t border-green-900 p-4">
          <div className="flex items-center gap-3">
            <Avatar name={user.name} image={user.image} className="h-11 w-11" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="truncate text-xs text-green-300">{getRoleLabel(user.role)}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Page content */}
      <main className="min-h-screen px-4 py-6 sm:px-6 lg:pl-64 lg:pr-0">
        <div className="w-full lg:px-8 lg:py-2">{children}</div>
      </main>
    </div>
  );
}