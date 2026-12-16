// Run: node --test worker/test/worker.test.mjs   (Telegram is faked)
import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

const ORIGIN = 'https://blessedrbls.github.io';
const env = { TELEGRAM_TOKEN: 'fake', TELEGRAM_CHAT_ID: '1' };
const order = { filling: 'Спартак', weight: 1.5, price: 1620, date: '2026-12-17', rush: true, decor: 'Рожевий', hasPhoto: true, name: 'Тест', phone: '+380971234567', website: '' };

async function send(body, { origin = ORIGIN, method = 'POST', tg = () => new Response('{}') } = {}) {
  const sent = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => { sent.push(JSON.parse(init.body)); return tg(); };
  try {
    const headers = origin ? { Origin: origin } : {};
    const res = await worker.fetch(new Request('https://w.test/', { method, headers, body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined }), env);
    return { res, sent };
  } finally { globalThis.fetch = real; }
}

test('valid order reaches Telegram', async () => {
  const { res, sent } = await send(order);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.match(sent[0].text, /^🎂 Нове замовлення\n🍰 Начинка: Спартак\n⚖️ Вага: 1,5 кг\n💰 Орієнтовна ціна: 1\s620 грн\n📅 Дата: 17\.12\.2026\n⏰ Торт на завтра: так\n🎨 Декор: Рожевий\n📷 Фото: клієнт додав фото, попросіть надіслати в месенджер\n👤 Ім'я: Тест\n📞 Телефон: \+380971234567$/);
});
test('other origins are refused', async () => {
  for (const origin of ['https://evil.example', null]) {
    const { res, sent } = await send(order, { origin });
    assert.equal(res.status, 403); assert.equal(sent.length, 0);
  }
});
test('preflight', async () => { assert.equal((await send(null, { method: 'OPTIONS' })).res.status, 204); });
test('honeypot looks fine but sends nothing', async () => {
  const { res, sent } = await send({ ...order, website: 'x' });
  assert.equal(res.status, 200); assert.equal(sent.length, 0);
});
test('bad or oversized input is refused', async () => {
  for (const patch of [{ name: 'а'.repeat(81) }, { decor: 'а'.repeat(601) }, { filling: '' }, { weight: 0.5 }, { weight: 1.3 }, { phone: '123' }, { date: 'x' }, { price: 'free' }]) {
    const { res, sent } = await send({ ...order, ...patch });
    assert.equal(res.status, 400, JSON.stringify(patch).slice(0, 40)); assert.equal(sent.length, 0);
  }
  assert.equal((await send('x'.repeat(9000))).res.status, 413);
  assert.equal((await send('{')).res.status, 400);
  assert.equal((await send('null')).res.status, 400);
});
test('line breaks in the name cannot fake lines', async () => {
  const { sent } = await send({ ...order, name: 'А\nТелефон: 0' });
  assert.match(sent[0].text, /Ім'я: А Телефон: 0\n/);
});
test('Telegram failure is reported', async () => {
  assert.equal((await send(order, { tg: () => new Response('', { status: 401 }) })).res.status, 502);
  assert.equal((await send(order, { tg: () => { throw new Error('net'); } })).res.status, 502);
});
