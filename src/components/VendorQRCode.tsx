import { useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';

interface VendorQRCodeProps {
  businessName: string;
  slug: string;
}

export function VendorQRCode({ businessName, slug }: VendorQRCodeProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/business/${slug}`
      : `https://findorauph.vercel.app/business/${slug}`;

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(
    shareUrl
  )}`;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div
          style={{ backgroundColor: '#ffffff' }}
          className="p-3 rounded-xl border border-slate-200 shrink-0"
        >
          <img
            src={qrUrl}
            alt={`${businessName} QR code`}
            className="w-36 h-36 object-contain"
          />
        </div>

        <div className="flex-1 space-y-3 w-full text-center sm:text-left">
          <div>
            <h3 className="text-base font-extrabold text-[#0A2540] dark:text-white">
              Storefront QR Code
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Print this QR code for your shop counter or share it on WhatsApp so UniPort students can scan and open{' '}
              <strong className="text-[#0A2540] dark:text-white">{businessName}</strong> instantly.
            </p>
          </div>

          <input
            type="text"
            readOnly
            value={shareUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-500 dark:text-slate-300"
          />

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <a
              href={qrUrl}
              download={`${slug}-qr.png`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ backgroundColor: '#1D64EC' }}
              className="inline-flex items-center gap-1.5 text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
            >
              <Download className="w-3.5 h-3.5" />
              Download PNG
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 text-[#0A2540] dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Link
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
