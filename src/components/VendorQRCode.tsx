import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Copy, Check, QrCode } from 'lucide-react';

interface VendorQRCodeProps {
  businessName: string;
  slug: string;
}

export function VendorQRCode({ businessName, slug }: VendorQRCodeProps) {
  const qrWrapperRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const storefrontUrl = `${window.location.origin}/business/${slug}`;

  const handleDownload = () => {
    const canvas = qrWrapperRef.current?.querySelector('canvas');
    if (!canvas) return;

    const pngUrl = canvas
      .toDataURL('image/png')
      .replace('image/png', 'image/octet-stream');

    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `${slug}-findora-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(storefrontUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center gap-2 mb-4">
        <QrCode className="w-5 h-5 text-vendora-blue" />
        <h2 className="text-lg font-bold text-vendora-navy">Storefront QR Code</h2>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div
          ref={qrWrapperRef}
          className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm shrink-0"
        >
          <QRCodeCanvas
            value={storefrontUrl}
            size={160}
            level="H"
            includeMargin
          />
        </div>

        <div className="space-y-3 text-center sm:text-left">
          <p className="text-sm text-slate-600">
            Print this QR code for your shop counter or share it on WhatsApp so
            UniPort students can scan and open{' '}
            <span className="font-semibold text-vendora-navy">{businessName}</span>{' '}
            instantly.
          </p>

          <p className="text-xs text-slate-500 break-all bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
            {storefrontUrl}
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 bg-vendora-blue hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download PNG
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-vendora-navy font-semibold px-4 py-2 rounded-xl text-sm transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copy Link
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
