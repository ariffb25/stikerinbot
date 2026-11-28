import os from 'os';
import { performance } from 'perf_hooks';

const handler = async (m) => {
  const config = {
    database: {
      type: process.env.DB_DRIVER || 'sqlite'
    }
  };

  const start = performance.now();
  const runtime =
    typeof process.versions.bun !== 'undefined'
      ? `Bun ${process.versions.bun}`
      : `Node.js ${process.version}`;

  const uptimeSec = process.uptime();
  const days = Math.floor(uptimeSec / 86400);
  const hours = Math.floor((uptimeSec % 86400) / 3600);
  const minutes = Math.floor((uptimeSec % 3600) / 60);
  const seconds = Math.floor(uptimeSec % 60);

  const memUsage = (process.memoryUsage().rss / 1024 / 1024).toFixed(2);
  const latency = (performance.now() - start).toFixed(2);

  const message =
    `🚀 *PONG!*\n\n` +
    `⚡ *Latency:* ${latency} ms\n` +
    `⏱️ *Uptime:* ${days}d ${hours}h ${minutes}m ${seconds}s\n` +
    `💻 *Runtime:* ${runtime}\n` +
    `💾 *RAM Bot:* ${memUsage} MB / ${(os.totalmem() / 1024 / 1024 / 1024).toFixed(1)} GB\n` +
    `🗄️ *Database:* ${config.database.type.toUpperCase()}`;

  await m.reply(message);
};

handler.command = ['ping', 'speed', 'p'];
handler.help = ['ping'];
handler.tags = ['general'];
handler.desc = 'Cek respon bot, uptime, runtime, RAM, dan status database';
handler.limit = false;
handler.owner = false;
handler.premium = false;
handler.group = false;
handler.private = false;

export default handler;
