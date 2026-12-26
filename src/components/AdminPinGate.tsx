import { FormEvent, useState } from 'react';
import { Lock } from 'lucide-react';

interface AdminPinGateProps {
  onUnlock: (pin: string) => boolean;
}

export function AdminPinGate({ onUnlock }: AdminPinGateProps) {
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const ok = onUnlock(pinInput.trim());
    if (ok) {
      setError('');
      setPinInput('');
    } else {
      setError('Incorrect PIN. Access denied.');
    }
  };

  return (
    <section
      aria-label="Admin PIN verification"
      className="mx-auto max-w-md rounded-2xl border border-slate-800/90 bg-[#131c31] p-6 sm:p-8"
    >
      <div className="flex flex-col items-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-700/80 bg-[#0b1120] text-emerald-400">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>

        <h2 className="mt-4 font-display text-3xl font-bold tracking-wide text-slate-100">
          Admin Access
        </h2>
        <p className="mt-1.5 text-sm text-slate-400">
          Enter your admin PIN to manage daily matches, booking codes, VIP
          visibility, and partner links.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="admin-pin-input"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Admin PIN
          </label>
          <input
            id="admin-pin-input"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            value={pinInput}
            onChange={(e) => {
              setPinInput(e.target.value);
              if (error) setError('');
            }}
            placeholder="Enter PIN"
            className="h-12 w-full rounded-lg border border-slate-700 bg-[#0b1120] px-4 text-center font-mono text-lg tracking-[0.35em] text-slate-100 placeholder:tracking-normal placeholder:text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="text-center text-xs font-medium text-rose-400"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          className="inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-all duration-150 hover:bg-emerald-400 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          Unlock Manage Panel
        </button>
      </form>
    </section>
  );
}
