/**
 * rich_handler.js — Registry callback untuk balasan tombol/list (native flow).
 * Dipakai game Werewolf & fitur interaktif lain yang menunggu aksi user.
 * Dilengkapi auto-cleanup TTL untuk mencegah memory leak.
 */
const DEFAULT_TTL_MS = 15 * 60 * 1000; // 15 menit
const richHandlers = new Map(); // id -> { handler, expireAt }

export function onRichReply(id, handler, ttlMs = DEFAULT_TTL_MS) {
    richHandlers.set(id, {
        handler,
        expireAt: Date.now() + ttlMs
    });
}

export function offRichReply(id) {
    richHandlers.delete(id);
}

export function getRichHandler(id) {
    const entry = richHandlers.get(id);
    if (!entry) return undefined;
    if (Date.now() > entry.expireAt) {
        richHandlers.delete(id);
        return undefined;
    }
    return entry.handler;
}

// Pruning berkala handler kadaluarsa tiap 5 menit
const pruneTimer = setInterval(() => {
    const now = Date.now();
    for (const [id, entry] of richHandlers) {
        if (now > entry.expireAt) {
            richHandlers.delete(id);
        }
    }
}, 5 * 60 * 1000);
if (pruneTimer.unref) pruneTimer.unref();

export default { onRichReply, offRichReply, getRichHandler };
