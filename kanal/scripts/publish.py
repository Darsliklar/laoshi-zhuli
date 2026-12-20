#!/usr/bin/env python3
"""Rejalashtirilgan postlarni Telegram kanaliga yuboradi (GitHub Actions ichida ishlaydi).

Ma'lumotlar AES-256-GCM bilan shifrlangan. Kalit: CCM_DATA_KEY (GitHub secret, base64).
Bot token data/secrets.enc ichida (yoki TELEGRAM_BOT_TOKEN muhit o'zgaruvchisida).

  python3 scripts/publish.py               # vaqti kelganlarni yuborish
  python3 scripts/publish.py --post-id ID  # bitta postni hozir yuborish
  python3 scripts/publish.py --dry-run     # hech narsa yubormasdan tekshirish
"""
import argparse, base64, datetime as dt, glob, json, os, pathlib, secrets, shutil, sys, time

import requests
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = pathlib.Path(__file__).resolve().parent.parent
QUEUE = ROOT / "data" / "queue"
HIST = ROOT / "data" / "history"
API = os.environ.get("TG_API", "https://api.telegram.org")
MAGIC = b"CCM1"
CAPTION_LIMIT = 1024
GRACE_H = float(os.environ.get("CCM_GRACE_HOURS", "12"))   # shuncha kechikkan post avtomatik yuborilmaydi
MAX_PER_RUN = int(os.environ.get("CCM_MAX_PER_RUN", "6"))
MAX_ATTEMPTS = 3


def log(*a):
    print(*a, flush=True)


# ---------- shifrlash ----------
class Vault:
    def __init__(self, key_b64):
        raw = base64.b64decode(key_b64.strip())
        if len(raw) != 32:
            raise SystemExit("CCM_DATA_KEY noto'g'ri (32 baytlik base64 bo'lishi kerak)")
        self.g = AESGCM(raw)

    def open(self, data: bytes) -> bytes:
        if data[:4] != MAGIC:
            raise ValueError("fayl formati noto'g'ri")
        return self.g.decrypt(data[4:16], data[16:], None)

    def seal(self, data: bytes) -> bytes:
        iv = secrets.token_bytes(12)
        return MAGIC + iv + self.g.encrypt(iv, data, None)

    def read_json(self, path):
        return json.loads(self.open(pathlib.Path(path).read_bytes()).decode())

    def write_json(self, path, obj):
        p = pathlib.Path(path)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(self.seal(json.dumps(obj, ensure_ascii=False).encode()))


# ---------- vaqt ----------
def now():
    fake = os.environ.get("CCM_NOW")  # faqat sinov uchun
    return parse(fake) if fake else dt.datetime.now(dt.timezone.utc)


def parse(iso):
    return dt.datetime.fromisoformat(str(iso).replace("Z", "+00:00"))


def iso(t):
    return t.astimezone(dt.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


# ---------- yuborish rejasi (js/plan.js bilan bir xil) ----------
def tg_len(html):
    import re, html as H
    return len(H.unescape(re.sub(r"<[^>]*>", "", html or "")).encode("utf-16-le")) // 2


def build_plan(text, media, buttons, opts):
    T = (text or "").strip()
    B = [r for r in (buttons or []) if r]
    items = []
    for m in media or []:
        k = m["kind"]
        if opts.get("asFiles") and k in ("photo", "video"):
            k = "document"
        items.append({**m, "send": k})
    chunk = lambda a: [a[i:i + 10] for i in range(0, len(a), 10)]
    vis = [m for m in items if m["send"] in ("photo", "video")]
    docs = [m for m in items if m["send"] == "document"]
    aud = [m for m in items if m["send"] == "audio"]
    anim = [m for m in items if m["send"] == "animation"]
    steps = []
    for g in chunk(vis) + chunk(docs) + chunk(aud):
        steps.append({"type": "single" if len(g) == 1 else "group", "items": g})
    for a in anim:
        steps.append({"type": "single", "items": [a]})
    if not steps:
        return [{"type": "text", "caption": True, "buttons": B}] if (T or B) else []
    fits = bool(T) and tg_len(T) <= CAPTION_LIMIT and not opts.get("textFirst")
    first = steps[0]
    if fits and (not B or first["type"] == "single"):
        first["caption"] = True
        if first["type"] == "single":
            first["buttons"] = B
    elif T or B:
        ts = {"type": "text", "caption": True, "buttons": B}
        steps.insert(0, ts) if opts.get("textFirst") else steps.append(ts)
    return steps


# ---------- Telegram ----------
class TgError(Exception):
    pass


def call(token, method, data=None, files=None):
    url = f"{API}/bot{token}/{method}"
    for attempt in range(4):
        try:
            r = requests.post(url, data=data if files else None, json=None if files else data, files=files, timeout=180)
        except requests.RequestException as e:
            if attempt < 3:
                time.sleep(3 * (attempt + 1)); continue
            raise TgError(f"Telegram'ga ulanib bo'lmadi: {e}")
        try:
            body = r.json()
        except ValueError:
            body = {}
        if body.get("ok"):
            return body["result"]
        if body.get("error_code") == 429 and attempt < 3:
            time.sleep(int(body.get("parameters", {}).get("retry_after", 5)) + 1); continue
        raise TgError(body.get("description") or f"HTTP {r.status_code}")
    raise TgError("Telegram band")


METHOD = {"photo": ("sendPhoto", "photo"), "video": ("sendVideo", "video"), "audio": ("sendAudio", "audio"),
          "document": ("sendDocument", "document"), "animation": ("sendAnimation", "animation")}


def poll_payload(p):
    """So'rovnoma → sendPoll parametrlari (js/telegram.js pollPayload bilan bir xil). Kanalda so'rovnoma doim anonim."""
    if not p or not p.get("on"):
        return None
    options = [str(x or "").strip() for x in (p.get("options") or [])]
    options = [x for x in options if x]
    q = str(p.get("q") or "").strip()
    if not q or len(options) < 2:
        return None
    o = {"question": q, "options": [{"text": t} for t in options], "is_anonymous": p.get("anon") is not False,
         "type": "quiz" if p.get("type") == "quiz" else "regular"}
    if o["type"] == "quiz":
        o["correct_option_id"] = min(max(0, int(p.get("correct") or 0)), len(options) - 1)
        if str(p.get("expl") or "").strip():
            o["explanation"] = str(p["expl"]).strip()
    elif p.get("multi"):
        o["allows_multiple_answers"] = True
    return o


def send_post(token, chat, post, vault, dry=False):
    opts = post.get("opts") or {}
    text = post.get("text") or ""
    steps = build_plan(text, post.get("media"), post.get("buttons"), opts)
    poll = poll_payload(post.get("poll"))
    if not steps and not poll:
        raise TgError("bo'sh post")
    common = {"chat_id": chat}
    if opts.get("silent"):
        common["disable_notification"] = "true"
    if opts.get("protect"):
        common["protect_content"] = "true"
    kb = lambda B: json.dumps({"inline_keyboard": [[{"text": b["text"], "url": b["url"]} for b in r] for r in B]}) if B else None
    blob = lambda m: vault.open((ROOT / m["path"]).read_bytes())
    if dry:
        log(f"   [dry-run] {len(steps)} ta xabar: " + ", ".join(s["type"] + (f"×{len(s.get('items', []))}" if s.get("items") else "") for s in steps))
        for s in steps:
            for m in s.get("items", []):
                blob(m)  # deshifrlash ishlashini tekshiramiz
        if poll:
            log(f"   [dry-run] + so'rovnoma: {poll['question'][:40]}")
        return []
    ids = []
    for i, s in enumerate(steps):
        if i:
            time.sleep(0.5)
        if s["type"] == "text":
            payload = {"chat_id": chat, "text": text.strip() or "👆", "parse_mode": "HTML",
                       "link_preview_options": {"is_disabled": bool(opts.get("noPreview"))},
                       "disable_notification": bool(opts.get("silent")), "protect_content": bool(opts.get("protect"))}
            if s.get("buttons"):
                payload["reply_markup"] = json.loads(kb(s["buttons"]))
            ids.append(call(token, "sendMessage", payload)["message_id"])
        elif s["type"] == "single":
            m = s["items"][0]
            method, field = METHOD[m["send"]]
            data = dict(common)
            if s.get("caption") and text:
                data.update(caption=text, parse_mode="HTML")
            if m.get("spoiler") and m["send"] in ("photo", "video", "animation"):
                data["has_spoiler"] = "true"
            if m["send"] == "video":
                data["supports_streaming"] = "true"
            if s.get("buttons"):
                data["reply_markup"] = kb(s["buttons"])
            r = call(token, method, data, files={field: (m.get("name") or "file", blob(m), m.get("mime") or "application/octet-stream")})
            ids.append(r["message_id"])
        else:
            data = dict(common)
            files, arr = {}, []
            for j, m in enumerate(s["items"]):
                files[f"f{j}"] = (m.get("name") or f"file{j}", blob(m), m.get("mime") or "application/octet-stream")
                o = {"type": m["send"], "media": f"attach://f{j}"}
                if j == 0 and s.get("caption") and text:
                    o.update(caption=text, parse_mode="HTML")
                if m.get("spoiler") and m["send"] in ("photo", "video"):
                    o["has_spoiler"] = True
                if m["send"] == "video":
                    o["supports_streaming"] = True
                arr.append(o)
            data["media"] = json.dumps(arr, ensure_ascii=False)
            ids += [x["message_id"] for x in call(token, "sendMediaGroup", data, files=files)]
    if poll:
        if ids:
            time.sleep(0.5)
        payload = dict(poll, chat_id=chat, disable_notification=bool(opts.get("silent")), protect_content=bool(opts.get("protect")))
        ids.append(call(token, "sendPoll", payload)["message_id"])
    if opts.get("pin") and ids:
        try:
            call(token, "pinChatMessage", {"chat_id": chat, "message_id": ids[0], "disable_notification": bool(opts.get("silent"))})
        except TgError as e:
            log(f"   ⚠️ pin qilinmadi: {e}")
    return ids


# ---------- tarix ----------
def plain(html, n=220):
    import re, html as H
    t = H.unescape(re.sub(r"<[^>]*>", "", html or ""))
    return t if len(t) <= n else t[: n - 1] + "…"


def write_history(vault, entry):
    t = parse(entry["sent_at"])
    stamp = t.strftime("%Y%m%dT%H%M%SZ")
    p = HIST / t.strftime("%Y-%m") / f"{stamp}_{entry['id']}_{secrets.token_hex(2)}.enc"
    vault.write_json(p, entry)
    return p


def already_sent(vault, pid, at):
    """Oldingi ishga tushishda yuborilgan, lekin commit bo'lmay qolgan postni qayta yubormaslik"""
    for f in sorted(glob.glob(str(HIST / "*" / f"*_{pid}_*.enc")))[-20:]:
        try:
            h = vault.read_json(f)
            if h.get("ok") and h.get("scheduled_at") == at:
                return True
        except Exception:
            pass
    return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--post-id", default="")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    key = os.environ.get("CCM_DATA_KEY", "").strip()
    cfg_p = ROOT / "config.json"
    if not cfg_p.exists():
        log("config.json yo'q — panel hali sozlanmagan. Chiqildi."); return 0
    if not key:
        log("::error::CCM_DATA_KEY secret qo'shilmagan (Settings → Secrets → Actions)"); return 1
    vault = Vault(key)
    cfg = json.loads(cfg_p.read_text())
    chat = os.environ.get("TELEGRAM_CHANNEL_ID") or cfg.get("channel")
    try:
        sec = vault.read_json(ROOT / "data" / "secrets.enc")
    except Exception as e:
        log(f"::error::secrets.enc ochilmadi — CCM_DATA_KEY to'g'rimi? ({e})"); return 1
    token = os.environ.get("TELEGRAM_BOT_TOKEN") or sec.get("botToken")

    files = sorted(QUEUE.glob("*.enc")) if QUEUE.exists() else []
    t0 = now()
    due = []
    for f in files:
        try:
            p = vault.read_json(f)
        except Exception as e:
            log(f"⚠️ {f.name}: ochilmadi ({e})"); continue
        p["_file"] = f
        if a.post_id:
            if p.get("id") == a.post_id:
                due.append(p)
            continue
        at = parse(p["at"])
        if at > t0:
            continue
        late_h = (t0 - at).total_seconds() / 3600
        if late_h > GRACE_H and p.get("repeat", "none") == "none":
            log(f"⏭ {p['id']}: {late_h:.1f} soat kechikkan — avtomatik yuborilmaydi (paneldan ⚡ bilan yuboring)"); continue
        fail = p.get("fail") or {}
        if fail.get("at") == p["at"] and fail.get("n", 0) >= MAX_ATTEMPTS:
            continue
        due.append(p)
    if a.post_id and not due:
        log(f"::error::{a.post_id} navbatda topilmadi"); return 1
    due.sort(key=lambda p: p["at"])
    log(f"Navbatda: {len(files)} · yuboriladi: {min(len(due), MAX_PER_RUN)}")
    changed = False
    for p in due[:MAX_PER_RUN]:
        f = p.pop("_file")
        log(f"▶ {p['id']} · {p.get('title', '')[:60]} · {p['at']}")
        if not a.dry_run and already_sent(vault, p["id"], p["at"]):
            log("   allaqachon yuborilgan — navbatdan olinadi")
            ok, ids, err = True, [], None
        else:
            try:
                ids = send_post(token, chat, p, vault, dry=a.dry_run)
                ok, err = True, None
                log(f"   ✅ yuborildi: {ids}")
            except (TgError, OSError, ValueError) as e:
                ok, ids, err = False, [], str(e)
                log(f"   ❌ {err}")
        if a.dry_run:
            continue
        user = str(chat).lstrip("@") if str(chat).startswith("@") else ""
        entry = {"id": p["id"], "title": p.get("title", ""), "preview": plain(p.get("text")), "media": len(p.get("media") or []),
                 "kinds": sorted({m["kind"] for m in p.get("media") or []}), "scheduled_at": p["at"], "sent_at": iso(now()),
                 "ok": ok, "ids": ids, "link": f"https://t.me/{user}/{ids[0]}" if user and ids else "", "via": "actions"}
        if err:
            entry["error"] = err
        if ok:
            write_history(vault, entry)
        changed = True
        if ok:
            rep = p.get("repeat", "none")
            if rep in ("daily", "weekly"):
                step = dt.timedelta(days=7 if rep == "weekly" else 1)
                nxt = parse(p["at"])
                while nxt <= now():
                    nxt += step
                p["at"] = iso(nxt)
                p.pop("fail", None)
                p["updated"] = iso(now())
                vault.write_json(f, p)
                log(f"   🔁 keyingisi: {p['at']}")
            else:
                f.unlink()
                mdir = ROOT / "media" / p["id"]
                if mdir.exists():
                    shutil.rmtree(mdir)
        else:
            fail = p.get("fail") or {}
            n = fail.get("n", 0) + 1 if fail.get("at") == p["at"] else 1
            p["fail"] = {"at": p["at"], "n": n, "error": err, "last": iso(now())}
            vault.write_json(f, p)
            if n >= MAX_ATTEMPTS:
                write_history(vault, entry)
                log(f"   ⛔ {MAX_ATTEMPTS} marta urinildi — panelda tuzatib qayta saqlang")
    out = os.environ.get("GITHUB_OUTPUT")
    if out:
        with open(out, "a") as fh:
            fh.write(f"changed={'true' if changed else 'false'}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
