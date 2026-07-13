import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { WEB_APP_URL } from "./config";

/**
 * QR code that hands the recipe off to a phone: it encodes the hosted web
 * app's /?url= entry point, which parses the recipe on arrival.
 */
export default function SendToPhone({ sourceUrl }: { sourceUrl: string }) {
  const [open, setOpen] = useState(false);
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  const handoffUrl = `${WEB_APP_URL}/?url=${encodeURIComponent(sourceUrl)}`;

  useEffect(() => {
    if (!open || dataUrl) return;
    QRCode.toDataURL(handoffUrl, { width: 220, margin: 1 })
      .then(setDataUrl)
      .catch(() => setDataUrl(null));
  }, [open, dataUrl, handoffUrl]);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="h-full rounded-xl border border-border bg-card px-6 py-4 text-lg font-medium text-foreground shadow-sm transition hover:border-accent"
      >
        📱 Send to phone
      </button>
      {open && (
        <div className="absolute left-0 top-full z-20 mt-2 w-64 rounded-2xl border border-border bg-card p-4 shadow-xl">
          {dataUrl ? (
            <>
              <img
                src={dataUrl}
                alt={`QR code linking to this recipe on ${WEB_APP_URL}`}
                className="mx-auto rounded-lg"
              />
              <p className="mt-3 text-center text-sm text-muted">
                Scan with your phone&apos;s camera to open this recipe in
                CookMode at the counter.
              </p>
            </>
          ) : (
            <p className="text-center text-sm text-muted">Generating…</p>
          )}
        </div>
      )}
    </div>
  );
}
