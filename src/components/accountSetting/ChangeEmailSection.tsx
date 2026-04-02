'use client'
import { useState } from 'react';

import { useRouter } from 'next/navigation';

import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, Mail } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

// RFC-compliant email regex — stricter than zod's built-in
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/;

// Static schema — same-as-current check is handled in onSubmit
const emailSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required.")
    .max(254, "Email address is too long.")
    .regex(EMAIL_REGEX, "Please enter a valid email address (e.g. name@domain.com)."),
  confirmEmail: z
    .string()
    .min(1, "Please confirm your new email address.")
    .regex(EMAIL_REGEX, "Please enter a valid email address (e.g. name@domain.com)."),
}).refine(
  (data) => data.email.trim().toLowerCase() === data.confirmEmail.trim().toLowerCase(),
  {
    message: "Email addresses do not match. Please check and try again.",
    path: ["confirmEmail"],
  }
);

type EmailFormValues = z.infer<typeof emailSchema>;

export default function ChangeEmailSection() {
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();
  const currentEmail = session?.user?.email;

  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, dirtyFields },
  } = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '', confirmEmail: '' },
    mode: 'onChange', // show errors as user types
  });

  const emailValue = watch('email', '').trim().toLowerCase();

  const isValidFormat = EMAIL_REGEX.test(emailValue);
  const isDifferentFromCurrent = emailValue !== (currentEmail?.toLowerCase() ?? '');

  const onSubmit = async (data: EmailFormValues) => {
    setServerError('');
    setSuccessMsg('');

    const normalizedEmail = data.email.trim().toLowerCase();

    // Extra guard: block same email as current
    if (currentEmail && normalizedEmail === currentEmail.toLowerCase()) {
      setServerError("New email must be different from your current email address.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, type: 'email-change' }),
      });

      const json = await res.json();

      if (res.status === 429 && json.expiresAt) {
        // Redirect and sync timer
        router.push(`/otp-verfication?email=${encodeURIComponent(normalizedEmail)}&type=email-change&expiresAt=${encodeURIComponent(json.expiresAt)}`);
        return;
      }

      if (!res.ok) {
        setServerError(json.message || 'Failed to request email change.');
        return;
      }

      // Success, code dispatched
      router.push(`/otp-verfication?email=${encodeURIComponent(normalizedEmail)}&type=email-change`);
    } catch {
      setServerError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="bg-white/4 border border-white/8 rounded-xl p-6 sm:p-8 space-y-6">
      <div className="flex items-center gap-4">
        <div className="shrink-0 w-12 h-12 rounded-3xl bg-[#22C55E]/10 border border-[#22C55E]/40 flex items-center justify-center text-[#22C55E]">
          <Mail className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h3 className="text-[18px] font-semibold text-white tracking-tight">Change Email</h3>
          <p className="text-[12px] font-normal text-white/50">
            Current:{' '}
            <span className="text-white/80 font-medium">{currentEmail || '—'}</span>
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {serverError && (
          <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm font-medium text-center">
            {serverError}
          </div>
        )}
        {successMsg && (
          <div className="flex items-center justify-center gap-2 p-3 bg-green-500/10 border border-green-500/50 rounded-lg text-green-500 text-sm font-medium text-center">
            <CheckCircle2 className="w-4 h-4" />
            {successMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6">
          {/* New Email */}
          <div>
            <label className="text-[12px] font-medium text-white/60 uppercase ml-1">
              New Email Address
            </label>
            <input
              {...register("email")}
              type="email"
              maxLength={50}
              autoComplete='off'
              placeholder="newemail@company.com"
              className={`w-full h-12 bg-white/4 border ${errors.email ? 'border-red-500/50' : 'border-white/10'
                } rounded-3xl px-5 mt-2 text-[14px] text-white focus:ring-1 focus:ring-green-500/50 focus:border-green-500/50 outline-none transition-all placeholder:text-white/50`}
            />
            {errors.email ? (
              <p className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">
                {errors.email.message}
              </p>
            ) : emailValue && isValidFormat && isDifferentFromCurrent ? (
              <p className="ml-4 mt-1 text-[10px] text-green-500 font-bold uppercase tracking-tight flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Looks good
              </p>
            ) : emailValue && !isValidFormat ? (
              <p className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">
                Not a valid email address
              </p>
            ) : emailValue && !isDifferentFromCurrent ? (
              <p className="ml-4 mt-1 text-[10px] text-amber-500 font-bold uppercase tracking-tight">
                Same as your current email
              </p>
            ) : null}
          </div>

          {/* Confirm Email */}
          <div>
            <label className="text-[12px] font-medium text-white/60 uppercase ml-1">
              Confirm New Email
            </label>
            <input
              {...register("confirmEmail")}
              type="email"
              maxLength={254}
              // autoComplete="email"
              autoComplete='off'
              placeholder="Repeat your new email"
              className={`w-full h-12 bg-white/4 border ${errors.confirmEmail ? 'border-red-500/50' : 'border-white/10'
                } rounded-3xl px-5 mt-2 text-[14px] text-white focus:ring-1 focus:ring-green-500/50 focus:border-green-500/50 outline-none transition-all placeholder:text-white/50`}
            />
            {errors.confirmEmail && (
              <p className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">
                {errors.confirmEmail.message}
              </p>
            )}
          </div>
        </div>

        {/* Live requirement hints */}
        {/* <ul className="space-y-1.5 pl-1">
          {[
            {
              label: "Valid email format (e.g. name@domain.com)",
              ok: emailValue ? isValidFormat : null,
            },
            {
              label: "Must be different from your current email",
              ok: emailValue ? isDifferentFromCurrent : null,
            },
          ].map(({ label, ok }) => (
            <li key={label} className="flex items-center gap-2 text-[11px] font-medium">
              <span
                className={`w-1.5 h-1.5 rounded-full flex-shrink-0 transition-colors ${
                  ok === null ? 'bg-white/20' : ok ? 'bg-green-500' : 'bg-red-500'
                }`}
              />
              <span
                className={`transition-colors ${
                  ok === null ? 'text-white/30' : ok ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {label}
              </span>
            </li>
          ))}
        </ul> */}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full sm:w-auto h-11 px-8 bg-[#22C55E] hover:bg-[#16a34a] text-white text-[15px] font-semibold rounded-full shadow-[0_10px_20px_rgba(34,197,94,0.2)] transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-white" />
          ) : (
            "Save Email"
          )}
        </button>
      </form>
    </section>
  );
}