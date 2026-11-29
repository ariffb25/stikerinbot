/**
 * Werewolf Game Plugin
 * Engine: lib/werewolf.js
 */

import {
  MIN_PLAYERS, MAX_PLAYERS, TEAM, ROLE_INFO,
  getGame, createGame, joinGame, leaveGame, startGame, stopGame, resendRole
} from '../../lib/werewolf.js';

const HELP = () => global.t('ww.help', { min: MIN_PLAYERS, max: MAX_PLAYERS });

function rolesText() {
  const section = (team) =>
    Object.values(ROLE_INFO)
      .filter((r) => r.team === team)
      .map((r) => `${r.emoji} *${r.name}*\n${r.desc}`)
      .join('\n\n');

  const teamSection = (team) => global.t('ww.roles_team', {
    emoji: TEAM[team].emoji,
    name: TEAM[team].name,
    goal: TEAM[team].goal,
    list: section(team)
  });

  return (
    global.t('ww.roles_header') +
    teamSection('warga') +
    global.t('ww.roles_divider') +
    teamSection('wolf') +
    global.t('ww.roles_footer')
  );
}

function playerName(m) {
  return m.pushName || m.senderNumber || String(m.sender).split('@')[0].split(':')[0];
}

function listPlayers(game) {
  return [...game.players.values()].map((p, i) => `${i + 1}. ${p.name}${p.jid === game.hostJid ? ' 👑' : ''}`).join('\n');
}

const handler = async (m, { client, from, text, args, command, reply }) => {
  if (!m.isGroup) {
    return reply(global.t('ww.group_only'));
  }

  const sub = (args[0] || 'help').toLowerCase();
  const game = getGame(m.chat, client);

  // Cek apakah bot adalah Admin grup sebelum mengizinkan game Werewolf
  if (['start', 'begin'].includes(sub)) {
    try {
      if (client?.group?.queryGroupMetadata) {
        const meta = await client.group.queryGroupMetadata(m.chat);
        const botJidRaw = client.user?.id || client.auth?.credentials?.pnJid || client.auth?.credentials?.meJid || '';
        const botNum = botJidRaw.split('@')[0].split(':')[0].replace(/[^0-9]/g, '');

        const botPart = meta.participants.find(p => {
          const pJid = p.jid || '';
          const pLid = p.lid || '';
          const pPhone = (p.phoneNumber || '').replace(/[^0-9]/g, '');
          const pNum = pJid.split('@')[0].split(':')[0].replace(/[^0-9]/g, '');
          const pLidNum = pLid ? pLid.split('@')[0].split(':')[0].replace(/[^0-9]/g, '') : '';
          return (botNum && (pNum === botNum || pPhone === botNum || pLidNum === botNum)) || pJid === botJidRaw;
        });

        const isBotAdmin = Boolean(botPart?.isAdmin || botPart?.isSuperAdmin || botPart?.type === 'admin' || botPart?.type === 'superadmin');

        if (!isBotAdmin) {
          const noAdminMsg = global.t('ww.bot_not_admin');
          const buttons = [
            { text: global.t('ww.btn_info'), id: '.ww' }
          ];
          if (m.sendButtons) {
            return await m.sendButtons(noAdminMsg, buttons, global.t('ww.bt_admin_needed'));
          }
          return reply(noAdminMsg);
        }
      }
    } catch (_) {}
  }

  switch (sub) {
    case 'start': {
      if (game) return reply(global.t('ww.game_exists'));
      const g = createGame(m.chat, m.sender, playerName(m), client);
      const textLobby = global.t('ww.lobby_text', {
        host: playerName(m),
        min: MIN_PLAYERS,
        count: g.players.size,
        players: listPlayers(g)
      });

      const buttons = [
        { text: global.t('ww.btn_join'), id: '.ww join' },
        ...(g.players.size >= MIN_PLAYERS ? [{ text: global.t('ww.btn_begin'), id: '.ww begin' }] : []),
        { text: global.t('ww.btn_roles'), id: '.ww roles' }
      ];

      if (m.sendButtons) {
        return await m.sendButtons(textLobby, buttons, global.t('ww.bt_lobby'));
      }
      return reply(textLobby);
    }

    case 'join': {
      if (!game) return reply(global.t('ww.no_lobby'));
      const err = joinGame(game, m.sender, playerName(m));
      if (err) return reply(err);
      if (m.react) await m.react('✅');

      const isReady = game.players.size >= MIN_PLAYERS;
      const readyNotice = isReady ? global.t('ww.ready_notice', {
        count: game.players.size,
        host: String(game.hostJid).split('@')[0]
      }) : '';
      const textJoin = global.t('ww.join_text', {
        name: playerName(m),
        count: game.players.size,
        min: MIN_PLAYERS,
        players: listPlayers(game),
        ready_notice: readyNotice
      });

      const buttons = [
        { text: global.t('ww.btn_join'), id: '.ww join' },
        ...(isReady ? [{ text: global.t('ww.btn_begin'), id: '.ww begin' }] : []),
        { text: global.t('ww.btn_leave'), id: '.ww leave' }
      ];

      if (m.sendButtons) {
        return await m.sendButtons(textJoin, buttons, global.t('ww.bt_lobby'));
      }
      return reply(textJoin);
    }

    case 'leave': {
      if (!game) return reply(global.t('ww.no_lobby_bare'));
      const err = leaveGame(game, m.sender);
      if (err) return reply(err);

      const textLeave = global.t('ww.leave_text', {
        name: playerName(m),
        count: game.players.size,
        min: MIN_PLAYERS,
        players: listPlayers(game)
      });
      const buttons = [
        { text: global.t('ww.btn_join'), id: '.ww join' },
        ...(game.players.size >= MIN_PLAYERS ? [{ text: global.t('ww.btn_begin'), id: '.ww begin' }] : [])
      ];
      if (m.sendButtons) {
        return await m.sendButtons(textLeave, buttons, global.t('ww.bt_lobby'));
      }
      return reply(textLeave);
    }

    case 'players':
    case 'list': {
      if (!game) return reply(global.t('ww.no_game'));
      const rows = [...game.players.values()]
        .map((p, i) => `${i + 1}. ${p.name}${game.phase === 'running' ? (p.alive ? ' 🟢' : ' 💀') : ''}`)
        .join('\n');
      const textPlayers = global.t('ww.players_text', {
        count: game.players.size,
        phase: game.phase,
        rows
      });
      const buttons = game.phase === 'lobby' ? [
        { text: global.t('ww.btn_join'), id: '.ww join' },
        ...(game.players.size >= MIN_PLAYERS ? [{ text: global.t('ww.btn_begin'), id: '.ww begin' }] : [])
      ] : [
        { text: global.t('ww.btn_myrole'), id: '.ww myrole' }
      ];

      if (m.sendButtons) {
        return await m.sendButtons(textPlayers, buttons, global.t('ww.bt_players'));
      }
      return reply(textPlayers);
    }

    case 'roles':
    case 'role': {
      const textRoles = rolesText();
      const buttons = [
        { text: global.t('ww.btn_start'), id: '.ww start' }
      ];
      if (m.sendButtons) {
        return await m.sendButtons(textRoles, buttons, global.t('ww.bt_roles'));
      }
      return reply(textRoles);
    }

    case 'myrole': {
      if (!game) return reply(global.t('ww.no_game'));
      const err = await resendRole(game, m.sender);
      if (err) return reply(err);
      if (m.react) return m.react('📩');
      return reply(global.t('ww.role_sent'));
    }

    case 'begin': {
      if (!game) return reply(global.t('ww.no_lobby'));
      if (m.sender !== game.hostJid) return reply(global.t('ww.host_only_begin'));
      if (game.phase !== 'lobby') return reply(global.t('ww.game_running'));
      if (game.players.size < MIN_PLAYERS) {
        const textKurang = global.t('ww.kurang_text', { min: MIN_PLAYERS, count: game.players.size });
        const buttons = [
          { text: global.t('ww.btn_join'), id: '.ww join' }
        ];
        if (m.sendButtons) {
          return await m.sendButtons(textKurang, buttons, global.t('ww.bt_needs_players'));
        }
        return reply(textKurang);
      }
      if (m.react) await m.react('⏳');
      const err = await startGame(game);
      if (err) {
        if (m.react) await m.react('❎');
        return reply(err);
      }
      return;
    }

    case 'stop': {
      if (!game) return reply(global.t('ww.no_game_alt'));
      if (m.sender !== game.hostJid) return reply(global.t('ww.host_only_stop'));
      stopGame(m.chat, client);
      const textStop = global.t('ww.stop_text');
      const buttons = [
        { text: global.t('ww.btn_new_lobby'), id: '.ww start' }
      ];
      if (m.sendButtons) {
        return await m.sendButtons(textStop, buttons, global.t('ww.bt_done'));
      }
      return reply(textStop);
    }

    default: {
      const buttons = [
        { text: global.t('ww.btn_menu'), id: '.ww start' },
        { text: global.t('ww.btn_role_list'), id: '.ww roles' }
      ];
      if (m.sendButtons) {
        return await m.sendButtons(HELP(), buttons, global.t('ww.bt_menu'));
      }
      return reply(HELP());
    }
  }
};

handler.command = ['ww', 'werewolf'];
handler.help = ['werewolf'];
handler.tags = ['game'];
handler.desc = 'Game Werewolf (WW) interaktif khusus grup';

handler.limit = false;
handler.owner = false;
handler.premium = false;
handler.group = true;
handler.private = false;
handler.register = true;
handler.delay = true;
export default handler;
