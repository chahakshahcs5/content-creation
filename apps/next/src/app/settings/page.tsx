'use client';

import React, { useEffect, useState } from 'react';
import { fetchStatus } from '../../lib/api-client';
import { SystemStatus } from '../../types';
import { Database, Instagram, Server, CheckCircle2, XCircle, RefreshCw, Key, ShieldCheck, Terminal, HelpCircle } from 'lucide-react';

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">System & Settings</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Verify Supabase, Python API, and Instagram connections.
          </p>
        </div>

        <button
          type="button"
          onClick={checkConnectivity}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-zinc-300 bg-zinc-800 hover:bg-zinc-700 border border-white/5 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Status</span>
        </button>
      </div>

      {/* Connectivity Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Supabase Status */}
        <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Database className="w-6 h-6" />
            </div>
            {status?.supabaseConnected ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Connected
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-semibold text-rose-400 bg-rose-950/40 border border-rose-500/30 px-2.5 py-1 rounded-full">
                <XCircle className="w-3.5 h-3.5" /> Disconnected
              </span>
            )}
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Supabase Database</h3>
            <p className="text-xs text-zinc-400 mt-1">
              PostgreSQL tables (<code className="text-pink-400">posts</code>,{' '}
              <code className="text-pink-400">media</code>) and file storage bucket.
            </p>
          </div>
        </div>

        {/* Python API Status */}
        <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Server className="w-6 h-6" />
            </div>
            {status?.pythonApiConnected ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Online
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-semibold text-rose-400 bg-rose-950/40 border border-rose-500/30 px-2.5 py-1 rounded-full">
                <XCircle className="w-3.5 h-3.5" /> Offline
              </span>
            )}
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Python Web API</h3>
            <p className="text-xs text-zinc-400 mt-1">
              FastAPI service handling watermark removal, slide extraction, and Instagram instagrapi calls.
            </p>
          </div>
        </div>

        {/* Instagram Status */}
        <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
              <Instagram className="w-6 h-6" />
            </div>
            {status?.instagramConnected ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Ready
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-950/40 border border-amber-500/30 px-2.5 py-1 rounded-full">
                <XCircle className="w-3.5 h-3.5" /> Not Logged In
              </span>
            )}
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Instagram Account</h3>
            <p className="text-xs text-zinc-400 mt-1">
              {status?.instagramUsername ? (
                <>
                  Logged in as <strong className="text-pink-400">@{status.instagramUsername}</strong>
                </>
              ) : (
                'Configure INSTAGRAM_SESSION_ID or credentials in .env.'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Database Setup & SQL Migration */}
      <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
        <div className="flex items-center gap-2.5 text-white font-bold text-base">
          <Terminal className="w-5 h-5 text-pink-400" />
          <span>Supabase SQL Schema Setup</span>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed">
          If you are setting up a fresh Supabase project, execute the SQL script located in{' '}
          <code className="text-pink-400 font-mono">supabase/schema.sql</code> inside your Supabase
          Dashboard &gt; SQL Editor. It creates all tables (<code className="text-zinc-200">posts</code>,{' '}
          <code className="text-zinc-200">media</code>, <code className="text-zinc-200">processing_jobs</code>)
          and creates the public <code className="text-zinc-200">content-creation</code> storage bucket.
        </p>
      </div>

      {/* Environment Variables Reference */}
      <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
        <div className="flex items-center gap-2.5 text-white font-bold text-base">
          <Key className="w-5 h-5 text-purple-400" />
          <span>Environment Variables Reference</span>
        </div>
        <p className="text-xs text-zinc-400">
          Make sure both applications have their environment variables set up properly in their local{' '}
          <code className="text-zinc-200">.env.local</code> / <code className="text-zinc-200">.env</code> files
          or in Vercel Project Settings:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2">
            <span className="text-xs font-bold text-pink-400 uppercase tracking-wider">
              apps/web-next (.env.local)
            </span>
            <pre className="text-[11px] font-mono text-zinc-400 bg-black/40 p-3 rounded-xl overflow-x-auto leading-relaxed">
{`NEXT_PUBLIC_SUPABASE_URL=https://xyz.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_pub_...
SUPABASE_SECRET_KEY=sb_sec_...
NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=content-creation
PYTHON_API_URL=http://localhost:8000`}
            </pre>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">
              apps/python-api (.env)
            </span>
            <pre className="text-[11px] font-mono text-zinc-400 bg-black/40 p-3 rounded-xl overflow-x-auto leading-relaxed">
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
