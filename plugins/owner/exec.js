import { exec as _exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(_exec);

const handler = async (msg, { text, reply }) => {
    if (!text) return reply(global.t('exec.no_cmd'));

    try {
        const { stdout, stderr } = await execAsync(text, { timeout: 30000, maxBuffer: 1024 * 1024 });
        const out = stdout || stderr || global.t('exec.no_output');
        return await reply(global.t('exec.result', { output: out.trim().substring(0, 3000) }));
    } catch (error) {
        const out = error.stdout || error.stderr || error.message || global.t('exec.error_occurred');
        return await reply(global.t('exec.result', { output: out.trim().substring(0, 3000) }));
    }
};

handler.command = ['exec', 'sh', 'bash'];
handler.help = ['exec <perintah>'];
handler.tags = ['owner'];
handler.desc = 'Eksekusi terminal bash';
handler.owner = true;
export default handler;
