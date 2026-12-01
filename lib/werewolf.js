/**
 * © JamvanHax0r — Fiony Bot
 * Hapus credit gak bikin u jago dumbass.
 * Hargai sebagaimana u mau dihargai.
 * werewolf.js — Engine game Werewolf (WW) buat grup WA.
 */

import './config.js';
import { onRichReply, offRichReply } from './rich_handler.js';

/** Nomor bot dari objek client (pengganti getBotNumberFromClient milik /opt/wa). */
const getBotNumberFromClient = (client) =>
  String(client?.user?.id || client?.user?.jid || client?._botJid || '')
    .split('@')[0]
    .split(':')[0]
    .replace(/[^0-9]/g, '');

const GAMES = (globalThis.JH_WW_GAMES ??= new Map());

export const MIN_PLAYERS = 5;
export const MAX_PLAYERS = 20;
export const LOBBY_TIMEOUT_MS = 180_000; // 3 menit timeout jika < 5 pemain

const NIGHT_MS = 120_000;
const MIN_NIGHT_MS = 30_000;
const VOTE_MS = 90_000;
const HUNTER_MS = 60_000;
const REMINDER_BEFORE_MS = 30_000;

// ponytail: global.t di module-scope → bahasa ter-freeze saat import; pindah ke getter kalau setLang runtime harus live.
export const TEAM = {
  warga: { emoji: '🟢', name: global.t('ww.team_warga'), goal: global.t('ww.goal_warga') },
  wolf: { emoji: '🔴', name: global.t('ww.team_wolf'), goal: global.t('ww.goal_wolf') }
};

export const ROLE_INFO = {
  werewolf: {
    team: 'wolf',
    emoji: '🐺',
    name: global.t('ww.role_werewolf_name'),
    desc: global.t('ww.role_werewolf_desc')
  },
  sorcerer: {
    team: 'wolf',
    emoji: '🧙',
    name: global.t('ww.role_sorcerer_name'),
    desc: global.t('ww.role_sorcerer_desc')
  },
  seer: {
    team: 'warga',
    emoji: '🔮',
    name: global.t('ww.role_seer_name'),
    desc: global.t('ww.role_seer_desc')
  },
  doctor: {
    team: 'warga',
    emoji: '💉',
    name: global.t('ww.role_doctor_name'),
    desc: global.t('ww.role_doctor_desc')
  },
  hunter: {
    team: 'warga',
    emoji: '🏹',
    name: global.t('ww.role_hunter_name'),
    desc: global.t('ww.role_hunter_desc')
  },
  villager: {
    team: 'warga',
    emoji: '👤',
    name: global.t('ww.role_villager_name'),
    desc: global.t('ww.role_villager_desc')
  }
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cut = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1) + '…' : String(s));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const fmtSec = (ms) => global.t('ww.fmt_sec', { n: Math.round(ms / 1000) });
const LINE = '━━━━━━━━━━━━━━━━━━';

const NIGHT_INTRO = [
  (n) => global.t('ww.night_intro_1', { n }),
  (n) => global.t('ww.night_intro_2', { n }),
  (n) => global.t('ww.night_intro_3', { n }),
  (n) => global.t('ww.night_intro_4', { n })
];

const DAWN_INTRO = [
  (n) => global.t('ww.dawn_intro_1', { n }),
  (n) => global.t('ww.dawn_intro_2', { n }),
  (n) => global.t('ww.dawn_intro_3', { n })
];

const WOLF_KILL = [
  (n) => global.t('ww.wolf_kill_1', { n }),
  (n) => global.t('ww.wolf_kill_2', { n }),
  (n) => global.t('ww.wolf_kill_3', { n }),
  (n) => global.t('ww.wolf_kill_4', { n })
];

const QUIET_NIGHT = [global.t('ww.quiet_night_1'), global.t('ww.quiet_night_2')];

const DOCTOR_SAVE = [global.t('ww.doctor_save_1'), global.t('ww.doctor_save_2')];

const EXECUTION = [
  (n) => global.t('ww.execution_1', { n }),
  (n) => global.t('ww.execution_2', { n }),
  (n) => global.t('ww.execution_3', { n })
];

const TIE_TEXT = [global.t('ww.tie_text_1'), global.t('ww.tie_text_2')];

const NO_VOTE_TEXT = [global.t('ww.no_vote_text_1')];

function sendText(client, jid, text) {
  if (client.sendMessage) return client.sendMessage(jid, { text: String(text) }).catch(() => {});
  return client.message.send(jid, String(text)).catch(() => {});
}

function sendButtons(client, jid, text, footer, buttons) {
  const content = {
    interactiveMessage: {
      body: { text },
      footer: { text: footer },
      nativeFlowMessage: { buttons, messageVersion: 1 }
    }
  };
  if (client.sendMessage) return client.sendMessage(jid, content).catch(() => {});
  return client.message.send(jid, content).catch(() => {});
}

const quickReply = (label, id) => ({
  name: 'quick_reply',
  buttonParamsJson: JSON.stringify({ display_text: cut(label, 20), id })
});

async function dm(client, jid, text) {
  for (let i = 0; i < 2; i++) {
    try {
      if (client.sendMessage) {
        await client.sendMessage(jid, { text: String(text) });
      } else {
        await client.message.send(jid, String(text));
      }
      return true;
    } catch {
      await sleep(1500);
    }
  }
  return false;
}

function clearLobbyTimer(game) {
  if (game?.lobbyTimer) {
    clearTimeout(game.lobbyTimer);
    game.lobbyTimer = null;
  }
}

function startLobbyTimer(game) {
  clearLobbyTimer(game);
  game.lobbyTimer = setTimeout(async () => {
    if (!game || game.stopped || game.phase !== 'lobby') return;
    if (game.players.size < MIN_PLAYERS) {
      const jid = game.groupJid;
      const size = game.players.size;
      stopGame(jid);
      await sendText(
        game.client,
        jid,
        global.t('ww.lobby_timeout', { size, min: MIN_PLAYERS })
      ).catch(() => {});
    }
  }, LOBBY_TIMEOUT_MS);
}

export function getWwKey(client, groupJid) {
  const botNum = getBotNumberFromClient(client) || 'main';
  return `${botNum}_${groupJid}`;
}

export function getGame(groupJid, client = null) {
  if (client) {
    const key = getWwKey(client, groupJid);
    if (GAMES.has(key)) return GAMES.get(key);
  }
  // Fallback: cari sesi di groupJid tersebut
  for (const [key, g] of GAMES.entries()) {
    if (key.endsWith(`_${groupJid}`) || key === groupJid) return g;
  }
  return null;
}

export function createGame(groupJid, hostJid, hostName, client) {
  const key = getWwKey(client, groupJid);
  const botNum = getBotNumberFromClient(client) || 'main';
  const game = {
    key,
    botNum,
    groupJid,
    hostJid,
    client,
    phase: 'lobby',
    players: new Map(),
    dayNumber: 0,
    stopped: false
  };
  game.players.set(hostJid, { jid: hostJid, name: hostName, role: null, alive: true });
  GAMES.set(key, game);
  saveWwState(game);
  startLobbyTimer(game);
  return game;
}

export function joinGame(game, jid, name) {
  if (game.phase !== 'lobby') return global.t('ww.err_game_running');
  if (game.players.has(jid)) return global.t('ww.err_already_joined');
  if (game.players.size >= MAX_PLAYERS) return global.t('ww.err_lobby_full', { max: MAX_PLAYERS });
  game.players.set(jid, { jid, name, role: null, alive: true });
  saveWwState(game);
  return null;
}

export function leaveGame(game, jid) {
  if (game.phase !== 'lobby') return global.t('ww.err_cannot_leave');
  if (!game.players.has(jid)) return global.t('ww.err_not_joined');
  if (jid === game.hostJid) return global.t('ww.err_host_leave');
  game.players.delete(jid);
  saveWwState(game);
  return null;
}

export function stopGame(groupJid, client = null) {
  let targetKey = null;
  let game = null;

  if (client) {
    const key = getWwKey(client, groupJid);
    if (GAMES.has(key)) {
      targetKey = key;
      game = GAMES.get(key);
    }
  }

  if (!game) {
    for (const [k, g] of GAMES.entries()) {
      if (k.endsWith(`_${groupJid}`) || k === groupJid) {
        targetKey = k;
        game = g;
        break;
      }
    }
  }

  if (game && targetKey) {
    clearLobbyTimer(game);
    game.stopped = true;
    game.phase = 'ended';
    GAMES.delete(targetKey);
    removeWwState(targetKey);
  }
}

const alivePlayers = (game) => [...game.players.values()].filter((p) => p.alive);
const isWolfTeam = (p) => ROLE_INFO[p.role].team === 'wolf';

export function computeRoleList(n) {
  const wolves = Math.max(1, Math.floor(n / 4));
  let remaining = n - wolves;
  const specials = [];
  if (remaining >= 1) specials.push('seer');
  if (remaining >= 2) specials.push('doctor');
  if (remaining >= 3) specials.push('hunter');
  if (n >= 6 && remaining - specials.length >= 1) specials.push('sorcerer');
  remaining -= specials.length;
  return [
    ...Array(wolves).fill('werewolf'),
    ...specials,
    ...Array(Math.max(0, remaining)).fill('villager')
  ];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildRoleCard(game, p) {
  const info = ROLE_INFO[p.role];
  const team = TEAM[info.team];
  let text = global.t('ww.role_card_header', {
    line: LINE,
    emoji: info.emoji,
    name: info.name.toUpperCase(),
    team_emoji: team.emoji,
    team_name: team.name,
    goal: team.goal,
    desc: info.desc
  });

  if (info.team === 'wolf') {
    const mates = [...game.players.values()]
      .filter((x) => x.jid !== p.jid && isWolfTeam(x))
      .map((x) => `• ${x.name} — ${ROLE_INFO[x.role].emoji} ${ROLE_INFO[x.role].name}`);
    text += global.t('ww.role_card_mates', {
      mates: mates.length ? mates.join('\n') : global.t('ww.role_card_solo')
    });
  } else {
    text += global.t('ww.role_card_civ');
  }
  return text;
}

export async function resendRole(game, jid) {
  const p = game.players.get(jid);
  if (!p) return global.t('ww.err_not_player');
  if (game.phase !== 'running' || !p.role) return global.t('ww.err_not_started');
  const ok = await dm(game.client, jid, buildRoleCard(game, p));
  return ok ? null : global.t('ww.err_dm_failed');
}

function askChoice(game, playerJid, targets, promptText, timeoutMs) {
  return new Promise((resolve) => {
    if (!targets.length) return resolve(null);

    const token = `ww:choice:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`;
    const pname = game.players.get(playerJid)?.name || global.t('ww.fallback_name');
    let state = 'open';
    let reminder = null;

    const cleanupHandlers = () => {
      for (const t of targets) offRichReply(`${token}:${t.jid}`);
    };

    const timer = setTimeout(() => {
      if (state !== 'open') return;
      state = 'expired';
      clearTimeout(reminder);
      cleanupHandlers();
      sendText(game.client, playerJid, global.t('ww.time_up'));
      resolve(null);
    }, timeoutMs);

    if (timeoutMs > REMINDER_BEFORE_MS + 15_000) {
      reminder = setTimeout(() => {
        if (state === 'open')
          sendText(
            game.client,
            playerJid,
            global.t('ww.reminder', { time: fmtSec(REMINDER_BEFORE_MS) })
          );
      }, timeoutMs - REMINDER_BEFORE_MS);
    }

    for (const t of targets) {
      onRichReply(`${token}:${t.jid}`, async (c2) => {
        if (state === 'chosen') return c2.reply(global.t('ww.choice_final')).catch(() => {});
        if (state === 'expired') return c2.reply(global.t('ww.choice_expired')).catch(() => {});
        state = 'chosen';
        clearTimeout(timer);
        clearTimeout(reminder);
        cleanupHandlers();
        resolve(t.jid);
        await c2.reply(global.t('ww.choice_locked', { name: t.name })).catch(() => {});
      });
    }

    const buttons = targets.map((t) => quickReply(t.name, `${token}:${t.jid}`));
    const footer = global.t('ww.bt_action', { time: fmtSec(timeoutMs) });

    (async () => {
      for (let i = 0; i < 2; i++) {
        try {
          await sendButtons(game.client, playerJid, promptText, footer, buttons);
          return;
        } catch {
          await sleep(1500);
        }
      }
      if (state !== 'open') return;
      state = 'expired';
      clearTimeout(timer);
      clearTimeout(reminder);
      sendText(game.client, game.groupJid, global.t('ww.dm_action_failed', { name: pname }));
      resolve(null);
    })();
  });
}

export async function startGame(game) {
  const players = [...game.players.values()];
  if (players.length < MIN_PLAYERS) return global.t('ww.err_min_players', { min: MIN_PLAYERS });

  const roles = shuffle(computeRoleList(players.length));
  shuffle(players).forEach((p, i) => {
    p.role = roles[i];
    p.alive = true;
  });

  const failed = [];
  await Promise.all(
    players.map(async (p) => {
      const ok = await dm(game.client, p.jid, buildRoleCard(game, p));
      if (!ok) failed.push(p.name);
    })
  );

  if (failed.length) {
    players.forEach((p) => {
      p.role = null;
    });
    return global.t('ww.err_dm_role_failed', { names: failed.join(', ') });
  }

  game.phase = 'running';
  saveWwState(game);
  runGameLoop(game).catch(async (err) => {
    await sendText(
      game.client,
      game.groupJid,
      global.t('ww.game_error', { msg: err.message || err })
    );
    stopGame(game.groupJid);
  });
  return null;
}

async function runGameLoop(game) {
  const { client, groupJid } = game;

  const count = {};
  for (const p of game.players.values()) count[p.role] = (count[p.role] || 0) + 1;
  const line = (r) =>
    count[r]
      ? global.t('ww.role_count', {
          emoji: ROLE_INFO[r].emoji,
          name: ROLE_INFO[r].name,
          n: count[r]
        })
      : '';

  await sendText(
    client,
    groupJid,
    global.t('ww.intro_text', {
      line: LINE,
      warga_goal: TEAM.warga.goal,
      wolf_goal: TEAM.wolf.goal,
      warga_list: line('villager') + line('seer') + line('doctor') + line('hunter'),
      wolf_list: line('werewolf') + line('sorcerer')
    })
  );
  await sleep(8000);

  while (!game.stopped) {
    game.dayNumber++;

    await sendText(
      client,
      groupJid,
      pick(NIGHT_INTRO)(game.dayNumber) +
        '\n\n' +
        global.t('ww.night_prompt', { time: fmtSec(NIGHT_MS) })
    );
    const actions = await collectNightActions(game);
    if (game.stopped) return;
    await resolveNight(game, actions);
    if (game.stopped) return;
    if (await checkEnd(game)) return;

    await runDay(game);
    if (game.stopped) return;
    if (await checkEnd(game)) return;
  }
}

async function collectNightActions(game) {
  const alive = alivePlayers(game);
  const wolves = alive.filter((p) => p.role === 'werewolf');
  const seer = alive.find((p) => p.role === 'seer');
  const doctor = alive.find((p) => p.role === 'doctor');
  const sorcerer = alive.find((p) => p.role === 'sorcerer');

  const wolfTargets = alive.filter((p) => !isWolfTeam(p));

  const work = Promise.all([
    Promise.all(
      wolves.map((w) => askChoice(game, w.jid, wolfTargets, global.t('ww.prompt_wolf'), NIGHT_MS))
    ),
    seer
      ? askChoice(
          game,
          seer.jid,
          alive.filter((p) => p.jid !== seer.jid),
          global.t('ww.prompt_seer'),
          NIGHT_MS
        )
      : Promise.resolve(null),
    doctor
      ? askChoice(game, doctor.jid, alive, global.t('ww.prompt_doctor'), NIGHT_MS)
      : Promise.resolve(null),
    sorcerer
      ? askChoice(
          game,
          sorcerer.jid,
          alive.filter((p) => p.jid !== sorcerer.jid),
          global.t('ww.prompt_sorcerer'),
          NIGHT_MS
        )
      : Promise.resolve(null)
  ]);

  const [[wolfChoices, seerTarget, doctorTarget, sorcererTarget]] = await Promise.all([
    work,
    sleep(MIN_NIGHT_MS)
  ]);

  const tally = new Map();
  for (const t of wolfChoices) if (t) tally.set(t, (tally.get(t) || 0) + 1);
  let killTarget = null;
  if (tally.size) {
    const max = Math.max(...tally.values());
    const top = [...tally.entries()].filter(([, c]) => c === max).map(([j]) => j);
    killTarget = pick(top);
  }

  return { killTarget, seerTarget, doctorTarget, sorcererTarget, seer, sorcerer };
}

async function resolveNight(
  game,
  { killTarget, seerTarget, doctorTarget, sorcererTarget, seer, sorcerer }
) {
  const { client, groupJid } = game;

  if (seer && seerTarget) {
    const t = game.players.get(seerTarget);
    if (t) {
      await sendText(
        client,
        seer.jid,
        t.role === 'werewolf'
          ? global.t('ww.seer_wolf', { name: t.name })
          : global.t('ww.seer_civ', { name: t.name })
      );
    }
  }

  if (sorcerer && sorcererTarget) {
    const t = game.players.get(sorcererTarget);
    if (t) {
      await sendText(
        client,
        sorcerer.jid,
        t.role === 'seer'
          ? global.t('ww.sorcerer_seer', { name: t.name })
          : global.t('ww.sorcerer_not', { name: t.name })
      );
    }
  }

  await sendText(client, groupJid, pick(DAWN_INTRO)(game.dayNumber));
  await sleep(2500);

  if (!killTarget) {
    await sendText(client, groupJid, pick(QUIET_NIGHT));
    return;
  }
  if (killTarget === doctorTarget) {
    await sendText(client, groupJid, pick(DOCTOR_SAVE));
    return;
  }
  const victim = game.players.get(killTarget);
  await applyDeath(game, killTarget, pick(WOLF_KILL)(victim.name));
}

async function applyDeath(game, jid, narration, { byVote = false } = {}) {
  const p = game.players.get(jid);
  if (!p || !p.alive) return;
  p.alive = false;
  saveWwState(game);

  const info = ROLE_INFO[p.role];
  const team = TEAM[info.team];

  let reveal = global.t('ww.reveal', {
    emoji: info.emoji,
    name: info.name,
    team_emoji: team.emoji,
    team_name: team.name
  });
  if (byVote) {
    reveal += info.team === 'wolf' ? global.t('ww.reveal_wolf') : global.t('ww.reveal_civ');
  }
  await sendText(game.client, game.groupJid, `${narration}\n\n${reveal}`);

  sendText(game.client, p.jid, global.t('ww.you_died'));

  if (p.role === 'hunter') {
    const targets = alivePlayers(game);
    if (!targets.length) return;
    await sleep(1500);
    await sendText(game.client, game.groupJid, global.t('ww.hunter_breath', { name: p.name }));
    const target = await askChoice(game, p.jid, targets, global.t('ww.prompt_hunter'), HUNTER_MS);
    if (target) {
      const t = game.players.get(target);
      await applyDeath(game, target, global.t('ww.arrow_hit', { name: t.name }));
    } else {
      await sendText(game.client, game.groupJid, global.t('ww.missed_arrow'));
    }
  }
}

async function runDay(game) {
  const { client, groupJid } = game;
  const alive = alivePlayers(game);

  const votes = new Map();
  let closed = false;
  const token = `ww:vote:${groupJid}:${game.dayNumber}`;

  for (const t of alive) {
    onRichReply(`${token}:${t.jid}`, async (c2) => {
      const voter = game.players.get(c2.sender);
      if (!voter) return c2.reply(global.t('ww.not_participant')).catch(() => {});
      if (!voter.alive) return c2.reply(global.t('ww.dead_cant_vote')).catch(() => {});
      if (closed) return c2.reply(global.t('ww.vote_closed')).catch(() => {});
      votes.set(c2.sender, t.jid);
      await c2.react('🗳️').catch(() => {});
    });
  }

  await sendButtons(
    client,
    groupJid,
    global.t('ww.day_trial_text', {
      day: game.dayNumber,
      line: LINE,
      alive: alive.length,
      list: alive.map((p) => `• ${p.name}`).join('\n'),
      time: fmtSec(VOTE_MS)
    }),
    global.t('ww.bt_day_trial'),
    alive.map((t) => quickReply(t.name, `${token}:${t.jid}`))
  ).catch(() => {});

  await sleep(VOTE_MS - 20_000);
  if (game.stopped) return;
  await sendText(client, groupJid, global.t('ww.vote_warning'));
  await sleep(20_000);
  closed = true;
  for (const t of alive) offRichReply(`${token}:${t.jid}`);
  if (game.stopped) return;

  const tally = new Map();
  for (const target of votes.values()) tally.set(target, (tally.get(target) || 0) + 1);

  if (!tally.size) {
    await sendText(client, groupJid, pick(NO_VOTE_TEXT));
    return;
  }

  const summary = [...tally.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([j, c]) => global.t('ww.vote_row', { name: game.players.get(j).name, n: c }))
    .join('\n');

  const max = Math.max(...tally.values());
  const top = [...tally.entries()].filter(([, c]) => c === max).map(([j]) => j);

  await sendText(client, groupJid, global.t('ww.vote_summary', { summary }));
  await sleep(2000);

  if (top.length > 1) {
    await sendText(client, groupJid, pick(TIE_TEXT));
    return;
  }

  const victim = game.players.get(top[0]);
  await applyDeath(game, top[0], pick(EXECUTION)(victim.name), { byVote: true });
}

async function checkEnd(game) {
  const alive = alivePlayers(game);
  const wolves = alive.filter((p) => p.role === 'werewolf').length;
  const wolfTeam = alive.filter(isWolfTeam).length;
  const wargaTeam = alive.length - wolfTeam;

  let winner = null;
  if (wolves === 0) winner = 'warga';
  else if (wolfTeam >= wargaTeam) winner = 'wolf';
  if (!winner) return false;

  const fmt = (team) =>
    [...game.players.values()]
      .filter((p) => ROLE_INFO[p.role].team === team)
      .map(
        (p) =>
          `${p.alive ? '🟢' : '💀'} ${p.name} — ${ROLE_INFO[p.role].emoji} ${ROLE_INFO[p.role].name}`
      )
      .join('\n');

  const ending = winner === 'warga' ? global.t('ww.end_warga') : global.t('ww.end_wolf');

  await sendText(
    game.client,
    game.groupJid,
    global.t('ww.end_result', { ending, line: LINE, warga: fmt('warga'), wolf: fmt('wolf') })
  );

  stopGame(game.groupJid);
  return true;
}

// ─── PERSISTENCE (SQLite db.data.werewolf) ───────────────────────────

export function saveWwState(game) {
  if (!global.db?.data) return;
  if (!global.db.data.werewolf) global.db.data.werewolf = {};

  const saveKey =
    game?.key ||
    (game?.groupJid ? (game.botNum ? `${game.botNum}_${game.groupJid}` : game.groupJid) : null);

  if (!game || game.stopped || game.phase === 'ended') {
    if (saveKey) delete global.db.data.werewolf[saveKey];
    if (game?.groupJid) delete global.db.data.werewolf[game.groupJid];
    global.db.scheduleSave();
    return;
  }

  // Hanya simpan state game yang SUDAH BERJALAN (fase running).
  // Sesi lobby yang belum jalan tidak perlu dipulihkan saat restart karena lobby punya batas waktu 3 menit.
  if (game.phase !== 'running') {
    return;
  }

  const playersArr = [];
  for (const [jid, p] of game.players.entries()) {
    playersArr.push({
      jid,
      name: p.name,
      role: p.role,
      alive: p.alive
    });
  }

  global.db.data.werewolf[saveKey] = {
    key: saveKey,
    botNum: game.botNum || 'main',
    groupJid: game.groupJid,
    hostJid: game.hostJid,
    phase: game.phase,
    dayNumber: game.dayNumber,
    players: playersArr,
    updatedAt: Date.now()
  };

  global.db.scheduleSave();
}

export function removeWwState(keyOrGroupJid) {
  if (!global.db?.data?.werewolf) return;
  if (global.db.data.werewolf[keyOrGroupJid]) {
    delete global.db.data.werewolf[keyOrGroupJid];
  }
  for (const k of Object.keys(global.db.data.werewolf)) {
    if (k.endsWith(`_${keyOrGroupJid}`) || k === keyOrGroupJid) {
      delete global.db.data.werewolf[k];
    }
  }
  global.db.scheduleSave();
}

/**
 * Cek apakah pengirim pesan di grup adalah pemain yang sudah mati di game WW aktif.
 * Jika iya, hapus pesan tersebut dan kirim peringatan hening (jangan bocorkan info game).
 */
export async function handleDeadPlayerChat(client, m) {
  if (!m.isGroup || m.key?.fromMe) return false;

  const game = getGame(m.chat, client);
  if (!game || game.stopped || game.phase !== 'running') return false;

  // Cari player berdasarkan JID / nomor telepon
  const senderJid = m.sender || m.key?.participant || '';
  const senderPn = m.realPhone || m.senderNumber || '';

  const player = [...game.players.values()].find((p) => {
    return p.jid === senderJid || (senderPn && p.jid.includes(senderPn));
  });

  // Jika terdaftar di game dan statusnya MATI
  if (player && player.alive === false) {
    try {
      // Hapus pesan hantu / mayat dari grup
      if (m.key?.id) {
        await client.message
          .send(m.chat, {
            type: 'revoke',
            target: { id: m.key.id, remoteJid: m.chat, participant: m.key.participant }
          })
          .catch(() => {});
      }

      // Beri reaction tengkorak jika didukung
      if (m.react) {
        await m.react('💀').catch(() => {});
      }
    } catch (_) {}
    return true;
  }

  return false;
}

export function restoreWwGames(client) {
  if (!global.db?.data?.werewolf) return;
  const now = Date.now();
  const MAX_WW_AGE_MS = 2 * 60 * 60 * 1000; // 2 jam maksimal untuk game aktif

  for (const [key, saved] of Object.entries(global.db.data.werewolf)) {
    if (
      !saved ||
      !saved.groupJid ||
      !saved.players ||
      saved.players.length === 0 ||
      saved.phase !== 'running'
    ) {
      delete global.db.data.werewolf[key];
      continue;
    }

    if (now - (saved.updatedAt || now) > MAX_WW_AGE_MS) {
      delete global.db.data.werewolf[key];
      continue;
    }

    const groupJid = saved.groupJid;
    const game = {
      key,
      botNum: saved.botNum || getBotNumberFromClient(client) || 'main',
      groupJid,
      hostJid: saved.hostJid,
      client,
      phase: saved.phase,
      dayNumber: saved.dayNumber || 0,
      stopped: false,
      players: new Map()
    };

    for (const p of saved.players) {
      game.players.set(p.jid, {
        jid: p.jid,
        name: p.name,
        role: p.role,
        alive: p.alive !== false
      });
    }

    GAMES.set(key, game);

    console.log(
      `[Werewolf Restorer] 🐺 Memulihkan sesi Werewolf aktif di ${groupJid} (Hari ke-${game.dayNumber}, Pemain: ${game.players.size})`
    );

    sendText(client, groupJid, global.t('ww.resumed')).catch(() => {});
    runGameLoop(game).catch(async (err) => {
      await sendText(client, groupJid, global.t('ww.game_error', { msg: err.message || err }));
      stopGame(groupJid, client);
    });
  }

  global.db.scheduleSave();
}
