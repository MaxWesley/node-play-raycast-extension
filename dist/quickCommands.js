"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getQuickCommands = getQuickCommands;
exports.generateCommandName = generateCommandName;
exports.generateCommandTitle = generateCommandTitle;
exports.generateCommandDescription = generateCommandDescription;
const config_1 = require("./config");
const projectScanner_1 = require("./projectScanner");
async function getQuickCommands() {
    try {
        const config = await (0, config_1.getConfig)();
        if (config.rootDirectories.length === 0) {
            return [];
        }
        const projects = await (0, projectScanner_1.scanForProjects)(config.rootDirectories);
        const scripts = (0, projectScanner_1.flattenProjectsToScripts)(projects);
        // Retornar apenas os primeiros 20 scripts para evitar sobrecarga
        return scripts.slice(0, 20);
    }
    catch (error) {
        console.error('Error getting quick commands:', error);
        return [];
    }
}
function generateCommandName(script) {
    // Gerar nome único para o comando baseado no projeto e script
    const projectName = script.projectName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const scriptName = script.scriptName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    return `${projectName}-${scriptName}`;
}
function generateCommandTitle(script) {
    return `${script.scriptName} (${script.projectName})`;
}
function generateCommandDescription(script) {
    return `Execute ${script.scriptName} in ${script.projectName}`;
}
//# sourceMappingURL=quickCommands.js.map