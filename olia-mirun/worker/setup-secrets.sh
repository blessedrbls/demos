#!/bin/bash
# Asks for the bot token (input is hidden), finds the chat_id with getUpdates
# and stores both as Worker secrets. Nothing is written to disk or printed.
set -euo pipefail
cd "$(dirname "$0")"

read -rsp 'Встав токен бота від @BotFather і натисни Enter (символи не показуються): ' TOKEN; echo
[[ "$TOKEN" =~ ^[0-9]+:[A-Za-z0-9_-]+$ ]] || { echo 'Це не схоже на токен бота. Запусти ще раз.'; exit 1; }

# The URL goes through stdin so the token does not show up in the process list.
UPDATES=$(printf 'url = "https://api.telegram.org/bot%s/getUpdates"\n' "$TOKEN" | curl -sS --max-time 20 -K -)

CHATS=$(printf '%s' "$UPDATES" | node -e '
  const r = JSON.parse(require("fs").readFileSync(0, "utf8"));
  if (!r.ok) { console.error("Telegram: " + r.description); process.exit(1); }
  const m = new Map();
  for (const u of r.result) {
    const c = (u.message || u.edited_message || u.channel_post || u.my_chat_member || {}).chat;
    if (c) m.set(c.id, (c.title || [c.first_name, c.last_name].filter(Boolean).join(" ") || "").replace(/[\p{Cc}]/gu, " "));
  }
  for (const [id, name] of m) console.log(id + "\t" + name);
') || exit 1

[[ -n "$CHATS" ]] || { echo 'Бот не бачить повідомлень. Напиши йому щось у Telegram і запусти ще раз.'; exit 1; }

echo 'Знайдені чати:'
printf '%s\n' "$CHATS" | nl -w2 -s'. '
N=1
if [[ $(printf '%s\n' "$CHATS" | wc -l) -gt 1 ]]; then read -rp 'Номер чату, куди слати замовлення: ' N; fi
[[ "$N" =~ ^[0-9]+$ ]] || { echo 'Потрібен номер зі списку.'; exit 1; }
CHAT_ID=$(printf '%s\n' "$CHATS" | sed -n "${N}p" | cut -f1)
[[ -n "$CHAT_ID" ]] || { echo 'Такого номера немає.'; exit 1; }

printf '%s' "$TOKEN" | npx --yes wrangler@4 secret put TELEGRAM_TOKEN
printf '%s' "$CHAT_ID" | npx --yes wrangler@4 secret put TELEGRAM_CHAT_ID
echo 'Готово: обидва секрети збережено у Worker.'
