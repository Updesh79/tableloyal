
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  QrCode,
  Gift,
  Settings,
  Bell,
  UserPlus,
  Repeat,
  Coffee,
  ArrowUpRight,
  RefreshCw,
  TrendingUp,
  CalendarDays,
  CheckCircle,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import Registration from "./pages/Registration";
import Customers from "./pages/Customers";
import QRCodePage from "./pages/QRCodePage";
import Offers from "./pages/Offers";
import Automation from "./pages/Automation";

const API_URL = "https://tableloyal-backend-gawf.onrender.com/api/customers";

function Sidebar({ currentPath }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigation = [
    { label: "Dashboard", path: "/", icon: LayoutDashboard },
    { label: "Customers", path: "/customers", icon: Users },
    { label: "QR Registration", path: "/qr-code", icon: QrCode },
    { label: "Offers & Coupons", path: "/offers", icon: Gift },
    { label: "Automation Center", path: "/automation", icon: RefreshCw },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#241812] text-white">
      <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B85C38]">
          <Coffee size={23} />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">TableLoyal</h1>
          <p className="text-xs text-[#C5A995]">Restaurant CRM</p>
        </div>
      </div>

      <div className="px-4 pt-7">
        <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.2em] text-[#A98B77]">
          MAIN MENU
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active =
              item.path === "/"
                ? currentPath === "/"
                : currentPath.startsWith(item.path);

            return (
              <a
                key={item.path}
                href={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[#B85C38] text-white shadow-lg"
                    : "text-[#D6C6B9] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.label}
                {active && <ArrowUpRight size={15} className="ml-auto" />}
              </a>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D6A65D] font-bold text-[#241812]">
            FC
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Food Corner</p>
            <p className="text-xs text-[#BCA797]">Restaurant Admin</p>
          </div>
        </div>
        <p className="px-2 text-xs text-[#A98B77]">TableLoyal Admin Panel</p>
      </div>
    </div>
  );

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-lg bg-[#241812] p-2 text-white shadow-lg md:hidden"
      >
        <Menu size={22} />
      </button>

      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 md:block">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div className="relative h-full w-72">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-lg bg-white/10 p-2 text-white"
            >
              <X size={20} />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

function Dashboard() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Unable to load customer data.");

      const data = await response.json();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const thisMonth = new Date();
  const newCustomers = customers.filter((customer) => {
    const date = new Date(customer.createdAt);
    return (
      date.getMonth() === thisMonth.getMonth() &&
      date.getFullYear() === thisMonth.getFullYear()
    );
  });

  const repeatCustomers = customers.filter(
    (customer) => (customer.totalVisits || 0) >= 2
  );

  const totalVisits = customers.reduce(
    (total, customer) => total + (customer.totalVisits || 0),
    0
  );

  const recentCustomers = [...customers]
    .sort(
      (a, b) =>
        new Date(b.lastVisitAt || b.createdAt) -
        new Date(a.lastVisitAt || a.createdAt)
    )
    .slice(0, 6);

  const stats = [
    {
      title: "Total Customers",
      value: customers.length,
      icon: Users,
      color: "bg-[#F7E8DF] text-[#B85C38]",
      note: "Registered customers",
    },
    {
      title: "New Registrations",
      value: newCustomers.length,
      icon: UserPlus,
      color: "bg-[#F8EFD9] text-[#B88B36]",
      note: "This month",
    },
    {
      title: "Repeat Customers",
      value: repeatCustomers.length,
      icon: Repeat,
      color: "bg-[#E8F3E9] text-[#397344]",
      note: "Visited 2 or more times",
    },
    {
      title: "Total Visits",
      value: totalVisits,
      icon: Coffee,
      color: "bg-[#EFE8E1] text-[#806D60]",
      note: "Recorded check-ins",
    },
  ];

  const getStatus = (visits) => {
    if (visits >= 5) return "VIP";
    if (visits >= 2) return "Regular";
    return "New";
  };

  const getStatusStyle = (status) => {
    if (status === "VIP") return "bg-[#F8EFD9] text-[#9A7027]";
    if (status === "Regular") return "bg-[#E8F3E9] text-[#397344]";
    return "bg-[#F1ECE7] text-[#806D60]";
  };

  return (
    <div className="min-h-screen bg-[#F7F0E5] p-5 pt-20 md:p-8 md:pt-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[#B85C38]">
              RESTAURANT OVERVIEW
            </p>
            <h1 className="text-3xl font-bold text-[#241812]">
              Dashboard
            </h1>
            <p className="mt-2 text-sm text-[#806D60]">
              Welcome back! Here's what's happening at Food Corner.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchCustomers}
              className="flex items-center gap-2 rounded-xl border border-[#E5D7C7] bg-white px-4 py-3 text-sm font-semibold text-[#38251B] hover:bg-[#FFFCF8]"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
            <div className="hidden h-11 w-11 items-center justify-center rounded-full bg-[#241812] text-white sm:flex">
              <Bell size={19} />
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              onClick={fetchCustomers}
              className="ml-3 font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className="rounded-2xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                    <Icon size={22} />
                  </div>
                  <TrendingUp size={18} className="text-[#B9A899]" />
                </div>
                <p className="text-sm font-medium text-[#806D60]">
                  {stat.title}
                </p>
                <h2 className="mt-1 text-3xl font-bold text-[#241812]">
                  {loading ? "—" : stat.value}
                </h2>
                <p className="mt-2 text-xs text-[#A18B7C]">{stat.note}</p>
              </div>
            );
          })}
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E7DC] p-5">
              <div>
                <h2 className="text-lg font-bold text-[#241812]">
                  Recent Customers
                </h2>
                <p className="mt-1 text-sm text-[#806D60]">
                  Latest customer activity
                </p>
              </div>
              <a
                href="/customers"
                className="text-sm font-semibold text-[#B85C38] hover:underline"
              >
                View all
              </a>
            </div>

            {loading ? (
              <div className="p-10 text-center text-sm text-[#806D60]">
                Loading customers...
              </div>
            ) : recentCustomers.length === 0 ? (
              <div className="p-10 text-center">
                <Users className="mx-auto mb-3 text-[#B85C38]" size={35} />
                <p className="font-semibold text-[#38251B]">
                  No customers yet
                </p>
                <p className="mt-1 text-sm text-[#806D60]">
                  Customers registered through your QR code will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left">
                  <thead className="bg-[#FFFCF8] text-xs uppercase tracking-wider text-[#A18B7C]">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Customer</th>
                      <th className="px-5 py-4 font-semibold">Phone</th>
                      <th className="px-5 py-4 font-semibold">Visits</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E7DC]">
                    {recentCustomers.map((customer) => {
                      const status = getStatus(customer.totalVisits || 0);
                      return (
                        <tr key={customer._id} className="hover:bg-[#FFFCF8]">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7E8DF] text-sm font-bold text-[#B85C38]">
                                {customer.name?.charAt(0)?.toUpperCase() || "C"}
                              </div>
                              <span className="font-semibold text-[#38251B]">
                                {customer.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-sm text-[#806D60]">
                            {customer.phone}
                          </td>
                          <td className="px-5 py-4 text-sm font-semibold text-[#38251B]">
                            {customer.totalVisits || 0}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(status)}`}>
                              {status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-[#241812]">
              Quick Actions
            </h2>
            <p className="mt-1 text-sm text-[#806D60]">
              Manage your restaurant easily.
            </p>

            <div className="mt-5 space-y-3">
              <a
                href="/qr-code"
                className="flex items-center gap-3 rounded-xl border border-[#F0E7DC] p-4 transition hover:border-[#B85C38] hover:bg-[#FFFCF8]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7E8DF] text-[#B85C38]">
                  <QrCode size={20} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#38251B]">
                    QR Registration
                  </p>
                  <p className="text-xs text-[#806D60]">
                    Open registration QR
                  </p>
                </div>
                <ArrowUpRight size={17} className="text-[#B85C38]" />
              </a>

              <a
                href="/customers"
                className="flex items-center gap-3 rounded-xl border border-[#F0E7DC] p-4 transition hover:border-[#B85C38] hover:bg-[#FFFCF8]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8EFD9] text-[#B88B36]">
                  <Users size={20} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#38251B]">
                    Manage Customers
                  </p>
                  <p className="text-xs text-[#806D60]">
                    View customer database
                  </p>
                </div>
                <ArrowUpRight size={17} className="text-[#B85C38]" />
              </a>

              <a
                href="/offers"
                className="flex items-center gap-3 rounded-xl border border-[#F0E7DC] p-4 transition hover:border-[#B85C38] hover:bg-[#FFFCF8]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F3E9] text-[#397344]">
                  <Gift size={20} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#38251B]">
                    Create an Offer
                  </p>
                  <p className="text-xs text-[#806D60]">
                    Manage coupons and rewards
                  </p>
                </div>
                <ArrowUpRight size={17} className="text-[#B85C38]" />
              </a>
            </div>

            <div className="mt-5 rounded-xl bg-[#241812] p-4 text-white">
              <div className="mb-2 flex items-center gap-2 text-[#D6A65D]">
                <CheckCircle size={17} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Customer Loyalty
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#E6D8CC]">
                Keep track of customer visits and reward your regular visitors.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-xl bg-white px-5 py-4 text-xs text-[#806D60] shadow-sm">
          <span>TableLoyal · Food Corner</span>
          <span className="flex items-center gap-1">
            <CalendarDays size={14} />
            Restaurant Dashboard
          </span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const path = window.location.pathname;

  if (path === "/register") {
    return <Registration />;
  }

  return (
    <>
      <Sidebar currentPath={path} />
      <main className="min-h-screen md:ml-64">
        {path === "/customers" && <Customers />}
        {path === "/qr-code" && <QRCodePage />}
        {path === "/offers" && <Offers />}
        {path === "/automation" && <Automation />}
        {path === "/" && <Dashboard />}
        {!["/", "/customers", "/qr-code", "/offers", "/automation"].includes(path) && (
  <Dashboard />
)}
      </main>
    </>
  );
}
