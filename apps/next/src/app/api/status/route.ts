import { NextResponse } from 'next/server';
import { getServiceSupabase } from '../../../lib/supabase';
import { getPythonApiUrl } from '@/lib/python-url';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET() {
  let supabaseConnected = false;
  let pythonApiConnected = false;
  let instagramConnected = false;
  let instagramUsername = '';

  // 1. Check Supabase
  try {
    const supabase = getServiceSupabase();
    const { error } = await supabase.from('posts').select('id', { head: true, count: 'exact' });
    supabaseConnected = !error;
  } catch {
    supabaseConnected = false;
  }

  // 2. Check Python API & Instagram status
  try {
    const res = await fetch(getPythonApiUrl('/api/instagram/status'), {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      pythonApiConnected = true;
      const data = await res.json();
      instagramConnected = Boolean(data.logged_in);
      instagramUsername = data.username || '';
    }
  } catch {
    // If instagram status failed, check health endpoint
    try {
      const healthRes = await fetch(getPythonApiUrl('/health'), {
        cache: 'no-store',
        signal: AbortSignal.timeout(3000),
      });
      pythonApiConnected = healthRes.ok;
    } catch {
      pythonApiConnected = false;
    }
  }

  return NextResponse.json({
    supabaseConnected,
    pythonApiConnected,
    instagramConnected,
    instagramUsername,
  });
}
