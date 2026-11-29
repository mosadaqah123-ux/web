"use client";

import React, { useState } from "react";
import { KeyRound, ShieldCheck, Eye, EyeOff, Save, User, Lock, AlertCircle } from "lucide-react";

interface SecuritySettingsManagerProps {
  username: string;
  onNotify: (type: "success" | "error", text: string) => void;
  onUsernameUpdated?: (nextUsername: string) => void;
}

export default function SecuritySettingsManager({
  username,
  onNotify,
  onUsernameUpdated,
}: SecuritySettingsManagerProps) {
  const [currentUsername, setCurrentUsername] = useState(username);
  const [newUsername, setNewUsername] = useState(username);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [saving, setSaving] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setClientError(null);

    if (!currentPassword) {
      setClientError("يرجى إدخال كلمة المرور الحالية للتحقق من هويتك.");
      return;
    }

    if (!newPassword) {
      setClientError("يرجى إدخال كلمة المرور الجديدة.");
      return;
    }

    if (newPassword.length < 6) {
      setClientError("يجب أن تتكون كلمة المرور الجديدة من 6 أحرف أو أرقام على الأقل.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setClientError("كلمة المرور الجديدة وتأكيدها غير متطابقين.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          newUsername: newUsername.trim() !== currentUsername ? newUsername.trim() : undefined,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        username?: string;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        const errorMsg = data.error || "تعذر تغيير كلمة المرور.";
        setClientError(errorMsg);
        onNotify("error", errorMsg);
        return;
      }

      onNotify("success", data.message || "تم تغيير كلمة المرور بنجاح.");
      
      if (data.username) {
        setCurrentUsername(data.username);
        setNewUsername(data.username);
        onUsernameUpdated?.(data.username);
      }

      // Reset sensitive fields
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      const errorMsg = "حدث خطأ في الاتصال بالخادم أثناء تحديث كلمة المرور.";
      setClientError(errorMsg);
      onNotify("error", errorMsg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-navy-200/90 shadow-sm p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-navy-100 pb-5 mb-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-600 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-navy-950">
                أمان الحساب وكلمة المرور
              </h2>
              <p className="text-xs sm:text-sm text-navy-600 mt-0.5">
                تحديث بيانات تسجيل الدخول وكلمة المرور للوحة تحكم إدارة الموقع
              </p>
            </div>
          </div>
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>حماية نشطة</span>
          </div>
        </div>

        {clientError && (
          <div className="mb-6 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs sm:text-sm font-semibold">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{clientError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
          {/* Username / Login Identifier */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-navy-900 mb-1.5">
              اسم المستخدم / البريد الإلكتروني لتسجيل الدخول
            </label>
            <div className="relative">
              <input
                type="text"
                dir="ltr"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="admin@musadqh.sa"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-navy-200 text-sm font-mono text-navy-950 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-400/20 transition-all bg-white"
                required
              />
              <User className="w-4 h-4 text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <p className="text-[11px] text-navy-500 mt-1">
              اسم الحساب الحالي: <span className="font-mono font-semibold text-navy-700" dir="ltr">{currentUsername}</span>
            </p>
          </div>

          <div className="h-px bg-navy-100 my-4" />

          {/* Current Password */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-navy-900 mb-1.5">
              كلمة المرور الحالية <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                dir="ltr"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="أدخل كلمة المرور الحالية"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-navy-200 text-sm font-mono text-navy-950 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-400/20 transition-all bg-white"
                required
              />
              <Lock className="w-4 h-4 text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <button
                type="button"
                onClick={() => setShowCurrentPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-700 transition-colors p-1"
                aria-label={showCurrentPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              >
                {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-navy-900 mb-1.5">
              كلمة المرور الجديدة <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                dir="ltr"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="أدخل كلمة المرور الجديدة (6 خانات على الأقل)"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-navy-200 text-sm font-mono text-navy-950 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-400/20 transition-all bg-white"
                required
                minLength={6}
              />
              <KeyRound className="w-4 h-4 text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-700 transition-colors p-1"
                aria-label={showNewPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm New Password */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-navy-900 mb-1.5">
              تأكيد كلمة المرور الجديدة <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                dir="ltr"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="أعد إدخال كلمة المرور الجديدة"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-navy-200 text-sm font-mono text-navy-950 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-400/20 transition-all bg-white"
                required
                minLength={6}
              />
              <KeyRound className="w-4 h-4 text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-700 transition-colors p-1"
                aria-label={showConfirmPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gold-500 hover:bg-gold-600 disabled:opacity-50 text-navy-950 font-bold text-xs sm:text-sm shadow-md transition-all active:scale-[0.98]"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "جاري الحفظ والتحديث..." : "حفظ كلمة المرور الجديدة"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
