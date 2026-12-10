import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Briefcase,
  Building2,
  Save,
  Loader2,
  KeyRound,
  LogOut,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import {
  updateUserProfile,
  changeUserPassword,
  evaluatePasswordStrength,
} from '../utils/api.js';

export default function ProfileSettings({
  user,
  onUserUpdated,
  onSignOut,
  onNotify,
}) {
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [roleTitle, setRoleTitle] = useState(user?.roleTitle || '');
  const [companyName, setCompanyName] = useState(user?.companyName || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    setFullName(user?.fullName || '');
    setRoleTitle(user?.roleTitle || '');
    setCompanyName(user?.companyName || '');
  }, [user]);

  const initials = (user?.fullName || user?.email || 'U')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      onNotify('error', 'Full name cannot be empty.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const updated = await updateUserProfile({ fullName, roleTitle, companyName });
      onUserUpdated(updated);
      onNotify('success', 'Profile saved.');
    } catch (err) {
      onNotify('error', err.message || 'Failed to update profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    const strength = evaluatePasswordStrength(newPassword);
    if (!strength.isValid) {
      setPasswordError('New password must be 8+ characters with uppercase, lowercase, and a number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await changeUserPassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify('success', 'Password updated successfully.');
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Summary Header */}
      <div className="dash-card rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#CB3CFF] to-[#7F25FB] text-white font-display font-bold text-xl flex items-center justify-center shadow-glow-sm shrink-0">
            {initials}
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              {user?.fullName || 'BriefReady User'}
            </h1>
            <p className="text-sm text-[#AEB9E1] mt-0.5">{user?.email}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="px-2.5 py-0.5 rounded-md bg-[#0A1330] border border-[#1B2C5E] text-[#00C2FF]">
                Logins: {user?.loginCount || 1}
              </span>
              {user?.lastLoginAt && (
                <span className="px-2.5 py-0.5 rounded-md bg-[#0A1330] border border-[#1B2C5E] text-[#AEB9E1]">
                  Last login: {new Date(`${user.lastLoginAt.replace(' ', 'T')}Z`).toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="self-start sm:self-center px-4 py-2 rounded-xl border border-[#FF5A65]/40 bg-[#0A1330] hover:bg-[#FF5A65]/15 text-xs sm:text-sm font-semibold text-[#FF5A65] inline-flex items-center gap-2 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Log Out
        </button>
      </div>

      {/* Edit Profile Form */}
      <form onSubmit={handleSaveProfile} className="dash-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-[#172757] pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Profile Details</h2>
            <p className="text-xs text-[#7E89AC] mt-0.5">
              Stored in your Express SQLite account record.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E89EFF] bg-[#CB3CFF]/15 border border-[#CB3CFF]/30 px-2.5 py-1 rounded-full">
            <ShieldCheck className="h-3.5 w-3.5 text-[#CB3CFF]" />
            Session Protected
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-fullname" className="block text-xs font-semibold text-[#AEB9E1] mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="h-4 w-4 text-[#7E89AC] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="profile-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl dash-input pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-xs font-semibold text-[#AEB9E1] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-[#7E89AC] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="profile-email"
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full rounded-xl border border-[#172757] bg-[#060B1D] pl-10 pr-3.5 py-2.5 text-sm text-[#7E89AC] cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-role" className="block text-xs font-semibold text-[#AEB9E1] mb-1.5">
              Role / Title
            </label>
            <div className="relative">
              <Briefcase className="h-4 w-4 text-[#7E89AC] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="profile-role"
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="e.g., Product Designer, Agency Lead"
                className="w-full rounded-xl dash-input pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-company" className="block text-xs font-semibold text-[#AEB9E1] mb-1.5">
              Company / Studio
            </label>
            <div className="relative">
              <Building2 className="h-4 w-4 text-[#7E89AC] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="profile-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Northstar Digital"
                className="w-full rounded-xl dash-input pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSavingProfile}
            className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
          >
            {isSavingProfile ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Profile Changes
              </>
            )}
          </button>
        </div>
      </form>

      {/* Change Password Card */}
      <form onSubmit={handleChangePassword} className="dash-card rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#172757] pb-4">
          <KeyRound className="h-5 w-5 text-[#00C2FF]" />
          <div>
            <h2 className="font-display text-lg font-bold text-white">Change Password</h2>
            <p className="text-xs text-[#7E89AC]">Update your account password anytime.</p>
          </div>
        </div>

        {passwordError && (
          <div className="rounded-xl bg-[#FF5A65]/15 border border-[#FF5A65]/35 px-3.5 py-2.5 text-xs text-[#FFB4BA] flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-[#FF5A65] shrink-0" />
            <span>{passwordError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="current-pw" className="block text-xs font-semibold text-[#AEB9E1] mb-1.5">
              Current Password
            </label>
            <input
              id="current-pw"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full rounded-xl dash-input px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="change-pw" className="block text-xs font-semibold text-[#AEB9E1] mb-1.5">
              New Password
            </label>
            <input
              id="change-pw"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="8+ chars (upper, lower, number)"
              className="w-full rounded-xl dash-input px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="change-pw-confirm" className="block text-xs font-semibold text-[#AEB9E1] mb-1.5">
              Confirm New Password
            </label>
            <input
              id="change-pw-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full rounded-xl dash-input px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isUpdatingPassword}
            className="px-5 py-2.5 rounded-xl border border-[#243773] bg-[#0A1330] hover:border-[#CB3CFF]/50 text-sm font-semibold text-white inline-flex items-center gap-2 transition-colors disabled:opacity-60"
          >
            {isUpdatingPassword ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              'Update Password'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
