
import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
  QrCode,
  Download,
  Copy,
  CheckCircle2,
  Coffee,
  ExternalLink,
} from "lucide-react";

export default function QRCodePage() {
  const qrRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const registrationUrl = `${window.location.origin}/register`;

  const downloadQR = () => {
    const canvas = qrRef.current?.querySelector("canvas");

    if (!canvas) return;

    const image = canvas.toDataURL("image/png");
    const link = document.createElement("a");

    link.href = image;
    link.download = "Food-Corner-Registration-QR.png";
    link.click();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(registrationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Link copy nahi ho paya. Browser se URL copy karein.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F0E5] p-5 md:p-9">
      <div className="max-w-6xl mx-auto">

        <div className="mb-8">
          <p className="text-sm text-[#927B69]">Restaurant Management</p>
          <h1 className="text-3xl font-bold mt-1">QR Registration</h1>
          <p className="text-sm text-[#927B69] mt-2">
            Let customers join your loyalty program by scanning this QR code.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <div className="bg-white rounded-3xl border border-[#EDE3D8] p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-[#F4E4D5] text-[#B85C38] flex items-center justify-center">
                <QrCode size={22} />
              </div>
              <div>
                <h2 className="font-bold text-lg">Your Restaurant QR</h2>
                <p className="text-xs text-[#927B69]">Food Corner</p>
              </div>
            </div>

            <div className="bg-[#FAF7F2] rounded-2xl p-7 flex justify-center">
              <div ref={qrRef} className="bg-white p-4 rounded-xl shadow-sm">
                <QRCodeCanvas
                  value={registrationUrl}
                  size={230}
                  level="H"
                  includeMargin={true}
                  bgColor="#FFFFFF"
                  fgColor="#241812"
                />
              </div>
            </div>

            <div className="text-center mt-6">
              <div className="flex items-center justify-center gap-2">
                <Coffee size={19} className="text-[#B85C38]" />
                <h3 className="font-bold text-xl">Food Corner</h3>
              </div>
              <p className="text-xs text-[#927B69] mt-2">
                Scan. Register. Enjoy Rewards.
              </p>
            </div>

            <button
              onClick={downloadQR}
              className="w-full mt-7 bg-[#B85C38] hover:bg-[#A34C2D] text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2"
            >
              <Download size={19} />
              Download QR Code
            </button>
          </div>

          <div className="space-y-6">

            <div className="bg-white rounded-3xl border border-[#EDE3D8] p-6">
              <h2 className="font-bold text-lg">Registration Link</h2>
              <p className="text-sm text-[#927B69] mt-2">
                This is the page customers will open after scanning your QR.
              </p>

              <div className="mt-5 bg-[#FAF7F2] border border-[#E8DCCD] rounded-xl p-4 break-all text-sm text-[#72533E]">
                {registrationUrl}
              </div>

              <button
                onClick={copyLink}
                className="w-full mt-4 border border-[#B85C38] text-[#B85C38] hover:bg-[#F7F0E5] py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
              >
                {copied ? <CheckCircle2 size={18} /> : <Copy size={18} />}
                {copied ? "Copied!" : "Copy Registration Link"}
              </button>

              <a
                href="/register"
                target="_blank"
                rel="noreferrer"
                className="w-full mt-3 bg-[#241812] text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 text-sm"
              >
                <ExternalLink size={17} />
                Preview Registration Page
              </a>
            </div>

            <div className="bg-[#38251B] text-white rounded-3xl p-6">
              <h2 className="font-bold text-lg">How to use your QR?</h2>

              <div className="space-y-5 mt-6">
                {[
                  ["01", "Download QR", "Save your restaurant QR code."],
                  ["02", "Print & Display", "Place it on restaurant tables."],
                  ["03", "Customer Scans", "Customer scans using their phone."],
                  ["04", "Registration", "Customer opens the form and registers."],
                ].map(([number, title, description]) => (
                  <div key={number} className="flex gap-4">
                    <div className="w-9 h-9 shrink-0 rounded-lg bg-[#B85C38] flex items-center justify-center text-sm font-bold">
                      {number}
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{title}</h3>
                      <p className="text-xs text-[#D1BDB0] mt-1">
                        {description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        <p className="text-center text-xs text-[#A08D7D] py-8">
          © 2026 TableLoyal. Restaurant Customer Management System.
        </p>
      </div>
    </div>
  );
}
