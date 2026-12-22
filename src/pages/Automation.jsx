
import { useEffect, useState } from "react";
import {
  RefreshCw,
  Play,
  Cake,
  Heart,
  UserRoundX,
  Gift,
  Ticket,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const API_URL =
  "https://tableloyal-backend-gawf.onrender.com/api/automations";

export default function Automation() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchOffers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Unable to load automation data.");

      const data = await response.json();
      setOffers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const runAutomation = async () => {
    try {
      setRunning(true);
      setMessage("");
      setError("");

      const response = await fetch(`${API_URL}/run`, {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Automation failed.");
      }

      setMessage(data.message);
      await fetchOffers();
    } catch (err) {
      setError(err.message);
    } finally {
      setRunning(false);
    }
  };

  const campaigns = [
    {
      name: "Birthday Campaign",
      type: "Birthday",
      description: "Automatically reward customers on their birthday.",
      discount: "10% OFF",
      icon: Cake,
      color: "bg-pink-100 text-pink-700",
    },
    {
      name: "Anniversary Campaign",
      type: "Anniversary",
      description: "Send special anniversary rewards to customers.",
      discount: "15% OFF",
      icon: Heart,
      color: "bg-orange-100 text-orange-700",
    },
    {
      name: "Win Back Campaign",
      type: "Inactive",
      description: "Bring back customers who have not visited for 30 days.",
      discount: "10% OFF",
      icon: UserRoundX,
      color: "bg-blue-100 text-blue-700",
    },
  ];

  const activeCount = offers.filter(
    (offer) => offer.status === "Active" &&
    new Date(offer.expiry) >= new Date()
  ).length;

  const redeemedCount = offers.filter(
    (offer) => offer.status === "Redeemed"
  ).length;

  const expiredCount = offers.filter(
    (offer) =>
      offer.status === "Expired" ||
      new Date(offer.expiry) < new Date()
  ).length;

  const getStatusStyle = (status, expiry) => {
    if (status === "Redeemed") {
      return "bg-blue-100 text-blue-700";
    }

    if (status === "Expired" || new Date(expiry) < new Date()) {
      return "bg-red-100 text-red-700";
    }

    return "bg-green-100 text-green-700";
  };

  return (
    <div className="min-h-screen bg-[#F7F0E5] p-5 pt-20 md:p-8 md:pt-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[#B85C38]">
              SMART CUSTOMER ENGAGEMENT
            </p>
            <h1 className="text-3xl font-bold text-[#241812]">
              Automation Center
            </h1>
            <p className="mt-2 text-sm text-[#806D60]">
              Manage automated campaigns and customer rewards.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchOffers}
              className="flex items-center gap-2 rounded-xl border border-[#E5D7C7] bg-white px-4 py-3 text-sm font-semibold text-[#38251B]"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={runAutomation}
              disabled={running}
              className="flex items-center gap-2 rounded-xl bg-[#B85C38] px-4 py-3 text-sm font-semibold text-white hover:bg-[#98482C] disabled:opacity-60"
            >
              <Play size={16} />
              {running ? "Running..." : "Run Automation"}
            </button>
          </div>
        </div>

        {message && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle size={18} />
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <div className="mb-8 grid gap-5 sm:grid-cols-3">
          {[
            { label: "Active Coupons", value: activeCount, icon: Ticket },
            { label: "Redeemed Coupons", value: redeemedCount, icon: CheckCircle },
            { label: "Expired Coupons", value: expiredCount, icon: Clock },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.label} className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F7E8DF] text-[#B85C38]">
                  <Icon size={21} />
                </div>
                <p className="text-sm text-[#806D60]">{item.label}</p>
                <h2 className="mt-1 text-3xl font-bold text-[#241812]">
                  {loading ? "—" : item.value}
                </h2>
              </div>
            );
          })}
        </div>

        <h2 className="mb-4 text-xl font-bold text-[#241812]">
          Automated Campaigns
        </h2>

        <div className="mb-8 grid gap-5 lg:grid-cols-3">
          {campaigns.map((campaign) => {
            const Icon = campaign.icon;

            return (
              <div key={campaign.type} className="rounded-2xl bg-white p-5 shadow-sm">
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${campaign.color}`}>
                  <Icon size={23} />
                </div>

                <h3 className="font-bold text-[#241812]">
                  {campaign.name}
                </h3>

                <p className="mt-2 min-h-10 text-sm text-[#806D60]">
                  {campaign.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[#F0E7DC] pt-4">
                  <span className="text-xs font-semibold text-[#806D60]">
                    Default reward
                  </span>
                  <span className="rounded-full bg-[#E8F3E9] px-3 py-1.5 text-xs font-bold text-[#397344]">
                    {campaign.discount}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="border-b border-[#F0E7DC] p-5">
            <h2 className="text-lg font-bold text-[#241812]">
              Generated Automated Coupons
            </h2>
            <p className="mt-1 text-sm text-[#806D60]">
              Coupons generated for your customers.
            </p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-[#806D60]">
              Loading coupons...
            </div>
          ) : offers.length === 0 ? (
            <div className="p-12 text-center">
              <Gift size={38} className="mx-auto mb-3 text-[#B85C38]" />
              <p className="font-semibold text-[#38251B]">
                No automated coupons yet
              </p>
              <p className="mt-1 text-sm text-[#806D60]">
                Coupons will appear here when campaign conditions are met.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-[#FFFCF8] text-xs uppercase tracking-wider text-[#A18B7C]">
                  <tr>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Campaign</th>
                    <th className="px-5 py-4">Coupon</th>
                    <th className="px-5 py-4">Discount</th>
                    <th className="px-5 py-4">Expiry</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0E7DC]">
                  {offers.map((offer) => {
                    const expired =
                      new Date(offer.expiry) < new Date();

                    const status = expired ? "Expired" : offer.status;

                    return (
                      <tr key={offer._id} className="hover:bg-[#FFFCF8]">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#38251B]">
                            {offer.customer?.name || "Customer"}
                          </p>
                          <p className="text-xs text-[#806D60]">
                            {offer.customer?.phone || "—"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#38251B]">
                          {offer.automationType}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-lg bg-[#F7E8DF] px-3 py-2 text-xs font-bold text-[#B85C38]">
                            {offer.code}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-[#38251B]">
                          {offer.type === "Fixed Amount"
                            ? `₹${offer.discount}`
                            : `${offer.discount}%`}
                        </td>

                        <td className="px-5 py-4 text-sm text-[#806D60]">
                          {new Date(offer.expiry).toLocaleDateString("en-IN")}
                        </td>

                        <td className="px-5 py-4">
                          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(status, offer.expiry)}`}>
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

      </div>
    </div>
  );
}
