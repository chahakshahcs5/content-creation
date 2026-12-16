'use client';

import React, { useEffect, useState } from 'react';
import { fetchStatus } from '../../lib/api-client';
import { SystemStatus } from '../../types';
import {
  Database,
  Instagram,
  Server,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Key,
  Terminal,
} from 'lucide-react';

export default function SettingsPage() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const checkConnectivity = () => {
    setLoading(true);
    fetchStatus()
      .then(setStatus)
      .catch(() => {
        setStatus({
          supabaseConnected: false,
          pythonApiConnected: false,
          instagramConnected: false,
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    checkConnectivity();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            System & Settings
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
            Verify Supabase, Python API, and Instagram session connectivity.
          </p>
        </div>

        <button
          type="button"
          onClick={checkConnectivity}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-stone-50 border border-stone-200 dark:text-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:border-white/10 transition-colors shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Status</span>
        </button>
      </div>

      {/* Connectivity Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Supabase Status */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Database className="w-6 h-6" />
            </div>
            {status?.supabaseConnected ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-500/30 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Connected
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 dark:text-rose-400 dark:bg-rose-950/40 dark:border-rose-500/30 px-2.5 py-1 rounded-full">
                <XCircle className="w-3.5 h-3.5" /> {loading ? 'Checking...' : 'Disconnected'}
              </span>
            )}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Supabase Database</h3>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 leading-relaxed">
              PostgreSQL tables (<code className="text-rose-600 dark:text-pink-400 font-mono">posts</code>,{' '}
              <code className="text-rose-600 dark:text-pink-400 font-mono">media</code>) and storage bucket.
            </p>
          </div>
        </div>

        {/* Python API Status */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-200 dark:bg-purple-500/10 dark:border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Server className="w-6 h-6" />
            </div>
            {status?.pythonApiConnected ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-500/30 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Online
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 dark:text-rose-400 dark:bg-rose-950/40 dark:border-rose-500/30 px-2.5 py-1 rounded-full">
                <XCircle className="w-3.5 h-3.5" /> {loading ? 'Checking...' : 'Offline'}
              </span>
            )}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Python Web API</h3>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 leading-relaxed">
              FastAPI service handling slide extraction, image prep, and Instagram publishing calls.
            </p>
          </div>
        </div>

        {/* Instagram Status */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 dark:bg-pink-500/10 dark:border-pink-500/20 flex items-center justify-center text-rose-600 dark:text-pink-400">
              <Instagram className="w-6 h-6" />
            </div>
            {status?.instagramConnected ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-500/30 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Ready
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 dark:text-amber-400 dark:bg-amber-950/40 dark:border-amber-500/30 px-2.5 py-1 rounded-full">
                <XCircle className="w-3.5 h-3.5" /> {loading ? 'Checking...' : 'Not Logged In'}
              </span>
            )}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Instagram Account</h3>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 leading-relaxed">
              {status?.instagramUsername ? (
                <>
                  Logged in as{' '}
                  <strong className="text-rose-600 dark:text-pink-400">
                    @{status.instagramUsername}
                  </strong>
                </>
              ) : (
                'Configure INSTAGRAM_SESSION_ID or credentials in environment variables.'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Database Setup & SQL Migration */}
      <div className="glass-panel p-6 rounded-3xl space-y-3">
        <div className="flex items-center gap-2.5 text-slate-900 dark:text-white font-bold text-base">
          <Terminal className="w-5 h-5 text-rose-600 dark:text-pink-400" />
          <span>Supabase SQL Schema Setup</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
          If you are setting up a fresh Supabase project, execute the SQL script located in{' '}
          <code className="text-rose-600 dark:text-pink-400 font-mono font-medium">supabase/schema.sql</code>{' '}
          inside your Supabase Dashboard &gt; SQL Editor. It creates all tables (
          <code className="text-slate-900 dark:text-zinc-200 font-mono">posts</code>,{' '}
          <code className="text-slate-900 dark:text-zinc-200 font-mono">media</code>,{' '}
          <code className="text-slate-900 dark:text-zinc-200 font-mono">processing_jobs</code>) and configures the public{' '}
          <code className="text-slate-900 dark:text-zinc-200 font-mono">content-creation</code> storage bucket.
        </p>
      </div>

      {/* Environment Variables Reference */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex items-center gap-2.5 text-slate-900 dark:text-white font-bold text-base">
          <Key className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <span>Environment Variables Reference</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-zinc-400">
          Ensure both applications have their environment variables configured in{' '}
          <code className="text-slate-900 dark:text-zinc-200 font-mono">.env.local</code> /{' '}
          <code className="text-slate-900 dark:text-zinc-200 font-mono">.env</code> or in Vercel Project Settings:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 dark:bg-zinc-900/60 dark:border-white/5 space-y-2">
            <span className="text-xs font-bold text-rose-600 dark:text-pink-400 uppercase tracking-wider">
              apps/next (.env.local)
            </span>
            <pre className="text-[11px] font-mono text-slate-200 bg-slate-900 dark:bg-black/40 p-3.5 rounded-xl overflow-x-auto leading-relaxed">
{`NEXT_PUBLIC_SUPABASE_URL=https://xyz.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_pub_...
SUPABASE_SECRET_KEY=sb_sec_...
NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=content-creation
PYTHON_API_URL=http://localhost:8000`}
            </pre>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 dark:bg-zinc-900/60 dark:border-white/5 space-y-2">
            <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
              apps/api (.env)
            </span>
            <pre className="text-[11px] font-mono text-slate-200 bg-slate-900 dark:bg-black/40 p-3.5 rounded-xl overflow-x-auto leading-relaxed">
{`SUPABASE_URL=https://xyz.supabase.co
SUPABASE_SECRET_KEY=sb_sec_...
SUPABASE_STORAGE_BUCKET=content-creation
INSTAGRAM_SESSION_ID=your_instagram_session_id
# Or:
INSTAGRAM_USERNAME=my_account
INSTAGRAM_PASSWORD=my_password`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
