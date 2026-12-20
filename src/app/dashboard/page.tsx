import Link from "next/link";
import {
  ArrowRight,
  PackagePlus,
  Settings,
  ShoppingBag,
  Store,
  type LucideIcon,
} from "lucide-react";
import { requireUser } from "@/lib/session";
import { getRoleLabel } from "@/lib/roles";
import PageHeader from "@/components/dashboard/PageHeader";

type QuickAction = {
  href: string;
  title: string;
  text: string;
  icon: LucideIcon;
};

const actionsByRole: Record<string, QuickAction[]> = {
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
      href: "/dashboard/store-settings",
      title: "Store Settings",
      text: "Update your store name, address and contact number.",
      icon: Settings,
    },
  ],
  customer: [
    {
      href: "/shop",
      title: "Start Shopping",
      text: "Browse fresh groceries from local stores.",
      icon: ShoppingBag,
    },
  ],
  admin: [
    {
      href: "/shop",
      title: "View the Shop",
      text: "See the store front exactly as customers see it.",
      icon: ShoppingBag,
    },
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
            <h2 className="mt-4 text-lg font-bold text-gray-900">{action.title}</h2>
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