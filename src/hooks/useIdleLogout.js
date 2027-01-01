import { useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { officialHomeUrl } from "@/lib/authReturnTo";

// مدة الخمول قبل تسجيل الخروج التلقائي: 5 دقائق
export const IDLE_TIMEOUT_MS = 5 * 60 * 1000;

const ACTIVITY_EVENTS = [
  "mousedown",
  "mousemove",
  "pointerdown",
  "keydown",
  "touchstart",
  "scroll",
  "wheel",
  "click",
];

/**
 * يسجّل خروج المستخدم تلقائياً إذا لم يوجد نشاط في الحساب لمدة timeoutMs.
 * يُستخدم في بوابة المالك وصفحات الطلاب.
 */
export default function useIdleLogout({ enabled = true, timeoutMs = IDLE_TIMEOUT_MS } = {}) {
  const loggingOutRef = useRef(false);

  useEffect(() => {
    if (!enabled) return undefined;

    loggingOutRef.current = false;
    let lastActivity = Date.now();
    let lastSchedule = 0;
    let timer = null;

    const clearTimer = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };

    const logoutNow = () => {
      if (loggingOutRef.current) return;
      loggingOutRef.current = true;
      clearTimer();
      const home = officialHomeUrl();
      Promise.resolve(base44.auth.logout(home)).catch(() => {
        window.location.href = home;
      });
    };

    const schedule = () => {
      clearTimer();
      const elapsed = Date.now() - lastActivity;
      const remaining = timeoutMs - elapsed;
      if (remaining <= 0) {
        logoutNow();
        return;
      }
      timer = setTimeout(() => {
        if (Date.now() - lastActivity >= timeoutMs) {
          logoutNow();
        } else {
          schedule();
        }
      }, remaining);
    };

    const onActivity = () => {
      const now = Date.now();
      lastActivity = now;
      // لا نعيد ضبط المؤقت مع كل حركة ماوس، مرة كل ثانية تكفي
      if (now - lastSchedule >= 1000) {
        lastSchedule = now;
        schedule();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) return;
      if (Date.now() - lastActivity >= timeoutMs) {
        logoutNow();
      } else {
        schedule();
      }
    };

    schedule();
    ACTIVITY_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, onActivity, { passive: true });
    });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearTimer();
      ACTIVITY_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, onActivity);
      });
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [enabled, timeoutMs]);
}
