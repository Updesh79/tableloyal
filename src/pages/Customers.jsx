
import { useEffect, useState } from "react";
import {
  Search,
  Users,
  UserPlus,
  Phone,
  CalendarDays,
  Eye,
  RefreshCw,
  CheckCircle,
  Gift,
  X,
  Clock,
  Ticket,
} from "lucide-react";

const API_URL = "https://tableloyal-backend-gawf.onrender.com/api/customers";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [checkingIn, setCheckingIn] = useState(null);
  const [message, setMessage] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [rewards, setRewards] = useState([]);
  const [rewardsLoading, setRewardsLoading] = useState(false);
  const [rewardsError, setRewardsError] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) throw new Error("Unable to fetch customers.");

      const data = await response.json();
      setCustomers(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleCheckIn = async (customer) => {
    if (checkingIn) return;

    try {
      setCheckingIn(customer._id);
      setMessage("");

      const response = await fetch(
        `${API_URL}/${customer._id}/check-in`,
        { method: "POST" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Check-in failed.");
      }

      setMessage(
        data.reward
          ? `${customer.name}: Visit recorded! A new reward has been generated.`
          : `${customer.name}: Visit recorded successfully!`
      );

      await fetchCustomers();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setCheckingIn(null);
    }
  };

  const openRewards = async (customer) => {
    setSelectedCustomer(customer);
    setRewards([]);
    setRewardsError("");

    try {
      setRewardsLoading(true);

      const response = await fetch(`${API_URL}/${customer._id}/rewards`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch rewards.");
      }

      setRewards(Array.isArray(data) ? data : data.rewards || []);
    } catch (err) {
      setRewardsError(err.message || "Unable to load rewards.");
    } finally {
      setRewardsLoading(false);
    }
  };

  const closeRewards = () => {
    setSelectedCustomer(null);
    setRewards([]);
    setRewardsError("");
  };

  const filteredCustomers = customers.filter((customer) => {
    const name = customer.name?.toLowerCase() || "";
    const phone = customer.phone || "";
    const searchText = search.toLowerCase();

    return name.includes(searchText) || phone.includes(searchText);
  });

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const newThisMonth = customers.filter((customer) => {
    const date = new Date(customer.createdAt);
    return (
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
    );
  }).length;

  const totalVisits = customers.reduce(
    (sum, customer) => sum + (customer.totalVisits || 0),
    0
  );

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatus = (visits) => {
    if (visits >= 5) return "VIP";
    if (visits >= 2) return "Regular";
    return "New";
  };

  return (
    <div className="min-h-screen bg-[#F7F0E5] p-5 md:p-9">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-sm text-[#927B69]">Restaurant Management</p>
            <h1 className="text-3xl font-bold mt-1">Customers</h1>
            <p className="text-sm text-[#927B69] mt-2">
              Manage customers and track restaurant visits.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchCustomers}
              disabled={loading}
              className="bg-white border border-[#E8DCCD] text-[#38251B] px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button
              onClick={() => (window.location.href = "/register")}
              className="bg-[#B85C38] text-white px-5 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold"
            >
              <UserPlus size={18} />
              Add Customer
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
          <div className="bg-white rounded-2xl p-5 border border-[#EDE3D8]">
            <div className="flex justify-between">
              <p className="text-sm text-[#927B69]">Total Customers</p>
              <Users className="text-[#B85C38]" size={21} />
            </div>
            <h2 className="text-3xl font-bold mt-3">
              {loading ? "..." : customers.length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#EDE3D8]">
            <p className="text-sm text-[#927B69]">Registered This Month</p>
            <h2 className="text-3xl font-bold mt-3">
              {loading ? "..." : newThisMonth}
            </h2>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#EDE3D8]">
            <p className="text-sm text-[#927B69]">Total Recorded Visits</p>
            <h2 className="text-3xl font-bold mt-3 text-[#B85C38]">
              {loading ? "..." : totalVisits}
            </h2>
          </div>
        </div>

        {message && (
          <div className="mb-5 bg-white border border-[#E8DCCD] rounded-xl p-4 text-sm font-medium text-[#72533E]">
            {message}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#EDE3D8] overflow-hidden">
          <div className="p-5 md:p-6 border-b border-[#EFE5DB]">
            <div className="flex flex-col lg:flex-row gap-4 justify-between">
              <div>
                <h2 className="font-bold text-lg">All Customers</h2>
                <p className="text-xs text-[#927B69] mt-1">
                  Showing {filteredCustomers.length} customers
                </p>
              </div>

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A08D7D]"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or phone..."
                  className="w-full sm:w-64 pl-10 pr-4 py-3 bg-[#FAF7F2] border border-[#E8DCCD] rounded-xl text-sm outline-none focus:border-[#B85C38]"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-[#FAF7F2]">
                <tr className="text-[11px] text-[#927B69]">
                  <th className="px-6 py-4">CUSTOMER</th>
                  <th className="px-6 py-4">JOINED DATE</th>
                  <th className="px-6 py-4">TOTAL VISITS</th>
                  <th className="px-6 py-4">LAST VISIT</th>
                  <th className="px-6 py-4">STATUS</th>
                  <th className="px-6 py-4">ACTION</th>
                </tr>
              </thead>

              <tbody>
                {loading && (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-sm text-[#927B69]">
                      Loading customers...
                    </td>
                  </tr>
                )}

                {!loading && error && (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-red-600">
                      {error}
                      <button onClick={fetchCustomers} className="block mx-auto mt-3 underline">
                        Try Again
                      </button>
                    </td>
                  </tr>
                )}

                {!loading && !error && filteredCustomers.map((customer) => {
                  const visits = customer.totalVisits || 0;
                  const status = getStatus(visits);

                  return (
                    <tr key={customer._id} className="border-t border-[#F1E9E0]">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-sm">{customer.name}</p>
                        <p className="text-xs text-[#927B69] mt-1 flex items-center gap-1">
                          <Phone size={12} />
                          +91 {customer.phone}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm text-[#806E60]">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {formatDate(customer.createdAt)}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="font-bold text-[#38251B]">{visits}</span>
                      </td>

                      <td className="px-6 py-4 text-sm text-[#806E60]">
                        {customer.lastVisitAt
                          ? formatDate(customer.lastVisitAt)
                          : "No visits yet"}
                      </td>

                      <td className="px-6 py-4">
                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                          status === "VIP"
                            ? "bg-[#F8E8C8] text-[#94651D]"
                            : status === "Regular"
                            ? "bg-[#E6EFE5] text-[#426C45]"
                            : "bg-[#E9E2D8] text-[#72533E]"
                        }`}>
                          {status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCheckIn(customer)}
                            disabled={checkingIn !== null}
                            className="bg-[#B85C38] hover:bg-[#984729] disabled:opacity-50 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                          >
                            {checkingIn === customer._id ? (
                              <RefreshCw size={14} />
                            ) : (
                              <CheckCircle size={14} />
                            )}
                            {checkingIn === customer._id ? "Saving..." : "Check-in"}
                          </button>

                          <button
                            onClick={() => openRewards(customer)}
                            className="p-2 rounded-lg hover:bg-[#F8E8C8] text-[#B85C38]"
                            title="View rewards"
                          >
                            <Gift size={18} />
                          </button>

                          <button
                            onClick={() => alert(
                              `Customer: ${customer.name}\nPhone: ${customer.phone}\nDOB: ${formatDate(customer.dob)}\nAnniversary: ${formatDate(customer.anniversary)}\nTotal Visits: ${visits}\nLast Visit: ${formatDate(customer.lastVisitAt)}`
                            )}
                            className="p-2 rounded-lg hover:bg-[#F7F0E5] text-[#927B69]"
                            title="View customer"
                          >
                            <Eye size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {!loading && !error && filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-sm text-[#927B69]">
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-center text-xs text-[#A08D7D] py-7">
          © 2026 TableLoyal. Customer Management System.
        </p>
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-xl max-h-[85vh] overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[#EFE5DB]">
              <div>
                <p className="text-xs text-[#927B69]">Customer Rewards</p>
                <h2 className="text-xl font-bold text-[#38251B]">
                  {selectedCustomer.name}
                </h2>
              </div>
              <button
                onClick={closeRewards}
                className="p-2 rounded-lg hover:bg-[#F7F0E5] text-[#806E60]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto max-h-[65vh]">
              {rewardsLoading && (
                <div className="text-center py-12 text-sm text-[#927B69]">
                  <RefreshCw className="animate-spin mx-auto mb-3" size={24} />
                  Loading rewards...
                </div>
              )}

              {!rewardsLoading && rewardsError && (
                <div className="text-center py-10 text-sm text-red-600">
                  {rewardsError}
                </div>
              )}

              {!rewardsLoading && !rewardsError && rewards.length === 0 && (
                <div className="text-center py-12">
                  <Gift size={36} className="mx-auto text-[#BDA895] mb-3" />
                  <h3 className="font-semibold text-[#38251B]">No rewards yet</h3>
                  <p className="text-sm text-[#927B69] mt-1">
                    Rewards will appear here when this customer reaches a visit milestone.
                  </p>
                </div>
              )}

              {!rewardsLoading && !rewardsError && rewards.length > 0 && (
                <div className="space-y-3">
                  {rewards.map((reward) => (
                    <div
                      key={reward._id}
                      className="border border-[#EDE3D8] rounded-xl p-4 bg-[#FFFCF8]"
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div>
                          <h3 className="font-bold text-[#38251B]">
                            {reward.title}
                          </h3>
                          <p className="text-xs text-[#927B69] mt-1">
                            Milestone: {reward.milestone} visits
                          </p>
                        </div>

                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          reward.status === "Active"
                            ? "bg-[#E6EFE5] text-[#426C45]"
                            : reward.status === "Redeemed"
                            ? "bg-[#E9E2D8] text-[#72533E]"
                            : "bg-red-100 text-red-700"
                        }`}>
                          {reward.status}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
                        <div>
                          <p className="text-xl font-bold text-[#B85C38]">
                            {reward.type === "Percentage"
                              ? `${reward.discount}% OFF`
                              : `₹${reward.discount} OFF`}
                          </p>
                          <p className="text-xs text-[#927B69] mt-1 flex items-center gap-1">
                            <Clock size={12} />
                            Expires: {formatDate(reward.expiry)}
                          </p>
                        </div>

                        <div className="bg-[#F7F0E5] border border-dashed border-[#D9C5B3] rounded-lg px-3 py-2">
                          <p className="text-[10px] text-[#927B69] mb-1">COUPON CODE</p>
                          <p className="font-bold tracking-wider text-sm text-[#38251B] flex items-center gap-2">
                            <Ticket size={14} />
                            {reward.code}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
