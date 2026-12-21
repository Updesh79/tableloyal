
import { useEffect, useState } from "react";
import {
  Gift,
  Plus,
  Tag,
  CalendarDays,
  ToggleLeft,
  ToggleRight,
  Trash2,
  X,
  Percent,
  Ticket,
  Pencil,
  Search,
  RefreshCw,
} from "lucide-react";

const API = "https://tableloyal-backend-gawf.onrender.com/api/offers";

const emptyForm = {
  title: "",
  code: "",
  discount: "",
  type: "Percentage",
  expiry: "",
};

const getDate = (date) => {
  if (!date) return "";

  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return "";

  return d.toISOString().slice(0, 10);
};

const readResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";

  const data = contentType.includes("application/json")
    ? await response.json()
    : {};

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed (${response.status}).`
    );
  }

  return data;
};

function isExpired(date) {
  if (!date) return false;

  const expiry = new Date(`${getDate(date)}T23:59:59`);

  return !Number.isNaN(expiry.getTime()) && expiry < new Date();
}

export default function Offers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchOffers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API);
      const data = await readResponse(response);

      setOffers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load offers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const activeCount = offers.filter(
    (offer) => offer.active && !isExpired(offer.expiry)
  ).length;

  const inactiveCount = offers.length - activeCount;

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setShowForm(true);
  };

  const openEdit = (offer) => {
    setForm({
      title: offer.title || "",
      code: offer.code || "",
      discount: String(offer.discount ?? ""),
      type: offer.type || "Percentage",
      expiry: getDate(offer.expiry),
    });

    setEditingId(offer._id);
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const title = form.title.trim();
    const code = form.code.trim().toUpperCase();
    const amount = Number(form.discount);

    if (!title || !code) {
      setError("Please enter offer name and coupon code.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid discount amount.");
      return;
    }

    if (form.type === "Percentage" && amount > 100) {
      setError("Percentage discount cannot exceed 100.");
      return;
    }

    if (!form.expiry) {
      setError("Please select an expiry date.");
      return;
    }

    if (isExpired(form.expiry)) {
      setError("Expiry date cannot be in the past.");
      return;
    }

    const payload = {
      title,
      code,
      discount: amount,
      type: form.type,
      expiry: form.expiry,
    };

    try {
      setSaving(true);
      setError("");

      const existingOffer = offers.find(
        (offer) => offer._id === editingId
      );

      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            editingId
              ? {
                  ...payload,
                  active: existingOffer?.active ?? true,
                }
              : payload
          ),
        }
      );

      await readResponse(response);

      closeForm();
      await fetchOffers();
    } catch (err) {
      setError(err.message || "Unable to save offer.");
    } finally {
      setSaving(false);
    }
  };

  const toggleOffer = async (offer) => {
    if (isExpired(offer.expiry)) {
      setError("Expired offers cannot be activated.");
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API}/${offer._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: offer.title,
          code: offer.code,
          discount: offer.discount,
          type: offer.type,
          expiry: getDate(offer.expiry),
          active: !offer.active,
        }),
      });

      await readResponse(response);
      await fetchOffers();
    } catch (err) {
      setError(err.message || "Unable to update offer.");
    }
  };

  const deleteOffer = async (id) => {
    if (!window.confirm("Are you sure you want to delete this offer?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
      });

      await readResponse(response);

      setOffers((previous) =>
        previous.filter((offer) => offer._id !== id)
      );
    } catch (err) {
      setError(err.message || "Unable to delete offer.");
    }
  };

  const filteredOffers = offers.filter((offer) =>
    `${offer.title || ""} ${offer.code || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F7F0E5] p-5 pt-20 md:p-8 md:pt-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[#B85C38]">
              MARKETING & REWARDS
            </p>

            <h1 className="text-3xl font-bold text-[#241812]">
              Offers & Coupons
            </h1>

            <p className="mt-2 text-sm text-[#806D60]">
              Create and manage restaurant promotional offers.
            </p>
          </div>

          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-xl bg-[#B85C38] px-5 py-3 font-semibold text-white hover:bg-[#98472B]"
          >
            <Plus size={19} />
            Create Offer
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span>{error}</span>

            <button
              onClick={() => setError("")}
              className="font-bold"
              aria-label="Close error"
            >
              <X size={18} />
            </button>
          </div>
        )}

        <div className="mb-7 grid gap-5 sm:grid-cols-3">
          {[
            {
              label: "Total Offers",
              value: offers.length,
              icon: Gift,
              color: "bg-[#F7E8DF] text-[#B85C38]",
            },
            {
              label: "Active Offers",
              value: activeCount,
              icon: Tag,
              color: "bg-[#E8F3E9] text-[#397344]",
            },
            {
              label: "Inactive / Expired",
              value: inactiveCount,
              icon: Ticket,
              color: "bg-[#EFE8E1] text-[#806D60]",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl bg-white p-5 shadow-sm"
              >
                <div
                  className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                >
                  <Icon size={22} />
                </div>

                <p className="text-sm text-[#806D60]">
                  {item.label}
                </p>

                <h2 className="mt-1 text-3xl font-bold text-[#241812]">
                  {loading ? "—" : item.value}
                </h2>
              </div>
            );
          })}
        </div>

        {showForm && (
          <div className="mb-7 rounded-2xl border border-[#E9DCCB] bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#241812]">
                  {editingId ? "Edit Offer" : "Create New Offer"}
                </h2>

                <p className="mt-1 text-sm text-[#806D60]">
                  Enter your coupon details.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid gap-5 md:grid-cols-2"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#38251B]">
                  Offer Name
                </label>

                <input
                  required
                  maxLength={100}
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Summer Special"
                  className="w-full rounded-xl border border-[#E9DCCB] px-4 py-3 outline-none focus:border-[#B85C38]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#38251B]">
                  Coupon Code
                </label>

                <input
                  required
                  maxLength={30}
                  value={form.code}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="SUMMER20"
                  className="w-full rounded-xl border border-[#E9DCCB] px-4 py-3 uppercase outline-none focus:border-[#B85C38]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#38251B]">
                  Discount Value
                </label>

                <input
                  required
                  min="1"
                  max={form.type === "Percentage" ? "100" : undefined}
                  type="number"
                  value={form.discount}
                  onChange={(e) =>
                    setForm({ ...form, discount: e.target.value })
                  }
                  placeholder="Enter discount"
                  className="w-full rounded-xl border border-[#E9DCCB] px-4 py-3 outline-none focus:border-[#B85C38]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#38251B]">
                  Discount Type
                </label>

                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9DCCB] bg-white px-4 py-3 outline-none focus:border-[#B85C38]"
                >
                  <option>Percentage</option>
                  <option>Fixed Amount</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#38251B]">
                  Expiry Date
                </label>

                <input
                  required
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={form.expiry}
                  onChange={(e) =>
                    setForm({ ...form, expiry: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9DCCB] px-4 py-3 outline-none focus:border-[#B85C38]"
                />
              </div>

              <div className="flex items-end gap-3">
                <button
                  disabled={saving}
                  type="submit"
                  className="flex-1 rounded-xl bg-[#241812] px-5 py-3 font-semibold text-white hover:bg-[#38251B] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Offer"
                    : "Save Offer"}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-[#E9DCCB] px-5 py-3 font-semibold text-[#806D60]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0E7DC] p-5">
            <div>
              <h2 className="text-lg font-bold text-[#241812]">
                All Offers
              </h2>

              <p className="mt-1 text-sm text-[#806D60]">
                Your saved coupons and promotions.
              </p>
            </div>

            <div className="flex gap-2">
              <div className="relative w-full sm:w-64">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A18B7C]"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search offers..."
                  className="w-full rounded-xl border border-[#E9DCCB] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#B85C38]"
                />
              </div>

              <button
                onClick={fetchOffers}
                disabled={loading}
                className="rounded-xl border border-[#E9DCCB] px-3 text-[#806D60] hover:bg-[#FFFCF8] disabled:opacity-50"
                title="Refresh"
              >
                <RefreshCw size={17} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-[#806D60]">
              Loading offers...
            </div>
          ) : filteredOffers.length === 0 ? (
            <div className="p-12 text-center">
              <Gift
                className="mx-auto mb-3 text-[#B85C38]"
                size={36}
              />

              <p className="font-semibold text-[#38251B]">
                No offers found
              </p>

              <p className="mt-1 text-sm text-[#806D60]">
                Create your first offer to get started.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F0E7DC]">
              {filteredOffers.map((offer) => {
                const expired = isExpired(offer.expiry);
                const enabled = offer.active && !expired;

                return (
                  <div
                    key={offer._id}
                    className="flex flex-wrap items-center justify-between gap-5 p-5 hover:bg-[#FFFCF8]"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F7E8DF] text-[#B85C38]">
                        <Percent size={23} />
                      </div>

                      <div>
                        <h3 className="font-bold text-[#241812]">
                          {offer.title}
                        </h3>

                        <p className="mt-1 text-sm font-bold tracking-wider text-[#B85C38]">
                          {offer.code}
                        </p>

                        <p className="mt-1 flex items-center gap-1 text-xs text-[#806D60]">
                          <CalendarDays size={13} />
                          Expires: {getDate(offer.expiry)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <div className="min-w-16 text-right">
                        <p className="text-xl font-bold text-[#241812]">
                          {offer.type === "Percentage"
                            ? `${offer.discount}%`
                            : `₹${offer.discount}`}
                        </p>

                        <p className="text-xs text-[#806D60]">
                          {offer.type}
                        </p>
                      </div>

                      <button
                        onClick={() => toggleOffer(offer)}
                        disabled={expired}
                        className={`flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${
                          enabled
                            ? "bg-[#E8F3E9] text-[#397344]"
                            : "bg-[#F1ECE7] text-[#806D60]"
                        }`}
                      >
                        {offer.active ? (
                          <ToggleRight size={17} />
                        ) : (
                          <ToggleLeft size={17} />
                        )}

                        {expired
                          ? "Expired"
                          : offer.active
                          ? "Active"
                          : "Inactive"}
                      </button>

                      <button
                        onClick={() => openEdit(offer)}
                        className="rounded-lg p-2 text-[#806D60] hover:bg-[#F7F0E5]"
                        title="Edit"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => deleteOffer(offer._id)}
                        className="rounded-lg p-2 text-[#A36A56] hover:bg-[#F9E8E2]"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
