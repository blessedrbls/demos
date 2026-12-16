const ALLOWED_ORIGIN = 'https://blessedrbls.github.io';
const MAX_BODY = 8000; // characters

const CORS = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
  'Vary': 'Origin'
};

const reply = (status, body) => Response.json(body, { status, headers: CORS });

// One-line text: no control characters or line breaks, so a field cannot fake other lines.
const line = v => typeof v === 'string' ? v.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, ' ').trim() : '';

export function parseOrder(d) {
  if (!d || typeof d !== 'object') return null;
  const o = {
    filling: line(d.filling),
    weight: d.weight,
    price: d.price ?? null,
    date: line(d.date),
    rush: d.rush === true,
    decor: typeof d.decor === 'string' ? d.decor.trim() : '',
    hasPhoto: d.hasPhoto === true,
    name: line(d.name),
    phone: line(d.phone)
  };
  const ok =
    o.filling.length >= 1 && o.filling.length <= 80 &&
    typeof o.weight === 'number' && o.weight >= 1 && o.weight <= 30 && Number.isInteger(o.weight * 2) &&
    (o.price === null || (typeof o.price === 'number' && o.price > 0 && o.price <= 200000)) &&
    /^\d{4}-\d{2}-\d{2}$/.test(o.date) &&
    o.decor.length <= 600 &&
    o.name.length >= 1 && o.name.length <= 80 &&
    /^\+380\d{9}$/.test(o.phone);
  return ok ? o : null;
}

export function formatOrder(o) {
  const n = v => v.toLocaleString('uk-UA');
  const lines = [
    '🎂 Нове замовлення',
    `🍰 Начинка: ${o.filling}`,
    `⚖️ Вага: ${n(o.weight)} кг`,
    `💰 Орієнтовна ціна: ${o.price === null ? 'за запитом' : n(o.price) + ' грн'}`,
    `📅 Дата: ${o.date.split('-').reverse().join('.')}`,
    `⏰ Торт на завтра: ${o.rush ? 'так' : 'ні'}`,
    `🎨 Декор: ${o.decor || 'без побажань'}`
  ];
  if (o.hasPhoto) lines.push('📷 Фото: клієнт додав фото, попросіть надіслати в месенджер');
  lines.push(`👤 Ім'я: ${o.name}`, `📞 Телефон: ${o.phone}`);
  return lines.join('\n');
}

export default {
  async fetch(request, env) {
    if (request.headers.get('Origin') !== ALLOWED_ORIGIN) return new Response('Forbidden', { status: 403 });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (request.method !== 'POST') return reply(405, { ok: false });

    if (Number(request.headers.get('Content-Length')) > MAX_BODY * 4) return reply(413, { ok: false });
    const raw = await request.text();
    if (raw.length > MAX_BODY) return reply(413, { ok: false });

    let data;
    try { data = JSON.parse(raw); } catch { return reply(400, { ok: false }); }

    // Honeypot: people never see this field. Bots get a normal-looking answer.
    if (data?.website) return reply(200, { ok: true });

    const order = parseOrder(data);
    if (!order) return reply(400, { ok: false });

    try {
      const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: formatOrder(order),
          link_preview_options: { is_disabled: true }
        }),
        signal: AbortSignal.timeout(10000)
      });
      if (!res.ok) {
        console.error('Telegram answered', res.status);
        return reply(502, { ok: false });
      }
    } catch {
      console.error('Telegram request failed');
      return reply(502, { ok: false });
    }
    return reply(200, { ok: true });
  }
};
