/**
 * locales/en.js — English
 * Gunakan: global.t('key') atau t('key', { var: value })
 */

export default {
  // ── Generic ────────────────────────────────────────────────
  'error.db_not_ready': 'User database is not ready.',
  'error.user_not_found': 'User is not registered in the database.',
  'error.group_only': '👥 This command can only be used in a group!',
  'error.admin_only': '⛔ Only group Admins or the Owner can use this command!',
  'error.bot_not_admin': '⚠️ Bot must be a *group Admin* to do this!',
  'error.no_media': '⚠️ Send a photo/video (max 14s) with caption *.s* or reply to media with *.s*',
  'error.no_sticker': '⚠️ Reply to a sticker with caption *.toimg* or *.tovideo*',
  'error.no_viewonce': '⚠️ Reply to a View-Once message with caption *.rvo*',
  'error.viewonce_media_not_found': '⚠️ View-once media not found in the replied message.',

  // ── Sticker / Maker ────────────────────────────────────────
  'sticker.audio_processing': 'Audio for this sticker is being processed.',
  'brat.missing_text':
    '⚠️ Give me some text for the brat sticker.\n\n*Example:* {prefix}{cmd} hello world',
  'brat.too_long': '⚠️ Text is too long ({count}/{max} chars). Trim it down a bit.',
  'brat.error': '❌ Failed to render the brat sticker. Try again in a moment.',
  'toimg.success_image': '✨ Successfully converted to image!',
  'toimg.success_video': '✨ Successfully converted to video!',

  // ── QC ─────────────────────────────────────────────────────

  // ── RVO ────────────────────────────────────────────────────
  'rvo.unlocked_label': '🔓 *[View-Once Unlocked]*',

  // ── Ping ───────────────────────────────────────────────────
  'ping.message':
    '🚀 *PONG!*\n\n⚡ *Latency:* {latency} ms\n⏱️ *Uptime:* {d}d {h}h {m}m {s}s\n💻 *Runtime:* {runtime}\n💾 *Bot RAM:* {used} MB / {total} GB\n🗄️ *Database:* {type}',

  // ── Menu ───────────────────────────────────────────────────
  'menu.cat_header': '📖 *CATEGORY MENU: {cat}*',
  'menu.cat_footer': '_Type *.menu* to see all categories._',
  'menu.all_header': '📖 *ALL BOT COMMANDS*',
  'menu.all_footer': '_Type a command name with a dot prefix (e.g. *.ping*)_',
  'menu.header': '📖 *MENU CATEGORY LIST*',
  'menu.show_all': '• *.menu all* (Show all)',
  'menu.summary_footer': '_Type *.menu [category]* or tap the button below._',
  'menu.cat_entry': '• *.menu {cat}* ({n} features)',

  // ── Claim ──────────────────────────────────────────────────
  'claim.cooldown':
    '⏳ You already claimed today!\nPlease wait *{remaining}* before your next claim.',
  'claim.success':
    '🎁 *DAILY CLAIM SUCCESSFUL!*\n\n• Bonus Earned : *+{exp} EXP*\n• Current Level: *{level}*\n• Total EXP     : *{total} EXP*',
  'claim.levelup': '\n🆙 *LEVEL UP!* Congrats, you reached *Level {level}*!',
  'claim.footer': '\n\n_Come back tomorrow for your next daily bonus!_',

  // ── Profile ────────────────────────────────────────────────
  'profile.header': '📊 *USER PROFILE*',
  'profile.name': '• Name  : *{name}*',
  'profile.role': '• Role  : *{role}*',
  'profile.role_owner': '👑 Owner',
  'profile.role_user': 'User',
  'profile.level': '• Level : *{level}*',
  'profile.exp': '• EXP   : *{exp} / {next}* ({pct}%)',
  'profile.footer': '_Earn EXP by actively using bot commands!_',
  'profile.banned': '\n• Banned: *Yes ({duration})*',
  'profile.banned_perm': 'Permanent',
  'profile.banned_duration': '{d} days {h} hours',
  'profile.banned_hours': '{h} hours',

  // ── Leaderboard ────────────────────────────────────────────
  'lb.empty': '🏆 *LEVEL LEADERBOARD*\n\nNo user data yet.',
  'lb.header': '🏆 *TOP 10 LEVEL & EXP LEADERBOARD* 🏆',
  'lb.anon': 'User #{n}',
  'lb.row': '➥ Level: *{level}* | EXP: *{exp}*',
  'lb.footer': '_Use the bot actively to earn EXP and level up!_',

  // ── AFK ────────────────────────────────────────────────────
  'afk.set': '😴 *@{num}* is now *AFK* (Away From Keyboard){reason}',
  'afk.reason_suffix': '\n💬 *Reason:* {reason}',
  'afk.returned':
    '👋 *@{num}* back & no longer *AFK*{reason_suffix}\n⏳ *AFK Duration:* {duration}',
  'afk.returned_reason_suffix': ' after *{reason}*',
  'afk.dont_tag':
    "🤫 Don't tag *@{num}*!\n\nThey are *AFK*:\n💬 *Reason:* {reason}\n⏳ *Away for:* {duration}",

  // ── Anti-link ──────────────────────────────────────────────
  'antilink.status_header': '🔗 *GROUP ANTI-LINK*',
  'antilink.status_active': 'ACTIVE ✅',
  'antilink.status_inactive': 'INACTIVE ❌',
  'antilink.current_status': 'Current status: *{status}*',
  'antilink.hint_on': '• *.{cmd} on* — enable',
  'antilink.hint_off': '• *.{cmd} off* — disable',
  'antilink.desc': 'When active, links from non-admin members are automatically deleted.',
  'antilink.query_status': '🔗 Anti-link is now: *{status}*',
  'antilink.toggled': '🔗 Anti-link successfully *{status}*.',

  // ── Group Member (add/kick/promote/demote) ─────────────────
  'member.add_invalid':
    '⚠️ Enter a valid number or tag/reply the user to add.\nExample: *.add 085123456789* or *.add 6285123456789*',
  'member.add_already_in': 'ℹ️ @{n} is already in this group.',
  'member.add_success': '✅ @{n} has been added to the group.',
  'member.add_privacy_sent':
    '⚠️ Cannot add @{n} directly due to their WhatsApp privacy settings.\n\n📩 A group invite link has been automatically sent to their private chat.',
  'member.add_privacy_link':
    '⚠️ Cannot add @{n} directly due to their privacy settings.\n\n🔗 Please share this group invite link with them:\n{link}',
  'member.add_privacy_nolink':
    '⚠️ Cannot add @{n} directly due to their WhatsApp privacy settings (invitation can only be via group link).',
  'member.add_recently_left':
    '⚠️ *@{n}* just left this group and cannot be added back immediately. Please invite via group link.',
  'member.add_blocked':
    '⚠️ Cannot add @{n}. User has blocked the bot or privacy settings restrict invitations.',
  'member.add_invalid_number': '⚠️ Number @{n} is invalid or not registered on WhatsApp.',
  'member.kick_no_target': '⚠️ Tag/reply the member to kick.\nExample: *.kick @user*',
  'member.kick_is_admin': '⛔ Cannot kick a fellow group Admin.',
  'member.kick_success': '✅ @{n} has been removed from the group.',
  'member.promote_no_target': '⚠️ Tag/reply the member to promote to Admin.',
  'member.promote_already': 'ℹ️ They are already a group Admin.',
  'member.promote_success': '👑 @{n} is now a group Admin.',
  'member.demote_no_target': '⚠️ Tag/reply the admin to demote.',
  'member.demote_not_admin': 'ℹ️ They are not a group Admin.',
  'member.demote_success': '⬇️ @{n} is no longer a group Admin.',
  'member.invite_dm':
    '👋 Hello!\nYou have been invited by an Admin to join the group *{group}*:\n🔗 {link}',

  // ── Group: misc ────────────────────────────────────────────

  // ── Group: Anti-link warning ───────────────────────────────
  'antilink.warn':
    '⚠️ *ANTI-LINK ACTIVE!*\n\nSorry @{num}, links are not allowed in this group. Your message been automatically deleted.',

  // ── Group: Approval (acc/reject/listreq) ───────────────────
  'approval.admin_only': '⛔ Only group Admins can manage membership approvals!',
  'approval.empty_list': 'ℹ️ No pending join requests in this group.',
  'approval.list_header': '📋 *JOIN REQUESTS ({n})*',
  'approval.list_row':
    '{i}. *+{phone}*\n • Request Time: {time}\n • Type *.acc {phone}* to approve\n • Type *.reject {phone}* reject',
  'approval.list_footer': '_Type *.acc all* approve all once._',
  'approval.empty_approve': 'ℹ️ No pending membership requests approve.',
  'approval.empty_reject': 'ℹ️ No pending membership requests reject.',
  'approval.no_target':
    '⚠️ Specify target number or type *all*!\n\n*Example:*\n• *.acc 628123456789*\n• *.acc all* (Approve all requests)',
  'approval.no_target_reject':
    '⚠️ Specify target number or type *all*!\n\n*Example:*\n• *.reject 628123456789*\n• *.reject all* (Reject all requests)',
  'approval.approve_all': '✅ *Successfully approved all ({n}) join requests!*',
  'approval.reject_all': '🚫 *Successfully rejected all ({n}) join requests.*',
  'approval.not_found': '❌ No pending request found for *+{phone}*.',
  'approval.approve_one': '✅ Join request from *+{phone}* approved!',
  'approval.reject_one': '🚫 Join request from *+{phone}* rejected.',

  // ── Group: Hidetag ─────────────────────────────────────────
  'hidetag.fetch_fail': '❌ Failed to fetch group member list.',
  'hidetag.no_members': '❌ No group members available to tag.',
  'hidetag.no_input':
    '⚠️ Which text or media do you want tag?\nExample: *.{cmd} Announcement* or reply media *.{cmd}*',
  'hidetag.tagall_header': '*✧ T A G A L L ✧*',
  'hidetag.everyone_default': 'Important announcement!',

  // ── Group Info ──────────────────────────────────────────────
  'groupinfo.header': '📊 *GROUP INFO*',
  'groupinfo.name': '• *Name* : {name}',
  'groupinfo.id': '• *ID* : {id}',
  'groupinfo.members': '• *Members* : {count}',
  'groupinfo.admins': '• *Admin* : {count}',
  'groupinfo.owner': '• *Owner* : {owner}',
  'groupinfo.restrict': '• *Restrict* : {mode}',
  'groupinfo.restrict_admin': 'Admins Only',
  'groupinfo.restrict_all': 'All Members',
  'groupinfo.desc': '• *Description* :\n{desc}',
  'groupinfo.desc_empty': '(empty)',
  'groupinfo.setname_no_text': '⚠️ Enter the new group name.\nExample: *.setname Cool Group*',
  'groupinfo.setname_too_long': '⚠️ Group name too long! Maximum 100 characters.',
  'groupinfo.setname_success': '✅ Group name changed to *{name}*.',
  'groupinfo.setdesc_no_text': '⚠️ Enter the new group description.',
  'groupinfo.setdesc_too_long': '⚠️ Description too long! Maximum 2048 characters.',
  'groupinfo.setdesc_success': '✅ Group description updated.',
  'groupinfo.revoke_success':
    '✅ Group invite link reset.\nNew link:\nhttps://chat.whatsapp.com/{code}',
  'groupinfo.ephemeral_usage':
    '⏳ *DISAPPEARING MESSAGES SETTINGS*\n\n• *.ephemeral 24h* (24 Hours)\n• *.ephemeral 7d* (7 Days)\n• *.ephemeral 90d* (90 Days)\n• *.ephemeral off* (Disable)',
  'groupinfo.dur_24h': '24 Hours',
  'groupinfo.dur_7d': '7 Days',
  'groupinfo.dur_90d': '90 Days',
  'groupinfo.dur_off': 'Off (Disabled)',
  'groupinfo.ephemeral_success': '✅ Disappearing messages set to: *{duration}*',

  // ── Group: misc (leave/link/setting) ───────────────────────
  'group.leave_bye': '👋 *Goodbye everyone!* Bot is leaving the group.',
  'group.link_official':
    '🌐 *OFFICIAL AMBATRON GROUP*\n\nJoin official AMBATRON WhatsApp group latest features & updates:\n\n• *Group 1:* {link1}\n• *Group 2:* {link2}\n\n_Feel free join either group!_',
  'group.link_no_support': '❌ Group link feature not supported by this client.',
  'group.link_fail': '❌ Failed to get group link. Make sure the bot is an *Admin* in this group!',
  'group.link_result': "🔗 *THIS GROUP'S LINK:*\n{link}",
  'group.setting_close': '🔒 *Group Closed!*\nOnly group Admins can now send messages.',
  'group.setting_open': '🔓 *Group Opened!*\nAll group members can now send messages.',
  'group.setting_lock':
    '🔐 *Group Info Locked!*\nOnly Admins can change the group name, description, and icon.',
  'group.setting_unlock':
    '🔓 *Group Info Unlocked!*\nAll members can change the group name, description, and icon.',

  // ── Group: custom welcome/leave/promote/demote messages ────
  'setwelcome.usage':
    "📝 *WELCOME MESSAGE SETTINGS*\n\nUse this command to set the greeting text for new members.{current}\n\n*Usage:*\n{cmd} <message text>\n\n*Available variables:*\n• *@user* : Tag the newly joined member\n• *@subject* : This group's name/title\n• *@desc* : This group's description\n\n*Example:*\n{cmd} Hello @user! Welcome to @subject. Don't forget to read the description:\n@desc",
  'setwelcome.current': '\n\n*Current Message:*\n"{msg}"',
  'setwelcome.current_default': '\n\n*Current Message:* (Bot default)',
  'setwelcome.saved':
    '✅ *Welcome message saved!*\n\nThe welcome feature group been automatically enabled.',
  'setleave.usage':
    "📝 *LEAVE / BYE MESSAGE SETTINGS*\n\nUse this command to set the farewell text when a member leaves or is removed.{current}\n\n*Usage:*\n{cmd} <message text>\n\n*Available variables:*\n• *@user* : Tag the member who left\n• *@subject* : This group's name/title\n• *@desc* : This group's description\n\n*Example:*\n{cmd} Goodbye @user 👋 Wish you all the best!",
  'setleave.current': '\n\n*Current Message:*\n"{msg}"',
  'setleave.current_default': '\n\n*Current Message:* (Bot default)',
  'setleave.saved': '✅ *Leave message saved!*\n\nThe farewell message group updated.',
  'setpromote.usage':
    "📝 *PROMOTE MESSAGE SETTINGS*\n\nUse this command to set the text when a member is promoted to Admin.{current}\n\n*Usage:*\n{cmd} <message text>\n\n*Available variables:*\n• *@user* : Tag the promoted member\n• *@subject* : This group's name/title\n• *@desc* : This group's description\n\n*Example:*\n{cmd} 🎉 Congrats @user, you have been promoted to Admin in @subject!",
  'setpromote.current': '\n\n*Current Message:*\n"{msg}"',
  'setpromote.current_default': '\n\n*Current Message:* (Bot default)',
  'setpromote.saved':
    '✅ *Promote message saved!*\n\nThe admin promotion notification this group been updated.',
  'setdemote.usage':
    "📝 *DEMOTE MESSAGE SETTINGS*\n\nUse this command to set the text when an Admin is demoted to a regular member.{current}\n\n*Usage:*\n{cmd} <message text>\n\n*Available variables:*\n• *@user* : Tag the demoted member\n• *@subject* : This group's name/title\n• *@desc* : This group's description\n\n*Example:*\n{cmd} 📉 @user is no longer an Admin in @subject.",
  'setdemote.current': '\n\n*Current Message:*\n"{msg}"',
  'setdemote.current_default': '\n\n*Current Message:* (Bot default)',
  'setdemote.saved':
    '✅ *Demote message saved!*\n\nThe admin demotion notification for this group been updated.',

  // ── HD Image ───────────────────────────────────────────────

  // ── Owner / generic ────────────────────────────────────────
  'owner.only': '⛔ This command is for the bot Owner only!',

  // ── Q ──────────────────────────────────────────────────────
  'q.no_reply': '⚠️ Reply to a message that is quoting another message with *.q*',

  // ── Downloader ─────────────────────────────────────────────
  'downloader.cobalt_no_link':
    '⚠️ Send a link to download.\n\n*Example:*\n• *{prefix}{cmd} https://youtu.be/xxxx*\n• *{prefix}{cmd} audio https://youtu.be/xxxx*',
  'downloader.cobalt_local': '⚠️ This cobalt instance uses *local processing* — not yet supported.',
  'downloader.cobalt_all_failed': '⚠️ All Cobalt providers failed.',
  'downloader.spotify_no_input':
    '⚠️ Enter a song title or Spotify link!\n\n*Example:*\n• *{prefix}{cmd} Faded Alan Walker*\n• *{prefix}{cmd} https://open.spotify.com/track/7qiZfU4dY1lWllzX7mPBI3*',
  'downloader.spotify_caption':
    '🎵 *SPOTIFY DOWNLOADER*\n\n• *Title:* {title}\n• *Artist:* {artist}\n• *Duration:* {duration}\n{album}{date}• *Link:* {link}\n\n_Sending audio..._',

  // ── Waifu ───────────────────────────────────────────────────
  'waifu.tag_fetch_fail': 'Failed to load tag list from Waifu API.',
  'waifu.tag_list_header': '🌸 *WAIFU TAG LIST*',
  'waifu.usage':
    '*Usage:*\n• `{prefix}waifu <tag>` (Example: `{prefix}waifu cos`)\n• `{prefix}waifu nsfw <tag>` (NSFW only)\n• `{prefix}waifu` (Random SFW)',
  'waifu.nsfw_disabled':
    '⛔ NSFW content is disabled in this group! Contact the group Admin or bot Owner to enable.',
  'waifu.not_found':
    '⚠️ No images found for tag {tag} (NSFW: {nsfw}).\nType *{prefix}waifu tags* to see the available tags.',
  'waifu.not_found_simple': '⚠️ No images found for tag *{tag}*.',
  'waifu.unknown_artist': 'Unknown',
  'waifu.caption':
    '🌸 *WAIFU*\n\n• *ID:* `{id}`\n• *Artist:* {artist}\n• *Resolution:* {width}x{height} ({ext})\n• *NSFW:* {nsfw}\n• *Tags:* {tags}\n• *Source:* {source}\n\n_Type `{prefix}waifu tags` to see more tags._',
  'waifu.section_category': '*Category*',
  'waifu.section_medium': '*Medium / Forma*',
  'waifu.section_work': '*Work / IP*',
  'waifu.section_characters': '*Characters*',
  'waifu.nsfw_requires_key': '⛔ NSFW requires an API Key. Contact the bot Owner.',
  'waifu.all_tags': 'all',
  'waifu.stats_fail': '⚠️ Failed to load stats from the Waifu API.',
  'waifu.feed_fail': '⚠️ Failed to load the latest feed from the Waifu API.',

  // ── Jadibot ─────────────────────────────────────────────────
  'jadibot.owner_only_stop': "⛔ Only the main Owner can stop another person's bot!",
  'jadibot.stop_success':
    '✅ *JADIBOT STOPPED*\n\nSession for number *+{num}* has been stopped, removed from memory, and its data files cleaned up.',
  'jadibot.stop_not_found': '⚠️ Jadibot session for number *+{num}* not found or no longer active.',
  'jadibot.list_empty': 'ℹ️ No sub-bot / jadibot clones are currently active.',
  'jadibot.list_header': '🤖 *ACTIVE JADIBOT SUB-BOTS* ({n})',
  'jadibot.list_row': '• *+{num}*\n  ➥ Name: {name}\n  ➥ Status: {status}\n  ➥ Session: {session}',
  'jadibot.online': '🟢 Online',
  'jadibot.offline': '🔴 Offline',
  'jadibot.list_footer': '_Type *.stopjadibot [number]* to stop a session._',
  'jadibot.format_error':
    "⚠️ Invalid format!\n\n*Examples:*\n• *.jadibot 628xxxxxxxxxx* (Pairing Code)\n• *.jadibot scan* (QR Scan)\n• *.jadibot pairing* (Pairing Code for sender's number)\n• *.stopjadibot* (Stop session)\n• *.listjadibot* (View sub-bot list)",
  // ── Ban / Unban ─────────────────────────────────────────────
  'ban.no_target':
    '⚠️ Enter a target number or reply to a user message!\n\n*Example:*\n• *.ban 628123456789*\n• Reply to a user message with *.ban*',
  'ban.success':
    '🚫 *USER BANNED*\n\n• Target : *+{num}*\n• Status : *Banned (Bot access denied)*\n\n_To unban: *.unban +{num}*_',
  'unban.owner_only': '⛔ Unban is done manually by the Owner. Please contact the bot Owner.',
  'unban.no_target': '⚠️ Enter a target number or reply to a target message with *.unban <number>*',
  'unban.success': '✅ *UNBAN SUCCESSFUL*\n\nNumber *+{num}* is no longer banned.',

  // ── Botmode ─────────────────────────────────────────────────
  'botmode.public_on': '🌍 *BOT MODE: PUBLIC*\nThe bot can now be accessed and used by everyone.',
  'botmode.self_off': '🔏 *BOT MODE: SELF*\nThe bot can now only be used by the bot number/Owner.',
  'botmode.autoread_status_on':
    '👁️ *AUTO-READ STATUS: ACTIVE (ON)*\nThe bot will automatically view every incoming WhatsApp status/story.',
  'botmode.autoread_status_off':
    '❌ *AUTO-READ STATUS: INACTIVE (OFF)*\nAuto-read status feature disabled.',
  'botmode.group_on': '✅ *GROUP MODE: ACTIVE (ON)*\nThe bot now responds to commands in groups.',
  'botmode.group_off':
    '❌ *GROUP MODE: INACTIVE (OFF)*\nThe bot will not respond to commands in groups (except from Owner).',
  'botmode.bot_on': '🌍 *BOT MODE: PUBLIC (ON)*\nThe bot can now be used by everyone.',
  'botmode.bot_off':
    '🔏 *BOT MODE: SELF (OFF)*\nThe bot can now only be used by the bot number/Owner.',
  'botmode.autoread_on':
    '✅ *AUTO-READ MESSAGES: ACTIVE (ON)*\nThe bot will automatically mark incoming messages as read (blue tick).',
  'botmode.autoread_off':
    '❌ *AUTO-READ MESSAGES: INACTIVE (OFF)*\nThe bot will not automatically read incoming messages.',
  'botmode.anticall_on':
    '🛡️ *ANTI-CALL: ACTIVE (ON)*\nThe bot will automatically reject incoming calls and block the caller.',
  'botmode.anticall_off': '❌ *ANTI-CALL: INACTIVE (OFF)*\nAnti-call feature disabled.',
  'botmode.main_bot': 'Main Bot',
  'botmode.public_label': '🌍 Public',
  'botmode.self_label': '🔏 Self',
  'botmode.on_label': '✅ Active',
  'botmode.off_label': '❌ Inactive',
  'botmode.status':
    '⚙️ *BOT SETTINGS STATUS* ({ctx})\n\n• Bot Mode       : *{public_mode}*\n• Group Mode     : *{group_mode}*\n• Auto-Read SW   : *{autoread_sw}*\n• Auto-Read CH   : *{autoread_ch}*\n• Anti-Call      : *{anticall}*\n• Whitelist Groups : *{wl_count} Groups*\n\n_Settings Commands (Owner only):_\n• *.whitelist add* / *.whitelist del* / *.whitelist list*\n• *.on group* / *.off group*\n• *.on bot* / *.off bot*\n• *.on status* / *.off status*\n• *.on autoread* / *.off autoread*\n• *.on anticall* / *.off anticall*',
  'botmode.wl_add_no_target':
    '⚠️ Enter a group JID or run this command inside the target group!\n\n_Example: .whitelist add_ or _.whitelist add 1203630xxx@g.us_',
  'botmode.wl_already_in': 'ℹ️ This group is already in the whitelist.',
  'botmode.wl_add_success':
    '✅ *GROUP ADDED TO WHITELIST*\n\n• Target: `{jid}`\n\n_This group can now use the bot even when in Self mode._',
  'botmode.wl_del_no_target': '⚠️ Enter a group JID or run this command inside the target group!',
  'botmode.wl_not_in': 'ℹ️ This group was not found in the whitelist.',
  'botmode.wl_del_success':
    '🗑️ *GROUP REMOVED FROM WHITELIST*\n\n• Target: `{jid}`\n\n_This group can no longer use the bot in Self mode._',
  'botmode.wl_list_header': '📋 *WHITELIST GROUP LIST*\n_(Can use the bot in Self mode)_',
  'botmode.wl_list_empty': '_No groups have been added to the whitelist._',
  'botmode.wl_list_footer':
    '_Use:_ \n• *.whitelist add* (in group) to add\n• *.whitelist del* (in group) to remove',

  // ── BCG ─────────────────────────────────────────────────────
  'bcg.usage':
    '📢 *BROADCAST GROUP (BCG)*\n\nFormat: *.bcg <message>* or reply to a message/media with *.bcg*\n\n_Example: *.bcg Hello everyone, the bot is undergoing maintenance!*_',
  'bcg.no_groups':
    '❌ No target groups (all groups are blacklisted or the bot has not joined any group).',
  'bcg.header': '📢 *ANNOUNCEMENT BROADCAST*',
  'bcg.result':
    '✅ *GROUP BROADCAST COMPLETE*\n\n• Total Target : *{total} groups*\n• Successfully Sent : *{success} groups*\n• Failed : *{failed} groups*',

  // ── BLBCG ────────────────────────────────────────────────────
  'blbcg.list_empty': 'ℹ️ No groups are blacklisted from broadcast.',
  'blbcg.list_header': '🚫 *BROADCAST GROUP BLACKLIST* ({n})',
  'blbcg.list_row': '{i}. *{name}*\n   ➥ JID: `{jid}`',
  'blbcg.list_footer': '_Groups above will not receive .bcg messages._',
  'blbcg.add_no_target':
    '⚠️ Enter a valid group JID or run this command inside the group to blacklist!\n\n*Example:*\n• *.addblbcg* (Run in target group)\n• *.addblbcg 120363407161627482@g.us*',
  'blbcg.already_in_list': '⚠️ Group `{jid}` is already in the BCG blacklist.',
  'blbcg.add_success':
    '🚫 *GROUP ADDED TO BCG BLACKLIST*\n\n• Target : *{name}*\n• JID : `{jid}`\n\n_This group will be skipped when the Owner runs .bcg broadcast._',
  'blbcg.del_no_target':
    '⚠️ Enter the group JID to remove from blacklist!\nExample: *.delblbcg 120363407161627482@g.us*',
  'blbcg.not_in_list': '⚠️ Group `{jid}` is not in the BCG blacklist.',
  'blbcg.del_success':
    '✅ *REMOVED FROM BLACKLIST*\n\nGroup `{jid}` will now receive .bcg messages again.',

  // ── Mutebot ──────────────────────────────────────────────────
  'mutebot.not_muted': 'ℹ️ Bot is *not muted* in this chat.',
  'mutebot.unmuted':
    '🔊 *BOT UNMUTED SUCCESSFULLY!*\n\nThe bot is now active again and can respond to commands in this chat.',
  'mutebot.already_muted':
    'ℹ️ Bot is *already muted* in this chat.\n\nType *.unmutebot* to re-enable it.',
  'mutebot.muted':
    '🔇 *BOT MUTED SUCCESSFULLY!*\n\nThe bot is disabled in this chat and will not respond to other members.\n\n_Type *.unmutebot* or *.mutebot off* to re-enable._',

  // ── Setbio ───────────────────────────────────────────────────
  'setbio.no_text':
    '⚠️ Enter the new Bio/About text!\n\n*Example:*\n• *.setbio Hi, I use WhatsApp.*',
  'setbio.too_long': '⚠️ Bio text too long! WhatsApp limits bio to 139 characters.',
  'setbio.success': '✅ *Bio changed to:*\n"{bio}"',

  // ── Join ─────────────────────────────────────────────────────
  'join.no_link':
    '⚠️ Enter a valid WhatsApp group invite link!\n\n*Example:*\n• *.join https://chat.whatsapp.com/L1234567890ABCDEF12345*',
  'join.no_support': '❌ Group join feature is not supported by this client instance.',
  'join.processed': '✅ Group join request has been sent / processed.',
  'join.joined': '🎉 *BOT SUCCESSFULLY JOINED THE GROUP!*\n\n• Target JID : *{jid}*',
  'join.welcome':
    '👋 *Hello everyone!*\n\nThe bot has successfully joined the group.\nType *.menu* to see available features.',

  // ── Multisend ────────────────────────────────────────────────
  'multisend.usage':
    '📢 *MULTI-NUMBER MESSAGE SENDER*\n\n*Usage:*\n1. Reply to a message/media you want to send with:\n   *.{cmd}*\n   *82375888515*\n   *8558120302*\n\n2. Or in one text:\n   *.{cmd} [08123456789, 08571234567] Message to send*\n\n_Maximum 20 numbers per call._',
  'multisend.no_message': '⚠️ Enter a message text or reply to a message/media to send!',
  'multisend.no_valid_numbers': '⚠️ No valid phone numbers found in the text.',
  'multisend.too_many':
    '⚠️ Maximum 20 numbers per send! ({n} unique numbers detected). Please reduce the list.',
  'multisend.validating': '🔍 Validating *{n} numbers* against WhatsApp servers...',
  'multisend.validating_estimate':
    '⏱️ Estimated completion: ± *{sec} seconds* ({n} numbers × {delay}s delay)',
  'multisend.validating_dupes': '🔁 Detected *{n} duplicate numbers* (auto-merged)',
  'multisend.progress_validate':
    '⏳ Validated *{done}/{total}* numbers... estimated ± *{remain} seconds* remaining',
  'multisend.progress_send':
    '📤 Sent *{done}/{total}* numbers... estimated ± *{remain} seconds* remaining',
  'multisend.report_header': '📊 *MESSAGE DELIVERY REPORT*',
  'multisend.report_total': '• Total Input : *{total} Numbers* ({unique} unique)',
  'multisend.report_registered': '• Registered on WA : *{n} Numbers*',
  'multisend.report_success': '• ✅ Successfully Sent : *{n} Numbers*',
  'multisend.report_failed': '• ❌ Failed to Send : *{n} Numbers*',
  'multisend.report_duplicates': '• 🔁 Duplicates Merged : *{n} Numbers*',
  'multisend.report_duration':
    '• ⏱️ Process Duration : *{elapsed} seconds* ({delay}s/number delay)',
  'multisend.report_duplicates_header': '🔁 *Duplicate Numbers (merged to 1):*',
  'multisend.report_duplicates_row': '{i}. +{num} (appeared {count}x)',
  'multisend.report_unregistered_header': '⚠️ *Not Registered on WhatsApp ({n}):*',
  'multisend.report_unregistered_row': '{i}. +{num}',

  // ── UPSW ─────────────────────────────────────────────────────
  'upsw.empty_media': '❌ Media buffer is empty.',
  'upsw.usage':
    '📢 *HOW TO UPLOAD WHATSAPP STATUS*\n\n• *.upsw <text>* — Create a text status\n• *.upsw* (Reply to photo/video/VN) — Upload media status\n\n_Example: *.upsw Hello everyone, this is a bot status!*_',
  'upsw.success':
    '✅ *WhatsApp status published successfully!*{msg_id}\n• Sent to: *{n}* recipients',
  'upsw.status_id': '\n• Status ID: {id}',

  // ── Eval / Exec ──────────────────────────────────────────────
  'eval.no_code': '⚠️ Enter the JavaScript code to eval. Example: *> m.chat*',
  'eval.no_bash': '⚠️ Enter the bash command. Example: *$ ls -la*',
  'eval.bash_result': '💻 *BASH RESULT:*\n```\n{output}\n```',
  'eval.bash_error': '❌ *BASH ERROR:*\n```\n{error}\n```',
  'eval.eval_error': '❌ *EVAL ERROR:*\n```\n{error}\n```',
  'exec.no_cmd': '⚠️ Enter a bash terminal command. Example: *.exec df -h*',
  'exec.result': '💻 *EXEC RESULT:*\n```\n{output}\n```',

  // ── Srv ──────────────────────────────────────────────────────
  'srv.server_info': '*Server Info*',
  'srv.runtime_versions': '*Runtime & Component Versions*',
  'srv.memory_usage': '*NodeJS / Runtime Memory Usage*',
  'srv.resource_metrics': '*Process Resource Metrics*',
  'srv.total_cpu_usage': '*Total CPU Usage*',
  'srv.cpu_cores': '*CPU Core Usage ({n} Cores)*',
  'srv.hostname': '* Hostname: {v}',
  'srv.user': '* User: {v}',
  'srv.uid_gid': '* UID/GID: UID {uid}{euid} | GID {gid}{egid}',
  'srv.supp_groups': '* Supplementary Groups: {v}',
  'srv.tz_locale': '* Timezone / Locale: {tz} ({locale})',
  'srv.platform': '* Platform: {v}',
  'srv.os': '* OS: {v}',
  'srv.kernel': '* Kernel Build: {v}',
  'srv.glibc': '* Glibc Runtime: v{v}',
  'srv.interfaces': '* Local Interfaces: {v}',
  'srv.ram_server': '* RAM Server: {used} / {total} ({pct}% used)',
  'srv.free_ram': '* Free RAM: {v}',
  'srv.server_uptime': '* Server Uptime: {v}',
  'srv.bot_uptime': '* Bot Uptime: {v}',
  'srv.load_avg': '* Load Average (1m, 5m, 15m): {v}',
  'srv.parallelism': '* Parallelism: {v} threads',
  'srv.process_priority': '* Process Priority: {v} (Nice)',
  'srv.pid': '* PID: {pid} (PPID: {ppid})',
  'srv.engine': '* Engine: {v}',
  'srv.node_api': '* Node API Compat: v{v}',
  'srv.v8': '* V8 Engine: {v}',
  'srv.typescript': '* TypeScript: v{v} | NAPI: v{napi}',
  'srv.sqlite': '* SQLite: v{v}',
  'srv.openssl': '* OpenSSL: {v}',
  'srv.libuv': '* LibUV: v{v}',
  'srv.icu': '* ICU / Unicode: v{icu} / {unicode}',
  'srv.mem_rss': '* rss: {v}',
  'srv.mem_heap_total': '* heapTotal: {v}',
  'srv.mem_heap_used': '* heapUsed: {v}',
  'srv.mem_external': '* external: {v}',
  'srv.mem_array_buffers': '* arrayBuffers: {v}',
  'srv.mem_proc_avail': '* process available: {v}',
  'srv.mem_constrained': '* constrained memory: {v}',
  'srv.mem_heap_limit': '* heap limit: {v}',
  'srv.mem_peak': '* peak malloced: {v}',
  'srv.cpu_user_sys': '* CPU User/Sys: {user} / {sys} ms',
  'srv.max_rss': '* Max RSS: {v}',
  'srv.page_faults': '* Page Faults: minor {minor}, major {major}',
  'srv.context_switches': '* Context Switches: vol {vol}, invol {invol}',
  'srv.cpu_line': '* {model} ({speed} MHz)',
  'srv.cpu_usage_row': '  - {key}: {val}%',
  'srv.core': '* Core {i}: {model} ({speed} MHz)',

  // ── Toggle ───────────────────────────────────────────────────
  'toggle.group_admin_only':
    "⛔ Only group Admins or the bot Owner can change this group's settings!",
  'toggle.on': 'ACTIVATED ✅',
  'toggle.off': 'DEACTIVATED ❌',
  'toggle.welcome': '👋 Welcome message *{status}*.',
  'toggle.leave': '👋 Leave message *{status}*.',
  'toggle.detect': '🔔 Promote/demote notification *{status}*.',
  'toggle.antilink': '🔗 Group anti-link *{status}*.',
  'toggle.nsfw': '🔞 Group NSFW content *{status}*.',

  // ── Time units ─────────────────────────────────────────────
  'time.hour': '{n} hour(s)',
  'time.minute': '{n} minute(s)',
  'time.second': '{n} second(s)',
  'toggle.autoread_status_on':
    '✅ *Auto-Read Status/Story ACTIVE!*\nThe bot will automatically read every incoming WhatsApp status.',
  'toggle.autoread_status_off': '❌ *Auto-Read Status/Story INACTIVE!*',
  'toggle.unknown_owner':
    '⚠️ *UNKNOWN SETTING*\n\n*Available Options (Owner only):*\n• *.on group* / *.off group* (Group Response Mode)\n• *.on bot* / *.off bot* (Public / Self Mode)\n• *.on status* / *.off status* (Auto-Read Story)\n• *.on autoread* / *.off autoread* (Auto-Read Messages)\n• *.on anticall* / *.off anticall* (Anti-Call)',
  'toggle.unknown_user': '⚠️ *UNKNOWN SETTING*\n\nBot settings can only be changed by the Owner.',

  // ── Connection / Auth ──────────────────────────────────────

  // ── Werewolf ─────────────────────────────────────────────
  'ww.group_only': '🐺 Werewolf can only be played in a *group*.',
  'ww.game_exists':
    'A game/lobby already exists. *.ww join* to join or *.ww stop* (host) to disband.',
  'ww.no_lobby': 'No lobby yet. Type *.ww start* first.',
  'ww.no_lobby_bare': 'No lobby yet.',
  'ww.no_game': 'No game in this group.',
  'ww.no_game_alt': 'No game in this group.',
  'ww.role_sent': 'Role has been sent to your DM.',
  'ww.host_only_begin': 'Only the host can start the game.',
  'ww.host_only_stop': 'Only the host can disband the game.',
  'ww.game_running': 'Game is already running.',
  'ww.bot_not_admin':
    '⛔ *BOT MUST BE A GROUP ADMIN!*\n\nTo play Werewolf, the bot must be a *group Admin* so it can manage day/night phases and track eliminated players.',

  // ── setname ──────────────────────────────────────────────
  'setname.no_text':
    '⚠️ Enter the new display name (pushName)!\n\n*Example:*\n• *.setname My Name*',
  'setname.too_long': '⚠️ Display name too long! Maximum 25 characters.',
  'setname.success': '✅ *Display name changed to:* *{name}*',

  // ── setpp ────────────────────────────────────────────────
  'setpp.deleted': '✅ *Profile picture removed!* (Reverted to default avatar).',
  'setpp.no_image': '⚠️ Reply to or send a photo with *.setpp* to change the profile picture.',
  'setpp.empty_buffer': '❌ Failed to load image media buffer.',
  'setpp.success': '✅ *Profile picture updated!*{pic_id}',
  'setpp.pic_id_suffix': '\n• Picture ID: {id}',

  // ── getprofile ───────────────────────────────────────────
  'getprofile.no_pp': 'ℹ️ User *+{phone}* has no profile picture or has hidden it (privacy).',
  'getprofile.pp_caption': '📸 *WhatsApp Profile Picture:*\n• User: @{phone}',
  'getprofile.no_bio': 'ℹ️ Bio / About for *+{phone}* is unavailable or set to private.',
  'getprofile.bio_result':
    '📝 *STATUS / BIO WHATSAPP*\n\n• Number : *+{phone}*\n• Bio    : "{bio}"',

  // ── owner.js contact ─────────────────────────────────────
  'owner.not_configured': '⚠️ Owner number is not configured in the .env file',
  'owner.contact_fallback': '👤 *Owner Contact:* wa.me/{num}',

  // ── Error handler / guard / misc ─────────────────────────
  'error.generic': '⚠️ Something went wrong while processing your request. Please try again later.',
  'error.private_only': '🔒 This command can only be used in private chat (DM)!',
  'error.report_header': '🚨 *SYSTEM ERROR REPORT*\n\n',
  'error.report_command': '📌 *Command:* {cmd}\n',
  'error.report_sender': '👤 *Sender:* {name} (+{num})\n',
  'error.report_chat': '👥 *Chat:* {chat}\n',
  'error.report_time': '🕒 *Time:* {time} WIB\n\n',
  'error.report_error': '⚠️ *Error:*\n{msg}',
  'error.report_stack': '\n\n📋 *Stack:*\n```\n{stack}\n```',
  'error.upload_failed': '⚠️ Failed to upload media to WhatsApp (status: {code}).',
  'error.upload_too_large': '⚠️ Media is too large to send on WhatsApp (status: {code}).',
  'guard.banned_info': '🚫 *ACCOUNT BANNED!*\n\nYour account is currently banned.',
  'guard.banned_expiry':
    '\n⏳ *Time Left:* {days} more days (until {date}).\nYour account will be unbanned automatically when the ban ends.',
  'guard.banned_contact': '\n\nPlease contact the bot Owner for ban status information.',
  'anticall.warn':
    '⚠️ *ANTI-CALL ACTIVE!*\n\nSorry, the bot does not accept voice or video calls.\n{tambah}\n\nAfter the ban period ends, your account will be automatically unbanned by the system.',
  'anticall.extra_repeat':
    '⚠️ You called again while the ban is still active! *+30 Days* have been added to your ban (Total left: *{total} Days* until *{date}*).',
  'anticall.extra_first':
    'Your account has been automatically banned for *30 Days* (until *{date}*).',

  // ── Werewolf: UI ─────────────────────────────────────────
  'ww.help':
    '🐺 ✦ ━━ *WEREWOLF* ━━ ✦ 🐺\n\n*.ww start* — open a new lobby (you become host)\n*.ww join* — join the lobby\n*.ww leave* — leave the lobby\n*.ww players* — list players\n*.ww begin* — (host) start the game\n*.ww stop* — (host) disband the game\n*.ww roles* — explanation of all roles & teams\n*.ww myrole* — resend your role via DM\n\nMinimum {min} players, maximum {max}.\nNight actions via *buttons in the bot DM*, daytime trial via *buttons in the group*.',
  'ww.roles_header': '📖 ✦ ━━ *ROLE LIST* ━━ ✦ 📖\n\n',
  'ww.roles_team': '{emoji} *{name}*\n_{goal}_\n\n{list}\n\n',
  'ww.roles_divider': '━━━━━━━━━━━━━━━━━━\n\n',
  'ww.roles_footer':
    '_The Sorcerer appears from 6 players onward. The Seer sees the Sorcerer as a regular villager._',
  'ww.lobby_text':
    '🌑 ✦ ━━ *DARK VILLAGE LOBBY* ━━ ✦ 🌑\n\n_Fog begins to fall. Who dares enter that village?_\n\n👑 Host: {host}\nTap *Join* to take part (min {min} players).\nOnce enough, the host can start the game.\n\nPlayers ({count}/{min}):\n{players}',
  'ww.join_text':
    '🕯️ *{name}* steps into the village...\n\nPlayers ({count}/{min}):\n{players}{ready_notice}',
  'ww.leave_text': '👣 *{name}* flees the village.\n\nPlayers ({count}/{min}):\n{players}',
  'ww.players_text': '🐺 *Players ({count})* — phase: {phase}\n\n{rows}',
  'ww.kurang_text': 'Not enough players. Need at least {min}, currently {count}.',
  'ww.stop_text': '🛑 _The fog lifts. The village falls silent again..._\nWerewolf game disbanded.',
  'ww.ready_notice': '\n\n✅ *Enough players ({count})!* Host (@{host}) can press Start Game.',
  'ww.btn_join': '🕯️ Join (.ww join)',
  'ww.btn_begin': '⚔️ Start (.ww begin)',
  'ww.btn_roles': '📜 Roles (.ww roles)',
  'ww.btn_role_list': '📖 Role List (.ww roles)',
  'ww.btn_leave': '👣 Leave (.ww leave)',
  'ww.btn_myrole': '📩 Check My Role',
  'ww.btn_start': '🐺 Open Lobby (.ww start)',
  'ww.btn_new_lobby': '🐺 Open New Lobby',
  'ww.btn_menu': '🌑 Open Lobby (.ww start)',
  'ww.btn_info': '📖 Werewolf Info',
  'ww.bt_lobby': 'Werewolf • Lobby',
  'ww.bt_players': 'Werewolf • Players',
  'ww.bt_roles': 'Werewolf • Roles',
  'ww.bt_needs_players': 'Werewolf • Need Players',
  'ww.bt_admin_needed': 'Werewolf • Admin Needed',
  'ww.bt_done': 'Werewolf • Done',
  'ww.bt_menu': 'Werewolf • Menu',
  'ww.bt_action': '🐺 Werewolf • {time}',
  'ww.bt_day_trial': '🐺 Werewolf • Village Trial',
  'ww.day_trial_text':
    '⚖️ ✦ ━━ *VILLAGE TRIAL — DAY {day}* ━━ ✦ ⚖️\n\n_The village hall bell tolls. The villagers gather in the square, eyeing each other with suspicion. Someone among you hides fangs behind a smile. The noose is ready..._\n\n{line}\n🕯️ *Still breathing ({alive}):*\n{list}\n{line}\n\nDiscuss, accuse, defend — then *tap the name you suspect*.\nYou may change your choice while time remains. The dead have no right to vote.\n⏳ _{time}_',

  // ── Werewolf: engine messages ────────────────────────────
  'ww.choice_final': '🔒 Your choice is final and cannot be changed.',
  'ww.choice_expired': '⌛ The action time has expired.',
  'ww.choice_locked': '✅ Your choice is locked: *{name}*\n_Wait for dawn..._',
  'ww.not_participant': '🚫 You are not part of this game, just watch along.',
  'ww.dead_cant_vote': '💀 *Ghosts cannot vote.*\n_You are dead — watch from beyond._',
  'ww.vote_closed': '⌛ The trial is closed.',
  'ww.err_game_running': 'The game is already running; you cannot join.',
  'ww.err_already_joined': 'You already joined.',
  'ww.err_lobby_full': 'The lobby is full (max {max} players).',
  'ww.err_cannot_leave': 'The game is already running; you cannot leave.',
  'ww.err_not_joined': 'You have not joined.',
  'ww.err_host_leave': 'The host cannot leave; use .ww stop to disband.',
  'ww.err_not_player': 'You are not part of this game.',
  'ww.err_not_started': 'The game has not started.',
  'ww.err_dm_failed': 'Failed to send you a DM.',
  'ww.err_min_players': 'At least {min} players are needed to start.',
  'ww.err_dm_role_failed':
    'Failed to DM roles to: *{names}*.\nMake sure the numbers are valid and have not blocked the bot, then try *.ww begin* again.',

  // ── Quick-reply buttons (shared) ────────────────────────
  'btn.menu': '📖 Bot Menu',
  'btn.profile': '📊 Check Profile',
  'btn.leaderboard': '🏆 Leaderboard',
  'btn.claim': '🎁 Daily Claim',
  'btn.all_menu': '📖 All Menu',
  'btn.ping': '⚡ Ping Status',
  'btn.title_claim': 'AMBATRON • Daily Claim',
  'btn.title_menu': 'AMBATRON • Main Menu',

  // ── Sticker audio ───────────────────────────────────────
  'sticker_audio.media_received':
    'Media received. Now send or reply with audio/voice note within 2 minutes to create a voice sticker.',

  // ── Jadibot (extra) ─────────────────────────────────────
  'jadibot.connected':
    '🎉 *JADIBOT CONNECTED SUCCESSFULLY!*\n\n• Number: *+{num}*\n• Name: *{name}*\n• Session: *{session}*\n• Status: *Active & Online*\n\n_Sub-bot is ready to receive commands directly from chat/groups._',
  'jadibot.pairing_code':
    '🔑 *JADIBOT PAIRING CODE*\n\nNumber: *+{num}*\nCode: *{code}*\n\n*How to use:*\n1. Open WhatsApp on the target phone\n2. Three dots / Settings → Linked Devices\n3. Link a Device → *Link with phone number only*\n4. Enter the code above\n\n_You have 30 seconds before the code expires._',
  'jadibot.session_active':
    '✅ Jadibot session for number *+{num}* is already active.\nType *.stopjadibot {num}* to shut it down.',
  'jadibot.pairing_timeout':
    '❌ Pairing/scan time for *+{num}* has expired (30 seconds). Session cancelled.',

  // ── Werewolf: engine narration ─────────────────────────
  'ww.team_warga': 'VILLAGER SIDE',
  'ww.team_wolf': 'WEREWOLF SIDE',
  'ww.goal_warga': 'Find & wipe out ALL Werewolves before the village falls.',
  'ww.goal_wolf': 'Kill the villagers one by one until the Werewolf side ≥ the living villagers.',

  'ww.role_werewolf_name': 'Werewolf',
  'ww.role_werewolf_desc':
    'By day you are a friendly face among the villagers. By night... you are hungry.\n\n🌙 *Night action:* pick 1 victim to maul with the pack.\n🎯 *Win:* the Werewolf side ≥ the living villagers.',
  'ww.role_sorcerer_name': 'Sorcerer',
  'ww.role_sorcerer_desc':
    "An ordinary human who sold their soul to the dark. You are loyal to the pack, though fangs never grew in your mouth.\n\n🌙 *Night action:* scry 1 person to learn if they are the *Seer*. You do NOT join the kill.\n🕶️ In the Seer's eyes, you look like an ordinary villager.\n🎯 *Win:* with the Werewolf side.",
  'ww.role_seer_name': 'Seer',
  'ww.role_seer_desc':
    'Your crystal ball pierces the human mask. No lie survives before your sight.\n\n🌙 *Night action:* peek at 1 person — whether they are a Werewolf or not.\n⚠️ The Sorcerer will look like an ordinary villager to you.\n🎯 *Win:* with the Villager side.',
  'ww.role_doctor_name': 'Doctor (Healer)',
  'ww.role_doctor_desc':
    "Your brew and your hands are the only barrier between the villagers and death.\n\n🌙 *Night action:* protect 1 person (yourself included) from the Werewolf's maul.\n🎯 *Win:* with the Villager side.",
  'ww.role_hunter_name': 'Hunter',
  'ww.role_hunter_desc':
    'Your bow never leaves your back. Even in your final second, you will not die alone.\n\n💀 *When you die* (mauled / hanged): you may shoot 1 person to take with you.\n🎯 *Win:* with the Villager side.',
  'ww.role_villager_name': 'Villager',
  'ww.role_villager_desc':
    'No power, no secret — only reason, instinct, and the courage to point at the liar.\n\n🗳️ *Your weapon:* discussion & voting by day.\n🎯 *Win:* with the Villager side.',

  'ww.role_card_header':
    '{line}\n{emoji} *YOU ARE: {name}*\n{line}\n\n{team_emoji} *{team_name}*\n_{goal}_\n\n{desc}',
  'ww.role_card_mates': '\n\n🩸 *Your pack:*\n{mates}',
  'ww.role_card_solo': '(you move alone)',
  'ww.role_card_civ': '\n\n_You do not know who to trust. Suspect everyone._',
  'ww.fallback_name': 'player',
  'ww.role_count': '{emoji} {name}: {n}\n',

  'ww.night_intro_1':
    '🌙 ✦ ━━ *NIGHT {n}* ━━ ✦ 🌙\n\n_The church bell tolls twelve times. One by one the lamps go out, doors bolted shut from within..._\n_But locks were never enough to hold back something born of darkness._',
  'ww.night_intro_2':
    '🌑 ✦ ━━ *NIGHT {n}* ━━ ✦ 🌑\n\n_The moon is swallowed by thick clouds. The dogs stop barking — as if they know something far more feral roams out there._',
  'ww.night_intro_3':
    '🌒 ✦ ━━ *NIGHT {n}* ━━ ✦ 🌒\n\n_Fog descends and sweeps the village road. Somewhere far off, a long howl tears through the night... then silence._',
  'ww.night_intro_4':
    '🕯️ ✦ ━━ *NIGHT {n}* ━━ ✦ 🕯️\n\n_The last candle is snuffed out by the wind. Behind the curtain, eyes are watching. Behind the door, a breath is held._',
  'ww.dawn_intro_1':
    '🌅 ✦ ━━ *DAWN {n}* ━━ ✦ 🌅\n\n_Pale light creeps through the window cracks. The villagers step out one by one, counting heads with wary eyes..._',
  'ww.dawn_intro_2':
    '🌄 ✦ ━━ *DAWN {n}* ━━ ✦ 🌄\n\n_The rooster crows — but no one dares cheer to greet the morning._',
  'ww.dawn_intro_3':
    '🌫️ ✦ ━━ *DAWN {n}* ━━ ✦ 🌫️\n\n_The fog has not lifted. In the square, the villagers gather with pale faces. Everyone knows: someone did not survive last night... or perhaps the opposite._',
  'ww.wolf_kill_1':
    "💀 *{n}* was found lifeless at their doorstep — body torn by claws, muddy tracks shaped like a beast's paw leading toward the forest.",
  'ww.wolf_kill_2':
    "💀 The scream came from *{n}*'s house. When the villagers broke in, only red-stained walls greeted them.",
  'ww.wolf_kill_3':
    "💀 The door of *{n}*'s house stood wide open to the wind. Inside... a silence too tidy, and blood not yet dry.",
  'ww.wolf_kill_4':
    '💀 *{n}* was found at the edge of the forest, eyes wide staring at the sky — as if seeing something no human should see.',
  'ww.quiet_night_1':
    '_Tonight is too quiet. No screams, no blood._\n_That is exactly what is most terrifying... what are they planning?_ 🕊️',
  'ww.quiet_night_2':
    '_Everyone woke up safe. But no one smiles — they know the darkness is only holding its breath._ 🕊️',
  'ww.doctor_save_1':
    "_Claws raked someone's door at midnight — but the Healer's brew held death at the threshold._\n💉 *Someone was attacked, but survived!* No victims tonight.",
  'ww.doctor_save_2':
    "_Something sniffed before a house, ready to pounce... then retreated. A healer's hand kept watch all night._\n💉 *The attack was foiled!* No victims tonight.",
  'ww.execution_1':
    '⚖️ The noose tightens. *{n}* screams in self-defense until the last breath — then falls silent forever.',
  'ww.execution_2':
    '🔥 Torches are hurled at the woodpile. *{n}* is bound to the stake, swearing innocence as the fire devours everything.',
  'ww.execution_3':
    '⚖️ The furious mob drags *{n}* to the square. No mercy, no defense... only silence afterward.',
  'ww.tie_text_1':
    '_The votes are split. Villagers shout and accuse one another — no one dares pull the rope._\n⚖️ *No execution today.* Amid the crowd, a shadow smiles faintly.',
  'ww.tie_text_2':
    '_The square is loud with colliding accusations. No majority, no decision._\n⚖️ *No one is hanged today.* The sun begins to set... and the night waits.',
  'ww.no_vote_text_1':
    '_The villagers only stare at each other in silence — too afraid to point, too afraid to be wrong._\n⚖️ *No one is executed.* Fear itself has already become a victory for the darkness.',

  'ww.lobby_timeout':
    '⏳ *WEREWOLF LOBBY CANCELLED!*\n\nThe 3-minute wait has expired and the players gathered ({size}/{min}) did not reach the minimum of 5 players.\nThe game session has been cleared.',
  'ww.time_up': '⌛ _Your time is up. The chance slipped away, swallowed by the dark..._',
  'ww.reminder': '⏳ *{time} left!* Decide your choice now.',
  'ww.dm_action_failed':
    '⚠️ The bot failed to send the action DM to *{name}*. Their action is skipped.',
  'ww.game_error': '⚠️ The game stopped due to an error: {msg}',
  'ww.intro_text':
    '🩸 ✦ ━━ *THE DARK VILLAGE* ━━ ✦ 🩸\n\n_Thick fog swallows a remote village. For the last three nights, howls have come from the forest. This morning, the villagers found claw marks at their doors — and the smell of blood not yet dry._\n\n*One of you... is not human.*\n\n{line}\n🟢 *VILLAGER SIDE* — {warga_goal}\n{warga_list}\n🔴 *WEREWOLF SIDE* — {wolf_goal}\n{wolf_list}{line}\n\n📩 Role cards have been sent via DM. Forgot your role? Type *.ww myrole*.\n_The first night draws near..._',
  'ww.night_prompt': '🕯️ Those with a night action, check the bot DM. _(max {time})_',
  'ww.prompt_wolf': '🐺 *Tonight your pack is hungry.*\nChoose the victim to maul:',
  'ww.prompt_seer': '🔮 *Your crystal ball glows.*\nWhose identity do you want to peek at?',
  'ww.prompt_doctor': '💉 *Your medicine bag is ready.*\nWho will you protect tonight?',
  'ww.prompt_sorcerer':
    '🧙 *A forbidden chant whispers in your ear.*\nWho will you scry — are they the Seer?',
  'ww.prompt_hunter': '🏹 *Your final breath.*\nAim at 1 person to take with you:',
  'ww.seer_wolf':
    '🔮 _The fog in your crystal ball turns red..._\n*{name}* is a 🐺 *WEREWOLF!*\n_Keep this well. The truth you carry can save the village — or kill you._',
  'ww.seer_civ':
    '🔮 _Your crystal ball is clear._\n*{name}* 🟢 *is not a Werewolf.*\n_(But remember, someone can disguise as an ordinary human...)_',
  'ww.sorcerer_seer':
    '🧙 _Your chant echoes..._\n*{name}* is the 🔮 *SEER!*\n_Tell your pack — they must be silenced before the truth is exposed._',
  'ww.sorcerer_not': '🧙 _Your chant touches the void._\n*{name}* is not the Seer.',
  'ww.reveal':
    '🪦 _The body is examined... their true identity revealed:_\n{emoji} *{name}* — {team_emoji} {team_name}',
  'ww.reveal_wolf': '\n\n🐺 _A final howl echoes — the villagers accused rightly!_',
  'ww.reveal_civ':
    '\n\n🩸 _Innocent blood is spilled. Your hands are now stained... and the predator still roams._',
  'ww.you_died':
    '💀 *YOU HAVE DIED.*\n_Your spirit drifts above the village, watching everything in silence._\n\n🚫 As a ghost, you *cannot* vote, choose actions, or leak any info to living players — do not discuss the game in the group.\n👁️ You may still watch until the end.',
  'ww.hunter_breath':
    '🏹 _With a final breath, *{name}* reaches for their bow. The Hunter will not leave alone..._',
  'ww.arrow_hit':
    "🏹 _An arrow flies through the fog!_ *{name}* falls, pierced by the Hunter's final arrow.",
  'ww.missed_arrow':
    '🏹 _The trembling hand never released the arrow. The bow falls to the ground, silent._',
  'ww.vote_warning':
    '⏳ _Shadows lengthen in the square..._ *20 seconds left* before the gavel strikes!',
  'ww.vote_row': '• {name}: {n} votes',
  'ww.vote_summary': '📜 *Villager votes:*\n{summary}',
  'ww.end_warga':
    '🌅 ✦ ━━ *THE LAST DAWN* ━━ ✦ 🌅\n\n_The sun rises without a howl. The fog slowly fades, revealing a village in ruins but free of the curse._\n\n🟢 *THE VILLAGERS WIN!* All Werewolves have been wiped out.',
  'ww.end_wolf':
    '🌑 ✦ ━━ *DARKNESS WINS* ━━ ✦ 🌑\n\n_Howls ring out without resistance. The last lamp in the village goes out, and nothing is left to fight back._\n\n🔴 *THE WEREWOLVES WIN!* The village is now theirs.',
  'ww.end_result':
    '{ending}\n\n{line}\n*True identities:*\n\n🟢 *Villager Side*\n{warga}\n\n🔴 *Werewolf Side*\n{wolf}\n{line}\n\nGG everyone! Play again? Type *.ww start*',
  'ww.resumed': '🐺 _The bot has just reconnected. Resuming the Werewolf session..._',
  'ww.fmt_sec': '{n} seconds',

  // ── Common ───────────────────────────────────────────────
  'common.user': 'User',
  'common.owner_card': 'AMBATRON Owner',

  // ── Guard / banned ───────────────────────────────────────
  'guard.unban_notice':
    '✅ *BAN LIFTED!*\n\nYour ban period has ended. Your account has been reinstated and can use the bot features as before.\n\n⚠️ *Warning:* Please follow the bot rules and do not make voice or video calls to the bot to avoid being banned again.',

  // ── Sticker audio ────────────────────────────────────────
  'sticker_audio.help':
    '⚠️ Send/reply a photo or video with *{cmd}*, then send/reply audio/voice note when asked. Videos with audio are processed directly.',
  'sticker_audio.need_visual':
    '⚠️ Send/reply a photo or video with *{cmd}* first, then send audio/voice note.',

  // ── Default group events (welcome/leave/promote/demote) ──
  'common.group_default': 'WhatsApp Group',
  'group.default_welcome':
    'Hi @user 👋\nWelcome to *@subject*!\nEnjoy your stay and follow the group rules 🤝\n\n*Group Description:*\n@desc',
  'group.default_leave': 'Goodbye @user 👋\nHave a great day out there!',
  'group.default_promote':
    '🎉 *Promotion Detected*\nCongrats to @user who has been promoted to group Admin of *@subject*! 🫡',
  'group.default_demote':
    '📉 *Demotion Detected*\n@user has been demoted to a regular Member in *@subject*.',

  // ── Small fallback values shown to user ──────────────────
  'afk.no_reason': 'No reason given',
  'waifu.nsfw_yes': 'Yes 🔞',
  'waifu.nsfw_no': 'No (SFW) ✅',
  'exec.no_output': 'Done (no output)',
  'exec.error_occurred': 'An error occurred.',

  // ── Level up & jadibot QR ────────────────────────────────
  'levelup.message':
    '🆙 *LEVEL UP!* 🆙\n\nCongrats *@{num}*, you reached *Level {level}*!\n⚡ Total EXP: *{exp} EXP*',
  'jadibot.qr_caption':
    '📱 *JADIBOT QR SCAN*\n\nPlease scan the QR above via WhatsApp > Linked Devices.\n_QR is valid for 30 seconds._',
  'hidetag.everyone_header': '📢 *@everyone*',
  // ── Spotify errors ───────────────────────────────────────
  'spotify.err_empty_query': 'Search query cannot be empty.',
  'spotify.err_empty_url': 'Spotify URL cannot be empty.',
  'spotify.err_track_not_found': 'Spotify track not found.',
  'spotify.err_no_video_id': 'Video ID not found.',
  'spotify.err_no_download_url': 'Download URL not found.',
  'spotify.err_empty_input': 'Enter song title or Spotify link.',
  'spotify.err_song_not_found': 'Song "{q}" not found on Spotify.',
  'spotify.err_invalid_url': 'Invalid Spotify URL in search results.',
  // ── Sticker audio errors ─────────────────────────────────
  'sticker_audio.err_opus_fail': 'Failed convert audio Opus.',
  'sticker_audio.err_audio_download': 'Audio could not be downloaded.',
  'sticker_audio.err_media_download': 'Image/video media could not be downloaded.',
  // ── Member action errors ─────────────────────────────────
  'member.err_add_failed': 'Failed add +{n} (WhatsApp status code: {code})',
  'member.err_kick_failed': 'Failed remove +{n} (WhatsApp status: {code})',
  'member.err_promote_failed': 'Failed promote +{n} (WhatsApp status: {code})',
  'member.err_demote_failed': 'Failed demote +{n} (WhatsApp status: {code})',
  // ── Cobalt errors ────────────────────────────────────────
  'downloader.cobalt_api_error': 'Cobalt: {code}{svc}',
  'downloader.cobalt_no_url': 'Cobalt did not return a file URL.',
  'downloader.cobalt_no_media': 'No media found at this link.',
  'downloader.cobalt_caption': '✅ *{name}*',
  // ── Media stream / TikTok errors ─────────────────────────
  'error.media_stream_empty': 'Media stream is empty (0 bytes from provider).',
  // ── Database adapter config ──────────────────────────────
  'database.err_unsupported': 'DB_DRIVER={driver} is not supported yet. Use sqlite.',

  // ── Lang command ─────────────────────────────────────────
  'lang.current': '🌐 Your current language: *{lang}*',
  'lang.changed': '✅ Your language has been changed to *{lang}*.',
  'lang.not_found': '❌ Locale *{lang}* is not available.\nAvailable: {list}',
  'lang.global_changed': '✅ Bot global language changed to *{lang}* by owner.',
  'lang.list': '🌐 *Available locales:*\n{list}\n\nUsage: *.lang [code]*',
  'lang.reset': '✅ Your personal language has been reset to global default.',

  // ── API client ─────────────────────────────────────────────
  'api.err_timeout': 'Service [{api}] timed out. The server is busy.',
  'api.err_auth': 'API key [{api}] is invalid or the quota is exhausted.',
  'api.err_not_found': 'Endpoint or data not found on [{api}].',
  'api.err_server': 'Provider server [{api}] is temporarily unavailable.',
  'api.err_request': 'Request to [{api}] failed.',

  // ── DOI / arXiv downloader ──────────────────────────────────
  'doi.no_input':
    '⚠️ Enter a DOI or arXiv ID.\n\n*Example:*\n• *{prefix}{cmd} 10.1038/nature14539*\n• *{prefix}{cmd} https://arxiv.org/abs/1706.03762*',
  'doi.invalid': '⚠️ Not a valid DOI/arXiv ID: *{input}*',
  'doi.not_found': '❌ *{doi}* not found on OpenAlex or sci-hub.',
  'doi.no_pdf': '❌ No PDF available for *{doi}*.\n\n🔗 {link}',
  'doi.download_failed': '❌ Failed to download PDF from *{source}*.',
  'doi.too_large': '❌ PDF too large (max {max} MB).',
  'doi.not_pdf': '❌ Source did not return a PDF (likely captcha or redirect).',
  'doi.caption':
    '📄 *{title}*\n\n• *ID:* `{id}`\n• *Year:* {year}\n{authors}• *Source:* {source}\n• *Link:* {link}',
  'doi.authors': '• *Authors:* {authors}\n',
  'waifu.stats':
    '📊 *Waifu.imnb.cn Stats*\n• *Images:* {totalImages}\n• *Tags:* {totalTags}\n• *Requests:* {totalRequests}\n• *Users:* {totalUsers}',
  'waifu.feed_header': '📰 *Latest Waifu Images* ({n})',

  // ── ISBN / Open Library ─────────────────────────────────────
  'isbn.invalid': '⚠️ Enter a valid ISBN.\n\n*Example:*\n• *{prefix}{cmd} 9780140328721*',
  'isbn.not_found': '❌ No book with ISBN *{isbn}* found on Open Library.',
  'isbn.fetch_failed': '⚠️ Could not reach Open Library. Try again later.',
  'isbn.caption':
    '📚 *{title}*\n\n• *Author:* {authors}\n• *Year:* {year}\n• *Publisher:* {publisher}\n• *ISBN:* `{isbn}`\n• *Link:* {link}',
  'isbn.dl_not_found': '❌ No PDF/EPUB file for ISBN *{isbn}* on Libgen.',
  'isbn.dl_failed': '⚠️ Libgen download failed. Try again later.',
  'isbn.dl_too_large': '⚠️ File too large (max {max} MB).',
  'isbn.dl_caption':
    '📚 *{title}*\n\n• *Author:* {authors}\n• *Year:* {year}\n• *Publisher:* {publisher}\n• *Format:* {ext}\n• *Size:* {size} MB\n• *ISBN:* `{isbn}`\n• *Source:* Libgen',

  // ── Update / Restart / Reload (owner) ───────────────────────
  'update.checking': '🔍 Checking for updates from origin…',
  'update.running': '⬇️ Pulling update from origin…',
  'update.no_git': '❌ This folder is not a git checkout — cannot update.',
  'update.no_remote': '❌ Remote *origin* not found. Add one before updating.',
  'update.detached': '❌ HEAD is detached. Switch to a branch first (*git switch main*).',
  'update.dirty':
    '⚠️ *{n}* uncommitted file(s). Commit or stash first so the update cannot overwrite your work.',
  'update.diverged':
    '⚠️ Branch *{branch}* has *{n}* local commit(s) not on origin. Push/rebase first, then update again.',
  'update.fetch_failed': '❌ Fetch from origin failed:\n```\n{error}\n```',
  'update.up_to_date': '✅ Already up to date.\n• Branch: *{branch}*\n• HEAD: `{head}`',
  'update.pull_failed': '❌ Fast-forward failed:\n```\n{error}\n```',
  'update.install_failed':
    '❌ *bun install* failed at commit `{to}`. Code reverted to `{from}`.\n```\n{error}\n```',
  'update.verify_failed':
    '❌ New code failed verification (`bun build`) at `{to}`. Reverted to `{from}` — bot keeps running the old version.{deps}\n```\n{error}\n```',
  'update.deps_stale':
    '\n⚠️ `node_modules` still matches the new lockfile — run `bun install` manually.',
  'update.rolled_back': ' ↩️ rolled back',
  'update.install_ran': 'ran (lockfile changed)',
  'update.install_skipped': 'skipped (lockfile unchanged)',
  'update.preview':
    '🔍 *UPDATE AVAILABLE* (preview, not applied)\n\n• Branch: *{branch}*\n• `{from}` → `{to}`\n• New commits: *{n}*\n\n*Changes:*\n```\n{log}\n```\n\n*Files ({files_n}):*\n{files}',
  'update.updated':
    '✅ *UPDATE APPLIED*\n\n• Branch: *{branch}*\n• `{from}` → `{to}`\n• New commits: *{n}*\n• Install: {install}\n\n*Changes:*\n```\n{log}\n```\n\n_Bot restarting in a moment._',
  'update.unknown': '❌ Unknown update status: {status}',
  'update.rollback_running': '↩️ Reverting to the version before the last update…',
  'update.rollback_done':
    '✅ *ROLLBACK DONE*\n\n• From: `{to}`\n• Back to: `{from}`\n\n_Bot restarting on the old version._',
  'update.rollback_no_pending':
    'ℹ️ No pending update to roll back. The bot is already on a version that proved it boots.',
  'update.rollback_failed': '❌ Rollback to `{from}` failed (reset refused).\n```\n{error}\n```',
  'update.rollback_install_failed':
    '❌ Code is back at `{from}`, but `bun install` failed. Run it manually.\n```\n{error}\n```',
  'update.rollback_verify_failed':
    '❌ Code is back at `{from}`, but verification still fails — `node_modules` probably does not match. Run `bun install` manually.\n```\n{error}\n```',
  'restart.going_down':
    '🔄 *RESTART*\n\n• Mode: {mode}\n• Attempt: {n}/{max} within 3 minutes\n\n_Saving database and starting back up…_',
  'restart.mode_relaunch': 'relauncher (no supervisor)',
  'restart.rate_limited':
    '⛔ Restart refused: already {max} times in 3 minutes. The new code is probably crash-looping.\nCheck the log first, retry in *{wait}s*.',
  'restart.launch_failed':
    '❌ Could not prepare the relauncher, so the restart was *cancelled* — the bot stays up.\nRun it manually: `bun index.js` (or `pm2 restart ambatron`).',
  'reload.done': '✅ Reload done — {n} plugins, {ms} ms. Process stayed alive.'
};
