import { NextRequest, NextResponse } from 'next/server';
import { getPythonApiUrl } from '@/lib/python-url';

export const dynamic = 'force-dynamic';
export const maxDuration = 120; // 2 minutes

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const targetUrl = getPythonApiUrl('/api/process');

    const pyRes = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId: id }),
    });

    if (!pyRes.ok) {
      const errDetail = await pyRes.text();
      return NextResponse.json({ error: errDetail }, { status: pyRes.status });
    }

    const data = await pyRes.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
