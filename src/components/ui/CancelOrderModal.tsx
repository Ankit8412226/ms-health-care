"use client";
import { useState } from "react";
import { X, Loader2, AlertCircle } from "lucide-react";

export const CUSTOMER_CANCEL_REASONS = [
  "Ordered by mistake",
  "Found a better price elsewhere",
  "Delivery is taking too long",
  "Doctor changed the medicine",
  "Prescription not available",
  "Want to change address or quantity",
];

export const ADMIN_CANCEL_REASONS = [
  "Customer requested cancellation",
  "Medicine out of stock",
  "Valid prescription not provided",
  "Customer not reachable",
  "Address not serviceable",
  "Duplicate / test order",
];

const OTHER = "Other";

interface Props {
  orderId: string;
  reasons: string[];
  /** Returns an error message to show, or null on success. */
  onConfirm: (reason: string) => Promise<string | null>;
  onClose: () => void;
  note?: string;
}

export default function CancelOrderModal({ orderId, reasons, onConfirm, onClose, note }: Props) {
  const [choice, setChoice] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reason = choice === OTHER ? details.trim() : [choice, details.trim()].filter(Boolean).join(" – ");
  const valid = choice !== "" && (choice !== OTHER || details.trim().length >= 3);

  const submit = async () => {
    if (!valid) {
      setError(choice === OTHER ? "Please write the reason." : "Please select a reason.");
      return;
    }
    setBusy(true);
    setError("");
    const err = await onConfirm(reason);
    setBusy(false);
    if (err) setError(err);
    else onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-xl p-6 space-y-4 text-left"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-order-title"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="cancel-order-title" className="text-base font-black text-gray-900 dark:text-white">Cancel order</h3>
            <p className="text-xs text-gray-400 mt-0.5">Order ID: {orderId}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs font-bold text-gray-700 dark:text-gray-200">Why are you cancelling? <span className="text-red-500">*</span></p>
        <div className="space-y-2">
          {[...reasons, OTHER].map((r) => (
            <label key={r} className={`flex items-center gap-2.5 text-xs px-3 py-2.5 rounded-xl border cursor-pointer transition-colors ${choice === r ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30" : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/40"}`}>
              <input
                type="radio"
                name="cancel-reason"
                value={r}
                checked={choice === r}
                onChange={() => { setChoice(r); setError(""); }}
                className="accent-emerald-600"
              />
              <span className="text-gray-700 dark:text-gray-200">{r}</span>
            </label>
          ))}
        </div>

        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          maxLength={400}
          rows={2}
          placeholder={choice === OTHER ? "Please write the reason (required)" : "Anything else? (optional)"}
          className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />

        {note && <p className="text-[11px] text-gray-500 dark:text-gray-400">{note}</p>}

        {error && (
          <p className="flex items-center gap-1.5 text-xs text-red-600"><AlertCircle className="w-3.5 h-3.5 shrink-0" />{error}</p>
        )}

        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
            Keep order
          </button>
          <button
            onClick={submit}
            disabled={busy || !valid}
            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Cancel order
          </button>
        </div>
      </div>
    </div>
  );
}
