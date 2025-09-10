"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConfig = getConfig;
exports.saveConfig = saveConfig;
exports.addRootDirectory = addRootDirectory;
exports.removeRootDirectory = removeRootDirectory;
const api_1 = require("@raycast/api");
const CONFIG_KEY = "nodePlayConfig";
async function getConfig() {
    try {
        const stored = await api_1.LocalStorage.getItem(CONFIG_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
        return { rootDirectories: [] };
    }
    catch (error) {
        return { rootDirectories: [] };
    }
}
async function saveConfig(config) {
    await api_1.LocalStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}
async function addRootDirectory(path) {
    const config = await getConfig();
    if (!config.rootDirectories.includes(path)) {
        config.rootDirectories.push(path);
        await saveConfig(config);
    }
}
async function removeRootDirectory(path) {
    const config = await getConfig();
    config.rootDirectories = config.rootDirectories.filter((p) => p !== path);
    await saveConfig(config);
}
//# sourceMappingURL=config.js.map