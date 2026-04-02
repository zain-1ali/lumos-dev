'use client'
import { useEffect, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, User } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

const nameSchema = z.object({
  firstName: z.string()
    .min(2, "First name must be at least 2 characters.")
    .max(30, "Name is too long.")
    .regex(/^[A-Za-z\s\-\']+$/, "Numbers and special characters are not allowed."),
  lastName: z.string()
    .max(30, "Name is too long.")
    .regex(/^[A-Za-z\s\-\']*$/, "Numbers and special characters are not allowed.")
    .optional()
    .or(z.literal('')),
}).refine((data) => {
  const total = (data.firstName + (data.lastName || '')).length;
  return total >= 3 && total <= 30;
}, {
  message: "Full name must be between 3 and 30 characters.",
  path: ["firstName"]
});

type NameFormValues = z.infer<typeof nameSchema>;

export function ChangeNameSection() {
  const { data: session, update: updateSession } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NameFormValues>({
    resolver: zodResolver(nameSchema),
    mode: 'onChange',
    defaultValues: { firstName: '', lastName: '' },
  });

  // Fetch the latest name directly from DB on mount — avoids stale JWT pre-fill
  useEffect(() => {
    let cancelled = false;
    async function loadName() {
      try {
        const res = await fetch('/api/user/settings');
        if (!res.ok) return;
        const json = await res.json();
        if (cancelled) return;
        if (json.name) {
          const parts = (json.name as string).trim().split(' ');
          reset({
            firstName: parts[0] || '',
            lastName: parts.slice(1).join(' ') || '',
          });
        }
      } catch {
        // silently ignore — form starts blank
      }
    }
    loadName();
    return () => { cancelled = true; };
  }, [reset]);

  const onSubmit = async (data: NameFormValues) => {
    setIsLoading(true);
    setServerError('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/user/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'name', firstName: data.firstName, lastName: data.lastName ?? '' }),
      });

      const json = await res.json();

      if (!res.ok) {
        setServerError(json.message || 'Failed to update name.');
        return;
      }

      const fullName = [data.firstName, data.lastName].filter(Boolean).join(' ');
      setSuccessMsg('Name updated successfully!');
      await updateSession({ name: fullName });
    } catch {
      setServerError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="bg-white/4 border border-white/8 rounded-xl p-6 sm:p-8 space-y-6">
      <div className="flex items-center gap-4">
        <div className="shrink-0 w-12 h-12 rounded-3xl bg-[#3B82F6]/10 border border-[#3B82F6]/40 flex items-center justify-center text-[#3B82F6]">
          <User className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h3 className="text-[18px] font-semibold text-white tracking-tight">Display Name</h3>
          <p className="text-[12px] font-normal text-white/50">Update your first and last name</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="text-[12px] font-medium text-white/60 uppercase ml-1">First Name</label>
            <input
              {...register("firstName")}
              maxLength={30}
              placeholder="First name"
              autoComplete='off'
              className={`w-full h-12 bg-white/4 border ${errors.firstName ? 'border-red-500/50' : 'border-white/10'} rounded-3xl px-5 mt-2 text-[14px] text-white focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none transition-all placeholder:text-white/50`}
            />
            {errors.firstName && (
              <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">{errors.firstName.message}</div>
            )}
          </div>
          <div>
            <label className="text-[12px] font-medium text-white/60 uppercase ml-1">Last Name <span className="normal-case text-white/30">(optional)</span></label>
            <input
              {...register("lastName")}
              maxLength={30}
              placeholder="Last name (optional)"
              autoComplete='off'
              className={`w-full h-12 bg-white/4 border ${errors.lastName ? 'border-red-500/50' : 'border-white/10'} rounded-3xl px-5 mt-2 text-[14px] text-white focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none transition-all placeholder:text-white/50`}
            />
            {errors.lastName && (
              <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">{errors.lastName.message}</div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full sm:w-auto h-11 px-8 bg-[#3B82F6] hover:bg-[#2563eb] text-white text-[15px] font-semibold rounded-full shadow-[0_10px_20px_rgba(59,130,246,0.2)] transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Name"}
        </button>
      </form>
    </section>
  );
}

export default ChangeNameSection;