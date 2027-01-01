/**
 * أدوات مشتركة للتعامل مع PayPal REST API (Orders v2).
 * الإعدادات من أسرار التطبيق:
 *   PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET  (من PayPal Developer Dashboard → Apps & Credentials)
 *   PAYPAL_ENV = live (افتراضي) أو sandbox
 * قاعدة التحويل: PayPal لا يدعم الريال السعودي كعملة معاملة، فالمبلغ يُحوَّل إلى الدولار الأمريكي.
 */
import { secrets } from 'base44:runtime';

export function paypalBaseUrl(): string {
  const env = (secrets.get('PAYPAL_ENV') || 'live').trim().toLowerCase();
  return env === 'sandbox' ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com';
}

export async function getPaypalAccessToken(): Promise<string> {
  const clientId = (secrets.get('PAYPAL_CLIENT_ID') || '').trim();
  const clientSecret = (secrets.get('PAYPAL_CLIENT_SECRET') || '').trim();
  if (!clientId || !clientSecret) throw new Error('PAYPAL_NOT_CONFIGURED');
  const auth = btoa(`${clientId}:${clientSecret}`);
  const res = await fetch(`${paypalBaseUrl()}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error('PAYPAL_AUTH_FAILED');
  const data: any = await res.json();
  if (!data?.access_token) throw new Error('PAYPAL_AUTH_FAILED');
  return data.access_token;
}

export async function paypalApi(path: string, init: RequestInit = {}): Promise<any> {
  const token = await getPaypalAccessToken();
  const res = await fetch(`${paypalBaseUrl()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const message =
      data?.message || data?.details?.[0]?.description || data?.error_description || `PAYPAL_HTTP_${res.status}`;
    const err: any = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
