import fs from 'fs';

const AUTH_DIR_NAME = process.env.SESSION_DIR || 'session_auth';
const SETTING_FILE = `./db/settings-${AUTH_DIR_NAME}.json`;

let cachedSettings = null;

export function getBotSettings() {
    if (cachedSettings !== null) return cachedSettings;
    if (fs.existsSync(SETTING_FILE)) {
        try {
            const data = JSON.parse(fs.readFileSync(SETTING_FILE, 'utf8'));
            cachedSettings = {
                autoReadStatus: typeof data.autoReadStatus === 'boolean' ? data.autoReadStatus : true,
                autoReadMessage: typeof data.autoReadMessage === 'boolean' ? data.autoReadMessage : false,
                antiCall: typeof data.antiCall === 'boolean' ? data.antiCall : false,
                autoDownload: typeof data.autoDownload === 'boolean' ? data.autoDownload : true,
                groupMode: typeof data.groupMode === 'boolean' ? data.groupMode : true,
                publicMode: typeof data.publicMode === 'boolean' ? data.publicMode : true,
                whitelistGroups: Array.isArray(data.whitelistGroups) ? data.whitelistGroups : []
            };
            return cachedSettings;
        } catch (e) {}
    }
    cachedSettings = {
        autoReadStatus: true,
        autoReadMessage: false,
        antiCall: false,
        autoDownload: true,
        groupMode: true,
        publicMode: true,
        whitelistGroups: []
    };
    return cachedSettings;
}

export function updateBotSettings(newSettings = {}) {
    let data = getBotSettings();
    data = { ...data, ...newSettings };
    cachedSettings = data;
    try {
        const content = JSON.stringify(data, null, 2);
        if (typeof Bun !== 'undefined' && typeof Bun.write === 'function') {
            Bun.write(SETTING_FILE, content).catch(() => {});
        } else {
            fs.writeFileSync(SETTING_FILE, content, 'utf8');
        }
    } catch (e) {}
    return data;
}
