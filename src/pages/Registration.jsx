
import { useState } from "react";
import {
  Coffee,
  Gift,
  CalendarDays,
  User,
  Phone,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const API_URL =
  "https://tableloyal-backend-gawf.onrender.com/api/customers/register";

export default function Registration() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    dob: "",
    anniversary: "",
    consent: false,
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const name = form.name.trim();
    const phone = form.phone.trim();

    if (name.length < 2) {
      setError("Please enter a valid full name.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!form.dob) {
      setError("Please select your date of birth.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          phone,
          dob: form.dob,
          anniversary: form.anniversary || null,
          marketingConsent: form.consent,
        }),
      });

      const contentType = response.headers.get("content-type") || "";

      const data = contentType.includes("application/json")
        ? await response.json()
        : {};

      if (!response.ok) {
        throw new Error(
          data.message || `Registration failed (${response.status}).`
        );
      }

      setSubmitted(true);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Server se connection nahi ho pa raha. Please try again."
          : err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#F7F0E5] flex items-center justify-center p-5">
        <div className="bg-white max-w-md w-full rounded-3xl p-8 text-center shadow-sm">
          <div className="w-20 h-20 bg-[#E8F0E5] rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 size={42} className="text-[#63866A]" />
          </div>

          <h2 className="text-2xl font-bold text-[#241812]">
            Welcome to Food Corner!
          </h2>

          <p className="text-[#927B69] text-sm mt-3">
            Thank you, {form.name.trim()}. Your loyalty registration has been
            received.
          </p>

          <div className="bg-[#F7F0E5] rounded-xl p-4 mt-6">
            <Gift className="mx-auto text-[#B85C38]" size={28} />
            <p className="font-semibold mt-2 text-[#38251B]">
              You're now part of our family!
            </p>
            <p className="text-xs text-[#927B69] mt-1">
              Stay connected for exclusive offers and rewards.
            </p>
          </div>

          <p className="text-xs text-[#A08D7D] mt-6">
            Thank you for choosing Food Corner.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F0E5] flex items-center justify-center p-4 py-10">
      <div className="max-w-md w-full">
        <div className="text-center mb-7">
          <div className="w-14 h-14 bg-[#241812] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Coffee size={27} className="text-[#E9B28E]" />
          </div>

          <h1 className="text-2xl font-bold text-[#241812]">
            Food Corner
          </h1>

          <p className="text-xs tracking-[3px] uppercase text-[#B85C38] mt-2">
            Good Food. Great Memories.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-[#EDE3D8] overflow-hidden">
          <div className="bg-[#38251B] p-7 text-white text-center">
            <div className="flex justify-center mb-3">
              <Sparkles className="text-[#D6A65D]" size={24} />
            </div>

            <h2 className="text-2xl font-bold">Join Our Family!</h2>

            <p className="text-sm text-[#D1BDB0] mt-2">
              Get exclusive rewards, birthday surprises and special offers.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-7 space-y-5">
            <div>
              <label className="text-sm font-semibold block mb-2">
                Full Name *
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A08D7D]"
                />

                <input
                  required
                  minLength={2}
                  maxLength={80}
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full bg-[#FAF7F2] border border-[#E8DCCD] rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#B85C38]"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold block mb-2">
                Mobile Number *
              </label>

              <div className="relative">
                <Phone
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A08D7D]"
                />

                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  pattern="[0-9]{10}"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  className="w-full bg-[#FAF7F2] border border-[#E8DCCD] rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#B85C38]"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold block mb-2">
                Date of Birth *
              </label>

              <div className="relative">
                <CalendarDays
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A08D7D]"
                />

                <input
                  required
                  type="date"
                  name="dob"
                  value={form.dob}
                  onChange={handleChange}
                  max={new Date().toISOString().split("T")[0]}
                  className="w-full bg-[#FAF7F2] border border-[#E8DCCD] rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#B85C38]"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold block mb-2">
                Anniversary Date
                <span className="text-[#A08D7D] font-normal">
                  {" "} (Optional)
                </span>
              </label>

              <div className="relative">
                <CalendarDays
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A08D7D]"
                />

                <input
                  type="date"
                  name="anniversary"
                  value={form.anniversary}
                  onChange={handleChange}
                  className="w-full bg-[#FAF7F2] border border-[#E8DCCD] rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#B85C38]"
                />
              </div>
            </div>

            <label className="flex gap-3 items-start text-xs text-[#806E60] leading-5">
              <input
                type="checkbox"
                name="consent"
                checked={form.consent}
                onChange={handleChange}
                className="mt-1 accent-[#B85C38]"
              />

              <span>
                I agree to receive promotional offers and updates from Food
                Corner via WhatsApp/SMS. I can withdraw my consent anytime.
              </span>
            </label>

            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#B85C38] hover:bg-[#A34C2D] disabled:opacity-60 disabled:cursor-not-allowed text-white py-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition"
            >
              {loading ? "Registering..." : "Join Loyalty Program"}
              {!loading && <ArrowRight size={18} />}
            </button>

            <p className="text-center text-[11px] text-[#A08D7D]">
              Your information will be handled securely.
            </p>
          </form>
        </div>

        <p className="text-center text-xs text-[#A08D7D] mt-6">
          Powered by TableLoyal
        </p>
      </div>
    </div>
  );
}
