import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  PackagePlus,
  Receipt,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Store,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { requireUser } from "@/lib/session";
import { getRoleLabel } from "@/lib/roles";
import PageHeader from "@/components/dashboard/PageHeader";
import AdminOverview from "@/components/dashboard/stats/AdminOverview";
import ManagerOverview from "@/components/dashboard/stats/ManagerOverview";
import CustomerOverview from "@/components/dashboard/stats/CustomerOverview";

type QuickAction = {
  href: string;
  title: string;
  text: string;
  icon: LucideIcon;
};

const profileAction: QuickAction = {
  href: "/dashboard/profile",
  title: "My Profile",
  text: "Update your name, photo, phone number and address.",
  icon: User,
};

const actionsByRole: Record<string, QuickAction[]> = {
  admin: [
    {
      href: "/dashboard/managers",
      title: "Manage Store Managers",
      text: "See every manager and activate or deactivate accounts.",
      icon: Users,
    },
    {
      href: "/dashboard/transactions",
      title: "Payment Transactions",
      text: "Review all payments and filter them by payment status.",
      icon: Receipt,
    },
    {
      href: "/shop",
      title: "View the Shop",
      text: "See the store front exactly as customers see it.",
      icon: ShoppingBag,
    },
    profileAction,
  ],
  manager: [
    {
      href: "/dashboard/add-product",
      title: "Add a Product",
      text: "List a new grocery item with a photo, price and stock.",
      icon: PackagePlus,
    },
    {
      href: "/dashboard/my-store",
      title: "My Store",
      text: "See, edit or remove the products of your store.",
      icon: Store,
    },
    {
      href: "/dashboard/manage-orders",
      title: "Manage Orders",
      text: "Confirm orders and update their delivery status.",
      icon: ClipboardList,
    },
    {
      href: "/dashboard/store-settings",
      title: "Store Settings",
      text: "Update your store name, address and contact number.",
      icon: Settings,
    },
    profileAction,
  ],
  customer: [
    {
      href: "/shop",
      title: "Start Shopping",
      text: "Browse fresh groceries from local stores.",
      icon: ShoppingBag,
    },
    {
      href: "/dashboard/cart",
      title: "My Cart",
      text: "Review the items you are about to order.",
      icon: ShoppingCart,
    },
    {
      href: "/dashboard/orders",
      title: "My Orders",
      text: "Track your orders and see your order history.",
      icon: ClipboardList,
    },
    profileAction,
  ],
};

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const role = String(user.role ?? "customer");
  const actions = actionsByRole[role] ?? actionsByRole.customer;
  const firstName = user.name.split(" ")[0];

  return (
    <>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle={`You are signed in as ${getRoleLabel(role)}.`}
      />

      {role === "admin" && <AdminOverview />}
      {role === "manager" && <ManagerOverview />}
      {role !== "admin" && role !== "manager" && <CustomerOverview />}

      <h2 className="mb-4 mt-10 text-lg font-bold text-gray-900">Quick actions</h2>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex flex-col rounded-2xl border border-green-100 bg-white p-6 transition hover:-translate-y-1 hover:border-green-300 hover:shadow-lg"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-700 text-white">
              <action.icon className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-gray-900">{action.title}</h3>
            <p className="mt-1 flex-1 text-sm text-gray-600">{action.text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-green-700">
              Open
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}