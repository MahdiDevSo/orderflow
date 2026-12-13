import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  CreditCard,
  ChartColumn,
  Bell,
} from "lucide-react";

export const navigation = [
  {
    title: "Overview",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Orders",
    href: "/orders",
    icon: ShoppingCart,
  },
  {
    title: "Products",
    href: "/products",
    icon: Package,
  },
  {
    title: "Payments",
    href: "/payments",
    icon: CreditCard,
  },
  {
    title: "Reports",
    href: "/reports",
    icon: ChartColumn,
  },
  {
    title: "Notifications",
    href: "/notifications",
    icon: Bell,
  },
] as const;
