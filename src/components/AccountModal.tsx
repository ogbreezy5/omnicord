import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  HardDrive, 
  ShieldCheck, 
  Download, 
  ArrowLeft,
  LogIn,
  LogOut,
  Sparkles,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { UserProfile, StreamingPlatform } from '../types';
import { PLATFORM_CONFIGS } from '../data/mockCatalog';
import { OfficialPlatformIcon } from './PlatformIcons';
import { loadGsiScript, fetchGoogleUserProfile } from '../services/googleAuth';
import confetti from 'canvas-confetti';

interface AccountModalProps {
  userProfile: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  storageMbUsed: number;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  userProfile,
  isOpen,
  onClose,
  onUpdateProfile,
  storageMbUsed,
}) => {
  const [storageLimitGb, setStorageLimitGb] = useState<number>(userProfile.storageLimitMb / 1024);
  const [userName, setUserName] = useState<string>(userProfile.name);
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccessMsg, setAuthSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdateProfile({
      name: userName,
      storageLimitMb: storageLimitGb * 1024,
    });
    onClose();
  };

  const handleGoogleSignIn = async () => {
    setIsAuthenticating(true);
    setAuthError(null);
    setAuthSuccessMsg(null);

    try {
      await loadGsiScript();

      const clientId = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '159556975816-client.apps.googleusercontent.com';

      if (!window.google?.accounts?.oauth2) {
        throw new Error('Google Identity Services SDK is initializing. Please try again.');
      }

      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
        callback: async (tokenResponse) => {
          if (tokenResponse.error) {
            setIsAuthenticating(false);
            setAuthError(tokenResponse.error_description || tokenResponse.error || 'Authentication error');
            return;
          }

          if (tokenResponse.access_token) {
            try {
              const userInfo = await fetchGoogleUserProfile(tokenResponse.access_token);
              
              onUpdateProfile({
                id: userInfo.id || userProfile.id,
                name: userInfo.name || userProfile.name,
                email: userInfo.email || userProfile.email,
                avatar: userInfo.picture || userProfile.avatar,
                isGoogleLinked: true,
                googleAccessToken: tokenResponse.access_token,
              });

              setUserName(userInfo.name || userProfile.name);
              setIsAuthenticating(false);
              setAuthSuccessMsg(`Successfully authenticated as ${userInfo.name}!`);

              confetti({
                particleCount: 50,
                spread: 70,
                origin: { y: 0.6 },
              });

              setTimeout(() => {
                setAuthSuccessMsg(null);
              }, 4000);
            } catch (fetchErr: any) {
              setIsAuthenticating(false);
              setAuthError(fetchErr.message || 'Failed to fetch Google profile details');
            }
          }
        },
        error_callback: (err: any) => {
          setIsAuthenticating(false);
          setAuthError(err?.message || 'Google OAuth authentication failed');
        },
      });

      // Request popup authentication
      client.requestAccessToken({ prompt: 'select_account' });
    } catch (err: any) {
      setIsAuthenticating(false);
      setAuthError(err?.message || 'Failed to initiate Google OAuth');
    }
  };

  const handleGoogleSignOut = () => {
    onUpdateProfile({
      isGoogleLinked: false,
      googleAccessToken: undefined,
    });
    setAuthSuccessMsg('Disconnected Google OAuth account.');
    setTimeout(() => setAuthSuccessMsg(null), 3000);
  };

  const exportLibraryJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(userProfile, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `OmniStream_Google_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none animate-fade-in">
      <div className="relative w-full max-w-lg bg-black/90 border border-white/10 rounded-2xl p-6 shadow-2xl space-y-6 overflow-hidden backdrop-blur-2xl">
        {/* Background ambient light */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header with Top-Left Back Button */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <button
              id="account-modal-back-btn"
              onClick={onClose}
              className="p-1.5 -ml-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-colors flex items-center gap-1 text-xs font-semibold group"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span>Back</span>
            </button>
            <div className="h-4 w-px bg-white/10" />
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <h2 className="text-sm font-extrabold text-white">Google OAuth & Streaming Hub</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Alerts / Feedback */}
        {authSuccessMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{authSuccessMsg}</span>
          </div>
        )}

        {authError && (
          <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-medium flex items-center justify-between gap-2 animate-fade-in">
            <span>{authError}</span>
            <button onClick={() => setAuthError(null)} className="text-rose-300 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Google User Profile info & OAuth Action */}
        <div className="flex flex-col gap-3 bg-white/[0.03] p-4 rounded-xl border border-white/5">
          <div className="flex items-center gap-4">
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-14 h-14 rounded-full object-cover ring-2 ring-blue-500/50"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm truncate">{userProfile.name}</span>
                {userProfile.isGoogleLinked ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Linked
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-mono font-bold shrink-0">
                    Guest Mode
                  </span>
                )}
              </div>
              <div className="text-xs text-white/50 font-mono truncate">{userProfile.email}</div>
              <div className="text-[11px] text-blue-300/80 mt-0.5">
                {userProfile.isGoogleLinked ? 'Connected with Google OAuth 2.0' : 'Sign in with Google to sync cloud favorites'}
              </div>
            </div>
          </div>

          {/* Google OAuth Login / Logout Button */}
          <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-3">
            {userProfile.isGoogleLinked ? (
              <div className="flex items-center justify-between w-full">
                <div className="text-[11px] text-emerald-400/80 font-mono flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> OAuth Access Granted
                </div>
                <button
                  id="google-oauth-signout-btn"
                  onClick={handleGoogleSignOut}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 text-white/70 hover:text-rose-300 border border-white/10 hover:border-rose-500/30 text-xs font-semibold transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Disconnect</span>
                </button>
              </div>
            ) : (
              <button
                id="google-oauth-signin-btn"
                onClick={handleGoogleSignIn}
                disabled={isAuthenticating}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white hover:bg-white/90 text-black text-xs font-bold transition-all shadow-lg hover:shadow-white/20 active:scale-95 disabled:opacity-50"
              >
                {isAuthenticating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
                    <span>Connecting to Google OAuth...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                    </svg>
                    <span>Sign in with Google OAuth</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Linked Platforms Status with Official Icons */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-white/60 uppercase tracking-wider">
            Connected Streaming Accounts
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'spotify' as StreamingPlatform, name: 'Spotify', color: PLATFORM_CONFIGS.spotify.color },
              { id: 'deezer' as StreamingPlatform, name: 'Deezer HiFi', color: PLATFORM_CONFIGS.deezer.color },
              { id: 'itunes' as StreamingPlatform, name: 'Apple Music', color: PLATFORM_CONFIGS.itunes.color },
              { id: 'audiomack' as StreamingPlatform, name: 'Audiomack', color: PLATFORM_CONFIGS.audiomack.color },
              { id: 'tidal' as StreamingPlatform, name: 'Tidal MAX', color: PLATFORM_CONFIGS.tidal.color },
            ].map((p) => {
              const isConn = userProfile.connectedPlatforms[p.id]?.connected;
              return (
                <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5 text-xs">
                  <div className="flex items-center gap-2.5">
                    <OfficialPlatformIcon platform={p.id} className="w-4 h-4" />
                    <span className="text-white/80 font-medium">{p.name}</span>
                  </div>
                  <span className={`text-[10px] font-bold ${isConn ? 'text-blue-400' : 'text-white/30'}`}>
                    {isConn ? 'Active' : 'Off'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Offline Storage Limit Setting */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-white/80 flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-blue-400" />
              <span>Offline Device Storage Limit</span>
            </span>
            <span className="font-mono text-blue-300 font-bold">{storageLimitGb} GB Max</span>
          </div>

          <input
            type="range"
            min="2"
            max="64"
            step="2"
            value={storageLimitGb}
            onChange={(e) => setStorageLimitGb(parseInt(e.target.value))}
            className="w-full accent-blue-500 h-1.5 bg-white/10 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-white/40 font-mono">
            <span>2 GB</span>
            <span>Current usage: {storageMbUsed.toFixed(1)} MB</span>
            <span>64 GB</span>
          </div>
        </div>

        {/* Library Backup Export */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
          <div>
            <div className="text-xs font-bold text-white">Google Cloud & Local Backup</div>
            <div className="text-[10px] text-white/40">Export your multi-platform playlists & offline map</div>
          </div>
          <button
            onClick={exportLibraryJson}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-white/80 font-semibold transition-colors border border-white/10"
          >
            <Download className="w-3.5 h-3.5 text-blue-400" />
            <span>Export JSON</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white/40 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold transition-all shadow-md"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};
