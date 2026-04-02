'use client'
import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z.string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be at most 128 characters.")
    .regex(/[A-Z]/, "Include at least one uppercase letter.")
    .regex(/[a-z]/, "Include at least one lowercase letter.")
    .regex(/[0-9]/, "Include at least one number.")
    .regex(/[^A-Za-z0-9]/, "Include at least one special character.")
    .regex(/^\S*$/, "Password cannot contain spaces."),
  confirmPassword: z.string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be at most 128 characters."),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: "New password must be different from current password.",
  path: ["newPassword"],
});

type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function ChangePasswordSection() {
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    mode: 'onChange',
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onSubmit = async (data: PasswordFormValues) => {
    setIsLoading(true);
    setServerError('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/user/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'password',
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setServerError(json.message || 'Failed to update password.');
        return;
      }

      setSuccessMsg('Password updated successfully!');
      reset();
    } catch {
      setServerError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="bg-white/4 border border-white/8 rounded-xl p-6 sm:p-8 space-y-6">
      <div className="flex items-center gap-4">
        <div className="shrink-0 w-12 h-12 rounded-3xl bg-[#EAB308]/10 border border-[#EAB308]/40 flex items-center justify-center text-[#EAB308]">
          <Lock className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h3 className="text-[18px] font-semibold text-white tracking-tight">Change Password</h3>
          <p className="text-[12px] font-normal text-white/50">Update your account password</p>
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

        <div className="space-y-6">
          {/* Current Password */}
          <div>
            <label className="text-[12px] font-medium text-white/60 uppercase ml-1">Current Password</label>
            <div className="relative mt-2">
              <input
                {...register("currentPassword")}
                type={showCurrent ? "text" : "password"}
                maxLength={100}
                autoComplete='off'
                placeholder="Enter current password"
                className={`w-full h-12 bg-white/4 border ${errors.currentPassword ? 'border-red-500/50' : 'border-white/10'} rounded-3xl px-5 pr-12 text-[14px] text-white focus:ring-1 focus:ring-amber-500/50 outline-none transition-all placeholder:text-white/50`}
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-white/50 hover:text-white transition-colors"
              >
                {showCurrent ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.currentPassword && (
              <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">{errors.currentPassword.message}</div>
            )}
          </div>

          {/* New Password */}
          <div>
            <label className="text-[12px] font-medium text-white/60 uppercase ml-1">New Password</label>
            <div className="relative mt-2">
              <input
                {...register("newPassword")}
                type={showNew ? "text" : "password"}
                maxLength={128}
                autoComplete='off'
                placeholder="Enter new password"
                className={`w-full h-12 bg-white/4 border ${errors.newPassword ? 'border-red-500/50' : 'border-white/10'} rounded-3xl px-5 pr-12 text-[14px] text-white focus:ring-1 focus:ring-amber-500/50 outline-none transition-all placeholder:text-white/50`}
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-white/50 hover:text-white transition-colors"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.newPassword && (
              <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">{errors.newPassword.message}</div>
            )}
          </div>

          {/* Confirm New Password */}
          <div>
            <label className="text-[12px] font-medium text-white/60 uppercase ml-1">Confirm New Password</label>
            <div className="relative mt-2">
              <input
                {...register("confirmPassword")}
                type={showConfirm ? "text" : "password"}
                maxLength={128}
                autoComplete='off'
                placeholder="Confirm your new password"
                className={`w-full h-12 bg-white/4 border ${errors.confirmPassword ? 'border-red-500/50' : 'border-white/10'} rounded-3xl px-5 pr-12 text-[14px] text-white focus:ring-1 focus:ring-amber-500/50 outline-none transition-all placeholder:text-white/50`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-white/50 hover:text-white transition-colors"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">{errors.confirmPassword.message}</div>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto h-11 px-8 bg-[#EAB308] hover:bg-[#d97706] text-black text-[15px] font-semibold rounded-full shadow-[0_10px_20px_rgba(234,179,8,0.2)] transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Password"}
          </button>
        </div>
      </form>
    </section>
  );
}
