import os from 'os';
import v8 from 'v8';

const formatBytes = (bytes) => {
  if (!bytes || isNaN(bytes)) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  let val = Number(bytes);
  let i = 0;
  while (val >= 1024 && i < units.length - 1) {
    val /= 1024;
    i++;
  }
  return `${val.toFixed(2)} ${units[i]}`;
};

const formatDuration = (seconds) => {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${d}d ${h}h ${m}m ${s}s`;
};

const calculateCpuTimes = (cpus) => {
  return cpus.map((cpu) => {
    const times = cpu.times || { user: 0, nice: 0, sys: 0, idle: 0, irq: 0 };
    const total = (times.user || 0) + (times.nice || 0) + (times.sys || 0) + (times.idle || 0) + (times.irq || 0);
    const safeTotal = total > 0 ? total : 1;
    return {
      model: cpu.model || 'Unknown CPU',
      speed: cpu.speed || 0,
      user: (((times.user || 0) / safeTotal) * 100).toFixed(2),
      nice: (((times.nice || 0) / safeTotal) * 100).toFixed(2),
      sys: (((times.sys || 0) / safeTotal) * 100).toFixed(2),
      idle: (((times.idle || 0) / safeTotal) * 100).toFixed(2),
      irq: (((times.irq || 0) / safeTotal) * 100).toFixed(2)
    };
  });
};

const handler = async (m, { reply }) => {
  // OS Subsystem
  const hostname = os.hostname();
  const platform = os.platform();
  const arch = os.arch();
  const machine = typeof os.machine === 'function' ? os.machine() : arch;
  const release = os.release();
  const type = os.type();
  const osVer = typeof os.version === 'function' ? os.version() : '';
  const endian = typeof os.endianness === 'function' ? os.endianness() : '';
  const devNull = os.devNull || '/dev/null';
  const parallelism = typeof os.availableParallelism === 'function' ? os.availableParallelism() : (os.cpus()?.length || 1);
  const sysUptime = os.uptime();
  const botUptime = process.uptime();
  const loadAvg = os.loadavg().map((n) => n.toFixed(2)).join(', ');
  const tmpDir = os.tmpdir ? os.tmpdir() : '/tmp';
  const processPriority = typeof os.getPriority === 'function' ? os.getPriority(process.pid) : 0;
  const totalSignals = Object.keys(os.constants?.signals || {}).length;
  const totalErrnos = Object.keys(os.constants?.errno || {}).length;

  // Process User & Credential Subsystems
  let userInfo = {};
  try {
    userInfo = os.userInfo ? os.userInfo() : {};
  } catch {}
  const uid = typeof process.getuid === 'function' ? process.getuid() : userInfo.uid;
  const euid = typeof process.geteuid === 'function' ? process.geteuid() : null;
  const gid = typeof process.getgid === 'function' ? process.getgid() : userInfo.gid;
  const egid = typeof process.getegid === 'function' ? process.getegid() : null;
  const groups = typeof process.getgroups === 'function' ? process.getgroups() : [];

  // Host Memory
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;

  // Process & V8 Memory
  const mem = process.memoryUsage();
  const fastRss = typeof process.memoryUsage.rss === 'function' ? process.memoryUsage.rss() : mem.rss;
  const heap = typeof v8.getHeapStatistics === 'function' ? v8.getHeapStatistics() : {};
  const heapSpaces = typeof v8.getHeapSpaceStatistics === 'function' ? v8.getHeapSpaceStatistics() : [];
  const heapCode = typeof v8.getHeapCodeStatistics === 'function' ? v8.getHeapCodeStatistics() : null;
  const v8VersionTag = typeof v8.cachedDataVersionTag === 'function' ? v8.cachedDataVersionTag() : null;
  const cppHeap = typeof v8.getCppHeapStatistics === 'function' ? v8.getCppHeapStatistics() : null;
  const resUsage = typeof process.resourceUsage === 'function' ? process.resourceUsage() : null;
  const cpuUsage = typeof process.cpuUsage === 'function' ? process.cpuUsage() : null;
  const procAvailMem = typeof process.availableMemory === 'function' ? process.availableMemory() : null;
  const procConstrainedMem = typeof process.constrainedMemory === 'function' ? process.constrainedMemory() : null;

  // Process Execution & Event Loop State
  const activeHandles = typeof process._getActiveHandles === 'function' ? process._getActiveHandles().length : null;
  const activeRequests = typeof process._getActiveRequests === 'function' ? process._getActiveRequests().length : null;
  const activeResources = typeof process.getActiveResourcesInfo === 'function' ? process.getActiveResourcesInfo() : [];
  const hrTimeNs = typeof process.hrtime?.bigint === 'function' ? process.hrtime.bigint() : null;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || process.env.TZ || '-';
  const locale = Intl.DateTimeFormat().resolvedOptions().locale || '-';
  const totalEnvVars = Object.keys(process.env || {}).length;

  // Process Report & Component Versions
  let reportHeader = {};
  let userLimits = {};
  let uvUsage = {};
  let jsHeapReport = {};
  try {
    if (typeof process.report?.getReport === 'function') {
      const rep = process.report.getReport();
      if (rep?.header) reportHeader = rep.header;
      if (rep?.userLimits) userLimits = rep.userLimits;
      if (rep?.uvthreadResourceUsage) uvUsage = rep.uvthreadResourceUsage;
      if (rep?.javascriptHeap) jsHeapReport = rep.javascriptHeap;
    }
  } catch {}
  const compVers = reportHeader.componentVersions || process.versions || {};

  // Network Interfaces
  const netInterfaces = os.networkInterfaces() || {};
  const ifaceList = Object.entries(netInterfaces).map(([name, nets]) => {
    const addresses = (nets || []).map((net) => net.address).filter(Boolean);
    return `${name} (${addresses.join(', ') || '-'})`;
  });

  // CPU
  const rawCpus = os.cpus() || [];
  const cpus = calculateCpuTimes(rawCpus);

  let totalTimes = { user: 0, nice: 0, sys: 0, idle: 0, irq: 0 };
  for (const c of rawCpus) {
    const t = c.times || {};
    totalTimes.user += t.user || 0;
    totalTimes.nice += t.nice || 0;
    totalTimes.sys += t.sys || 0;
    totalTimes.idle += t.idle || 0;
    totalTimes.irq += t.irq || 0;
  }
  const sumTotal = totalTimes.user + totalTimes.nice + totalTimes.sys + totalTimes.idle + totalTimes.irq;
  const safeSum = sumTotal > 0 ? sumTotal : 1;
  const avgCpu = {
    user: ((totalTimes.user / safeSum) * 100).toFixed(2),
    nice: ((totalTimes.nice / safeSum) * 100).toFixed(2),
    sys: ((totalTimes.sys / safeSum) * 100).toFixed(2),
    idle: ((totalTimes.idle / safeSum) * 100).toFixed(2),
    irq: ((totalTimes.irq / safeSum) * 100).toFixed(2)
  };

  const cpuModel = rawCpus[0]?.model || 'Generic CPU';
  const cpuSpeed = rawCpus[0]?.speed || 0;

  // Bun-specific & Web globals
  const isBun = process.isBun === true;
  const bunRevision = (typeof Bun !== 'undefined' ? Bun.revision : process.revision) || '-';
  const isMainThread = typeof Bun !== 'undefined' ? Bun.isMainThread : true;
  const perfNow = typeof performance?.now === 'function' ? performance.now().toFixed(3) : null;
  const perfOrigin = typeof performance?.timeOrigin === 'number'
    ? new Date(performance.timeOrigin).toISOString()
    : null;
  const navConcurrency = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency : null;
  const envLang = process.env.LANG || process.env.LANGUAGE || '-';
  const envTerm = process.env.TERM || '-';
  const isBuildingSnapshot = typeof v8.startupSnapshot?.isBuildingSnapshot === 'function'
    ? v8.startupSnapshot.isBuildingSnapshot()
    : false;

  // Active Features
  const features = process.features || {};
  const activeFeatures = Object.entries(features)
    .filter(([, v]) => Boolean(v))
    .map(([k]) => k)
    .join(', ');

  // Message Assembly
  let text = `${global.t('srv.server_info')}\n`;
  text += global.t('srv.hostname', { v: hostname }) + '\n';
  text += global.t('srv.user', { v: userInfo.username || '-' }) + '\n';
  const euidS = euid !== null && euid !== uid ? ` (EUID: ${euid})` : '';
  const egidS = egid !== null && egid !== gid ? ` (EGID: ${egid})` : '';
  text += global.t('srv.uid_gid', { uid: uid ?? '-', euid: euidS, gid: gid ?? '-', egid: egidS }) + '\n';
  if (groups && groups.length > 0) text += global.t('srv.supp_groups', { v: groups.join(', ') }) + '\n';
  text += global.t('srv.tz_locale', { tz, locale }) + '\n';
  text += global.t('srv.platform', { v: `${platform} (${arch}, ${endian || 'LE'}, ${reportHeader.wordSize || 64}-bit)` }) + '\n';
  text += global.t('srv.os', { v: `${type} ${release}` }) + '\n';
  if (osVer) text += global.t('srv.kernel', { v: osVer }) + '\n';
  if (reportHeader.glibcVersionRuntime) text += global.t('srv.glibc', { v: reportHeader.glibcVersionRuntime }) + '\n';
  text += global.t('srv.interfaces', { v: ifaceList.join(', ') || '-' }) + '\n';
  text += global.t('srv.ram_server', { used: formatBytes(usedMem), total: formatBytes(totalMem), pct: ((usedMem / (totalMem || 1)) * 100).toFixed(2) }) + '\n';
  text += global.t('srv.free_ram', { v: formatBytes(freeMem) }) + '\n';
  text += global.t('srv.server_uptime', { v: formatDuration(sysUptime) }) + '\n';
  text += global.t('srv.bot_uptime', { v: formatDuration(botUptime) }) + '\n';
  text += global.t('srv.load_avg', { v: loadAvg }) + '\n';
  text += global.t('srv.parallelism', { v: parallelism }) + '\n';
  text += global.t('srv.process_priority', { v: processPriority }) + '\n';
  text += global.t('srv.pid', { pid: process.pid, ppid: process.ppid }) + '\n\n';

  text += `\n${global.t('srv.runtime_versions')}\n`;
  text += global.t('srv.engine', { v: typeof process.versions.bun !== 'undefined' ? `Bun v${process.versions.bun}` : `Node.js ${process.version}` }) + '\n';
  text += global.t('srv.node_api', { v: compVers.node || process.versions.node || '-' }) + '\n';
  text += global.t('srv.v8', { v: compVers.v8 || process.versions.v8 || '-' }) + '\n';
  text += global.t('srv.typescript', { v: compVers.typescript || '-', napi: process.versions.napi || '-' }) + '\n';
  text += global.t('srv.sqlite', { v: compVers.sqlite || process.versions.sqlite || '-' }) + '\n';
  text += global.t('srv.openssl', { v: compVers.openssl || process.versions.openssl || '-' }) + '\n';
  text += global.t('srv.libuv', { v: compVers.uv || process.versions.uv || '-' }) + '\n';
  text += global.t('srv.icu', { icu: compVers.icu || '-', unicode: compVers.unicode || '-' }) + '\n\n';

  text += `\n${global.t('srv.memory_usage')}\n`;
  text += global.t('srv.mem_rss', { v: formatBytes(fastRss) }) + '\n';
  text += global.t('srv.mem_heap_total', { v: formatBytes(mem.heapTotal) }) + '\n';
  text += global.t('srv.mem_heap_used', { v: formatBytes(mem.heapUsed) }) + '\n';
  text += global.t('srv.mem_external', { v: formatBytes(mem.external) }) + '\n';
  text += global.t('srv.mem_array_buffers', { v: formatBytes(mem.arrayBuffers) }) + '\n';
  if (procAvailMem) text += global.t('srv.mem_proc_avail', { v: formatBytes(procAvailMem) }) + '\n';
  if (procConstrainedMem) text += global.t('srv.mem_constrained', { v: formatBytes(procConstrainedMem) }) + '\n';
  if (heap.heap_size_limit) text += global.t('srv.mem_heap_limit', { v: formatBytes(heap.heap_size_limit) }) + '\n';
  if (heap.peak_malloced_memory) text += global.t('srv.mem_peak', { v: formatBytes(heap.peak_malloced_memory) }) + '\n';

  if (resUsage) {
    text += `\n${global.t('srv.resource_metrics')}\n`;
    text += global.t('srv.cpu_user_sys', { user: (resUsage.userCPUTime / 1000).toFixed(2), sys: (resUsage.systemCPUTime / 1000).toFixed(2) }) + '\n';
    text += global.t('srv.max_rss', { v: formatBytes(resUsage.maxRSS * 1024) }) + '\n';
    text += global.t('srv.page_faults', { minor: resUsage.minorPageFault, major: resUsage.majorPageFault }) + '\n';
    text += global.t('srv.context_switches', { vol: resUsage.voluntaryContextSwitches, invol: resUsage.involuntaryContextSwitches }) + '\n';
  }

  text += `\n${global.t('srv.total_cpu_usage')}\n`;
  text += global.t('srv.cpu_line', { model: cpuModel, speed: cpuSpeed }) + '\n';
  for (const k of ['user', 'nice', 'sys', 'idle', 'irq']) {
    text += global.t('srv.cpu_usage_row', { key: k, val: avgCpu[k] }) + '\n';
  }
  text += '\n';

  text += `${global.t('srv.cpu_cores', { n: cpus.length })}\n`;
  text += cpus
    .map((c, i) =>
      global.t('srv.core', { i: i + 1, model: c.model, speed: c.speed }) + '\n' +
      ['user', 'nice', 'sys', 'idle', 'irq'].map(k => global.t('srv.cpu_usage_row', { key: k, val: c[k] })).join('\n')
    )
    .join('\n\n');

  await (reply ? reply(text) : m.reply(text));
};

handler.command = ['srv', 'server', 'serverinfo'];
handler.help = ['srv'];
handler.tags = ['owner'];
handler.desc = 'Menampilkan statistik server, memori runtime V8, process resource, dan CPU load';
handler.limit = false;
handler.owner = true;
handler.group = false;
handler.private = false;

export default handler;
