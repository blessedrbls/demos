const ALLOWED_ORIGIN = 'https://blessedrbls.github.io';
const MAX_BODY = 8000; // characters of order JSON
const MAX_PHOTO = 5 * 1024 * 1024; // the site shrinks photos well below this
const MAX_CAPTION = 1024; // Telegram limit for text under a photo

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
    typeof o.weight === 'number' && o.weight >= 2 && o.weight <= 30 && Number.isInteger(o.weight * 2) &&
    (o.price === null || (typeof o.price === 'number' && o.price > 0 && o.price <= 200000)) &&
    /^\d{4}-\d{2}-\d{2}$/.test(o.date) &&
    o.decor.length <= 600 &&
    o.name.length >= 1 && o.name.length <= 80 &&
    /^\+380\d{9}$/.test(o.phone);
  return ok ? o : null;
}

export function formatOrder(o, photoAttached = false) {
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
  if (o.hasPhoto && !photoAttached) lines.push('📷 Фото: клієнт додав фото, попросіть надіслати в месенджер');
  lines.push(`👤 Ім'я: ${o.name}`, `📞 Телефон: ${o.phone}`);
  return lines.join('\n');
}

// The site sends a form with "order" (JSON) and, optionally, "photo" (JPEG).
async function readRequest(request) {
  if (!(request.headers.get('Content-Type') || '').startsWith('multipart/form-data')) {
    return { raw: await request.text(), photo: null };
  }
  const form = await request.formData();
  const raw = form.get('order');
  const file = form.get('photo');
  return { raw: typeof raw === 'string' ? raw : '', photo: await checkPhoto(file) };
}

async function checkPhoto(file) {
  if (!file || typeof file === 'string' || file.size > MAX_PHOTO) return null;
  const head = new Uint8Array(await file.slice(0, 3).arrayBuffer());
  const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  return isJpeg ? file : null;
}

async function telegram(env, method, init, timeout) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_TOKEN}/${method}`, {
      method: 'POST', ...init, signal: AbortSignal.timeout(timeout)
    });
    if (!res.ok) console.error('Telegram answered', method, res.status);
    return res.ok;
  } catch {
    console.error('Telegram request failed', method);
    return false;
  }
}

function sendText(env, text) {
  return telegram(env, 'sendMessage', {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, link_preview_options: { is_disabled: true } })
  }, 10000);
}

function sendPhoto(env, photo, caption) {
  const body = new FormData();
  body.set('chat_id', env.TELEGRAM_CHAT_ID);
  body.set('photo', photo, 'reference.jpg');
  if (caption) body.set('caption', caption);
  return telegram(env, 'sendPhoto', { body }, 20000);
}

async function sendOrder(env, order, photo) {
  if (photo) {
    const text = formatOrder(order, true);
    if (text.length <= MAX_CAPTION) {
      if (await sendPhoto(env, photo, text)) return true;
    } else if (await sendPhoto(env, photo, '')) {
      return sendText(env, text);
    }
  }
  // No photo, or it did not go through: the order itself must still arrive.
  return sendText(env, formatOrder(order));
}

export default {
  async fetch(request, env) {
    if (request.headers.get('Origin') !== ALLOWED_ORIGIN) return new Response('Forbidden', { status: 403 });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (request.method !== 'POST') return reply(405, { ok: false });
    if (Number(request.headers.get('Content-Length')) > MAX_PHOTO + MAX_BODY * 4) return reply(413, { ok: false });

    let data, photo;
    try {
      const body = await readRequest(request);
      if (body.raw.length > MAX_BODY) return reply(413, { ok: false });
      data = JSON.parse(body.raw);
      photo = body.photo;
    } catch { return reply(400, { ok: false }); }

    // Honeypot: people never see this field. Bots get a normal-looking answer.
    if (data?.website) return reply(200, { ok: true });

    const order = parseOrder(data);
    if (!order) return reply(400, { ok: false });

    const ok = await sendOrder(env, order, photo);
    return reply(ok ? 200 : 502, { ok });
  }
};
