import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { secrets } from 'base44:runtime';

// زر «نشر آخر نسخة للموقع الحي» في بوابة المالك.
// يشغّل سير عمل GitHub Actions (publish-live.yml) الذي يسحب آخر main ويبني الواجهة
// وينشر الباك إند (الكيانات والدوال) والموقع على Base44.
const REPO = 'kamel1883-ops/shrm-in-arabic';
const WORKFLOW_FILE = 'publish-live.yml';
const SITE_URL = 'https://shrm-in-arabic.base44.app';
const GH_API = 'https://api.github.com';

function ghHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'shrm-in-arabic-owner-portal',
    'Content-Type': 'application/json',
  };
}

async function getLiveCommit(): Promise<string | null> {
  try {
    const res = await fetch(`${SITE_URL}/version.json?t=${Date.now()}`, {
      headers: { 'Cache-Control': 'no-cache' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data?.commit === 'string' ? data.commit : null;
  } catch {
    return null;
  }
}

async function getLatestRun(token: string) {
  const res = await fetch(
    `${GH_API}/repos/${REPO}/actions/workflows/${WORKFLOW_FILE}/runs?branch=main&per_page=1`,
    { headers: ghHeaders(token) },
  );
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`GitHub runs error (${res.status}): ${detail.slice(0, 200)}`);
  }
  const data = await res.json();
  return data?.workflow_runs?.[0] || null;
}

function mapRunState(run: any): 'idle' | 'running' | 'success' | 'failed' {
  if (!run) return 'idle';
  if (run.status !== 'completed') return 'running';
  return run.conclusion === 'success' ? 'success' : 'failed';
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const ownerEmail = (secrets.get('OWNER_EMAIL') || '').trim().toLowerCase();
    if (!ownerEmail || user.email.trim().toLowerCase() !== ownerEmail) {
      return Response.json({ error: 'Forbidden — owner only' }, { status: 403 });
    }

    const token = (secrets.get('GITHUB_PUBLISH_TOKEN') || '').trim();
    if (!token) {
      return Response.json(
        { error: 'النشر التلقائي غير مهيأ: أضف السر GITHUB_PUBLISH_TOKEN في إعدادات التطبيق ثم أعد المحاولة.' },
        { status: 503 },
      );
    }

    let body: any = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }
    const action = body?.action === 'start' ? 'start' : 'status';

    if (action === 'start') {
      const latest = await getLatestRun(token);
      if (latest && latest.status !== 'completed') {
        return Response.json({ started: false, alreadyRunning: true, state: 'running' });
      }
      const res = await fetch(
        `${GH_API}/repos/${REPO}/actions/workflows/${WORKFLOW_FILE}/dispatches`,
        {
          method: 'POST',
          headers: ghHeaders(token),
          body: JSON.stringify({ ref: 'main' }),
        },
      );
      if (res.status !== 204 && !res.ok) {
        const detail = await res.text().catch(() => '');
        return Response.json(
          { error: `تعذّر بدء النشر (GitHub ${res.status}). ${detail.slice(0, 200)}` },
          { status: 502 },
        );
      }
      return Response.json({ started: true, state: 'running' });
    }

    // status
    let run: any = null;
    try {
      run = await getLatestRun(token);
    } catch (err: any) {
      return Response.json({ error: err.message || 'تعذّر قراءة حالة النشر' }, { status: 502 });
    }

    const liveCommit = await getLiveCommit();
    return Response.json({
      state: mapRunState(run),
      startedAt: run?.run_started_at || run?.created_at || null,
      finishedAt: run?.updated_at && run?.status === 'completed' ? run.updated_at : null,
      headSha: run?.head_sha ? String(run.head_sha).slice(0, 7) : null,
      runUrl: run?.html_url || null,
      liveCommit,
      error: run?.status === 'completed' && run?.conclusion !== 'success' ? (run?.conclusion || 'failed') : null,
    });
  } catch (error: any) {
    console.error('publishLive error:', error?.message);
    return Response.json({ error: error?.message || 'خطأ غير متوقع' }, { status: 500 });
  }
}
