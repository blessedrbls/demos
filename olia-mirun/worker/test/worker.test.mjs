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
  globalThis.fetch = async (url, init) => { sent.push(typeof init.body === 'string' ? JSON.parse(init.body) : { method: url.split('/').pop(), photo: init.body.get('photo'), caption: init.body.get('caption') }); return tg(url); };
  try {
    const headers = origin ? { Origin: origin } : {};
    const res = await worker.fetch(new Request('https://w.test/', { method, headers, body: method === 'POST' ? (typeof body === 'string' || body instanceof FormData ? body : JSON.stringify(body)) : undefined }), env);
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

const withPhoto = (o, bytes = [0xff, 0xd8, 0xff, 0xe0, 1, 2]) => {
  const f = new FormData();
  f.set('order', JSON.stringify(o));
  f.set('photo', new Blob([new Uint8Array(bytes)], { type: 'image/jpeg' }), 'x.jpg');
  return f;
};
test('photo arrives with the order as its caption', async () => {
  const { res, sent } = await send(withPhoto(order));
  assert.equal(res.status, 200); assert.equal(sent.length, 1);
  assert.equal(sent[0].method, 'sendPhoto'); assert.equal(sent[0].photo.size, 6);
  assert.match(sent[0].caption, /^🎂 Нове замовлення/); assert.doesNotMatch(sent[0].caption, /попросіть надіслати/);
});
test('if the photo fails, the order still arrives as text', async () => {
  const { res, sent } = await send(withPhoto(order), { tg: url => new Response('', { status: url.endsWith('sendPhoto') ? 400 : 200 }) });
  assert.equal(res.status, 200); assert.match(sent[1].text, /попросіть надіслати/);
});
test('a file that is not a JPEG is not forwarded', async () => {
  const { sent } = await send(withPhoto(order, [0x3c, 0x68, 0x74]));
  assert.equal(sent.length, 1); assert.match(sent[0].text, /попросіть надіслати/);
});
test('a text too long for a caption goes separately', async () => {
  const { res, sent } = await send(withPhoto({ ...order, decor: 'а'.repeat(600), name: 'б'.repeat(80), filling: 'в'.repeat(80) }));
  assert.equal(res.status, 200);
  const all = sent.map(m => m.text || m.caption).join('');
  assert.match(all, /а{600}/); assert.ok(sent.every(m => (m.caption || '').length <= 1024));
});
