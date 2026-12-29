import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Rocket, RefreshCw, Loader2, ExternalLink, CheckCircle2, XCircle, Clock } from "lucide-react";

const POLL_MS = 5000;

function stateBadge(state) {
  if (state === "running") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-3 py-1">
        <Loader2 className="w-3.5 h-3.5 animate-spin" /> جارٍ النشر…
      </span>
    );
  }
  if (state === "success") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 bg-green-50 border border-green-200 rounded-full px-3 py-1">
        <CheckCircle2 className="w-3.5 h-3.5" /> تم النشر بنجاح
      </span>
    );
  }
  if (state === "failed") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-full px-3 py-1">
        <XCircle className="w-3.5 h-3.5" /> فشل النشر
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-full px-3 py-1">
      <Clock className="w-3.5 h-3.5" /> لم يبدأ نشر بعد
    </span>
  );
}

export default function OwnerDeploy() {
  const [st, setSt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const timer = useRef(null);

  async function refresh(silent = false) {
    try {
      const res = await base44.functions.invoke("publishLive", { action: "status" });
      if (res.data?.error && !res.data?.state) {
        if (!silent) setErr(res.data.error);
        return null;
      }
      setSt(res.data);
      setErr("");
      return res.data;
    } catch (e) {
      if (!silent) {
        setErr(e?.response?.data?.error || e?.message || "تعذّر قراءة حالة النشر");
      }
      return null;
    }
  }

  useEffect(() => {
    refresh();
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, []);

  useEffect(() => {
    if (timer.current) {
      window.clearInterval(timer.current);
      timer.current = null;
    }
    if (st?.state === "running") {
      timer.current = window.setInterval(() => refresh(true), POLL_MS);
    }
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [st?.state]);

  async function deploy() {
    const ok = window.confirm(
      "سيتم سحب آخر نسخة من GitHub (فرع main) وبناؤها ونشرها على الموقع الحي: الواجهة والدوال والكيانات. قد تستغرق العملية بضع دقائق. هل تريد المتابعة؟",
    );
    if (!ok) return;
    setBusy(true);
    setErr("");
    try {
      const res = await base44.functions.invoke("publishLive", { action: "start" });
      if (res.data?.error) {
        setErr(res.data.error);
      } else {
        await refresh(true);
      }
    } catch (e) {
      setErr(e?.response?.data?.error || e?.message || "تعذّر بدء النشر");
    } finally {
      setBusy(false);
    }
  }

  const running = st?.state === "running";

  return (
    <div className="rounded-xl border border-white/10 p-4 sm:p-6" style={{ background: "rgba(13,26,53,0.7)" }}>>
      <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-white flex items-center gap-2">
            <Rocket className="w-5 h-5 text-yellow-400" /> نشر الموقع الحي
          </h2>
          <p className="text-white/50 text-sm mt-1 max-w-xl">
            ينشر آخر نسخة مرفوعة على GitHub (فرع main) على الموقع الحي: يسحب الكود ويبني الواجهة
            وينشر الدوال والكيانات على Base44. النشر التلقائي يعمل أيضاً عند كل رفع إلى main.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            onClick={() => refresh()}
            variant="outline"
            className="border-white/15 bg-transparent text-white/70 hover:bg-white/5 hover:text-white"
          >
            <RefreshCw className="w-4 h-4 ml-1.5" /> تحديث الحالة
          </Button>
          <Button
            onClick={deploy}
            disabled={busy || running}
            className="font-bold text-black"
            style={{ background: "linear-gradient(135deg, #F59E0B, #D97706)" }}
          >
            {busy || running ? (
              <><Loader2 className="w-4 h-4 ml-1.5 animate-spin" /> {running ? "جارٍ النشر…" : "جارٍ البدء…"}</>
            ) : (
              <><Rocket className="w-4 h-4 ml-1.5" /> نشر آخر نسخة للموقع الحي</>
            )}
          </Button>
        </div>
      </div>

      {err && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {err}
        </div>
      )}

      {st && (
        <div className="flex items-center gap-3 flex-wrap text-sm">
          {stateBadge(st.state)}
          {st.liveCommit && (
            <span className="text-white/50">
              النسخة الحية الآن: <b dir="ltr" className="font-mono text-white/80">{st.liveCommit}</b>
            </span>
          )}
          {st.headSha && (
            <span className="text-white/40">
              آخر نسخة على GitHub: <b dir="ltr" className="font-mono">{st.headSha}</b>
            </span>
          )}
          {st.startedAt && (
            <span className="text-white/40">
              آخر تشغيل: {new Date(st.startedAt).toLocaleString("ar-SA")}
            </span>
          )}
          {st.runUrl && (
            <a
              href={st.runUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-yellow-400 hover:text-yellow-300"
            >
              تفاصيل النشر على GitHub <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {st?.state === "failed" && (
        <p className="text-white/40 text-xs mt-3">
          افتح رابط التفاصيل لمعرفة سبب الفشل، ثم أصلح المشكلة وأعد النشر.
        </p>
      )}
    </div>
  );
}
