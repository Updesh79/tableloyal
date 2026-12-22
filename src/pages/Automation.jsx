
import { useEffect, useState } from "react";
import {
  RefreshCw, Play, Cake, Heart, UserRoundX, Gift,
  Ticket, Clock, CheckCircle, AlertCircle, Search,
  ShieldCheck, X, MessageCircle
} from "lucide-react";

const API_URL = "https://tableloyal-backend-gawf.onrender.com/api/automations";

export default function Automation() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [redeemedCoupon, setRedeemedCoupon] = useState(null);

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
      if (!response.ok) throw new Error(data.message || "Automation failed.");

      setMessage(data.message);
      await fetchOffers();
    } catch (err) {
      setError(err.message);
    } finally {
      setRunning(false);
    }
  };

  const redeemCoupon = async (e) => {
    e.preventDefault();

    if (!code.trim()) {
      setError("Please enter a coupon code.");
      return;
    }

    try {
      setRedeeming(true);
      setError("");
      setMessage("");
      setRedeemedCoupon(null);

      const response = await fetch(`${API_URL}/redeem`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim().toUpperCase() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Coupon redemption failed.");
      }

      setRedeemedCoupon(data.coupon);
      setMessage(data.message);
      setCode("");
      await fetchOffers();
    } catch (err) {
      setError(err.message);
    } finally {
      setRedeeming(false);
    }
  };

  // Free WhatsApp click-to-chat
  const openWhatsApp = (offer) => {
    const customer = offer.customer;

    if (!customer?.marketingConsent) {
      setError("WhatsApp marketing consent is required for this customer.");
      return;
    }

    if (!customer?.phone) {
      setError("Customer phone number is not available.");
      return;
    }

    let phone = String(customer.phone).replace(/\D/g, "");

    // Add India's country code if a 10-digit number is stored
    if (phone.length === 10) {
      phone = `91${phone}`;
    } else if (phone.startsWith("0") && phone.length === 11) {
      phone = `91${phone.slice(1)}`;
    }

    if (phone.length < 11 || phone.length > 15) {
      setError("Customer phone number is invalid.");
      return;
    }

    const discount =
      offer.type === "Fixed Amount"
        ? `₹${offer.discount}`
        : `${offer.discount}%`;

    const campaignName = {
      Birthday: "Birthday",
      Anniversary: "Anniversary",
      Inactive: "Special comeback",
    }[offer.automationType] || "Special";

    const expiry = new Date(offer.expiry).toLocaleDateString("en-IN");

    const whatsappMessage =
      `Hi ${customer.name || "there"}! 🎉\n\n` +
      `Food Corner has a ${campaignName} offer for you!\n\n` +
      `Your coupon code: ${offer.code}\n` +
      `Discount: ${discount} OFF\n` +
      `Valid until: ${expiry}\n\n` +
      `Visit us and enjoy your special reward!\n\n` +
      `Thank you,\nFood Corner`;

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(whatsappMessage)}`;

    window.open(url, "_blank", "noopener,noreferrer");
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
    (offer) => offer.status === "Active" && new Date(offer.expiry) >= new Date()
  ).length;

  const redeemedCount = offers.filter(
    (offer) => offer.status === "Redeemed"
  ).length;

  const expiredCount = offers.filter(
    (offer) => offer.status === "Expired" || new Date(offer.expiry) < new Date()
  ).length;

  const getStatusStyle = (status) => {
    if (status === "Redeemed") return "bg-blue-100 text-blue-700";
    if (status === "Expired") return "bg-red-100 text-red-700";
    return "bg-green-100 text-green-700";
  };

  return (
    <div className="min-h-screen bg-[#F7F0E5] p-5 pt-20 md:p-8 md:pt-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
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
              <RefreshCw size={16} /> Refresh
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
            <CheckCircle size={18} /> {message}
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} /> {error}
            <button onClick={() => setError("")} className="ml-auto">
              <X size={16} />
            </button>
          </div>
        )}

        {/* Coupon Redemption */}
        <div className="mb-8 grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F7E8DF] text-[#B85C38]">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#241812]">
                  Redeem Customer Coupon
                </h2>
                <p className="text-sm text-[#806D60]">
                  Validate and redeem a generated coupon.
                </p>
              </div>
            </div>

            <form onSubmit={redeemCoupon}>
              <label className="mb-2 block text-sm font-semibold text-[#38251B]">
                Enter Coupon Code
              </label>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. BDAY-AB12CD34"
                  className="min-w-0 flex-1 rounded-xl border border-[#E5D7C7] bg-[#FFFCF8] px-4 py-3 text-sm font-bold uppercase outline-none focus:border-[#B85C38]"
                />

                <button
                  type="submit"
                  disabled={redeeming}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#B85C38] px-5 py-3 text-sm font-bold text-white hover:bg-[#98482C] disabled:opacity-60"
                >
                  <Search size={17} />
                  {redeeming ? "Checking..." : "Redeem"}
                </button>
              </div>
            </form>

            <p className="mt-4 text-xs text-[#806D60]">
              Each valid coupon can only be redeemed once.
            </p>
          </div>

          <div className="flex min-h-48 items-center rounded-2xl bg-[#241812] p-6 text-white shadow-sm">
            {redeemedCoupon ? (
              <div className="w-full">
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-green-300">
                    <CheckCircle size={19} /> Redemption Successful
                  </span>
                  <button onClick={() => setRedeemedCoupon(null)}>
                    <X size={18} />
                  </button>
                </div>
                <h3 className="text-xl font-bold">
                  {redeemedCoupon.customer?.name || "Customer"}
                </h3>
                <p className="mt-1 text-sm text-white/60">
                  {redeemedCoupon.customer?.phone || "—"}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                  <div>
                    <p className="text-xs text-white/60">Coupon</p>
                    <p className="font-bold">{redeemedCoupon.code}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/60">Discount</p>
                    <p className="text-xl font-bold text-green-300">
                      {redeemedCoupon.type === "Fixed Amount"
                        ? `₹${redeemedCoupon.discount}`
                        : `${redeemedCoupon.discount}%`}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <Gift size={32} className="mb-4 text-[#E9A080]" />
                <h3 className="text-xl font-bold">Coupon Verification</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-white/65">
                  Enter a customer's coupon code to verify its validity and record redemption.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Statistics */}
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

        {/* Campaigns */}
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
                <h3 className="font-bold text-[#241812]">{campaign.name}</h3>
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

        {/* Coupons Table */}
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
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-[#FFFCF8] text-xs uppercase tracking-wider text-[#A18B7C]">
                  <tr>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Campaign</th>
                    <th className="px-5 py-4">Coupon</th>
                    <th className="px-5 py-4">Discount</th>
                    <th className="px-5 py-4">Expiry</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">WhatsApp</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0E7DC]">
                  {offers.map((offer) => {
                    const expired =
                      new Date(offer.expiry) < new Date() &&
                      offer.status !== "Redeemed";

                    const status = expired ? "Expired" : offer.status;
                    const canShare =
                      status === "Active" &&
                      Boolean(offer.customer?.phone) &&
                      offer.customer?.marketingConsent === true;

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
                          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(status)}`}>
                            {status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            onClick={() => openWhatsApp(offer)}
                            disabled={!canShare}
                            title={
                              !offer.customer?.marketingConsent
                                ? "Customer marketing consent required"
                                : !offer.customer?.phone
                                  ? "Phone number unavailable"
                                  : status !== "Active"
                                    ? "Only active coupons can be shared"
                                    : "Open WhatsApp"
                            }
                            className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#25D366] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1DA851] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
                          >
                            <MessageCircle size={16} />
                            WhatsApp
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="mt-4 text-xs text-[#806D60]">
          WhatsApp messages are opened as drafts. The restaurant owner must
          manually send them. Only contact customers who have consented to
          receive marketing messages.
        </p>
      </div>
    </div>
  );
}
