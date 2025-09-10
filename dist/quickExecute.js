"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = QuickExecuteCommand;
const jsx_runtime_1 = require("react/jsx-runtime");
const api_1 = require("@raycast/api");
const react_1 = require("react");
const quickCommands_1 = require("./quickCommands");
function QuickExecuteCommand() {
    const [scripts, setScripts] = (0, react_1.useState)([]);
    const [isLoading, setIsLoading] = (0, react_1.useState)(true);
    const [searchText, setSearchText] = (0, react_1.useState)('');
    (0, react_1.useEffect)(() => {
        loadScripts();
    }, []);
    const loadScripts = async () => {
        try {
            setIsLoading(true);
            const quickScripts = await (0, quickCommands_1.getQuickCommands)();
            setScripts(quickScripts);
        }
        catch (error) {
            (0, api_1.showToast)({
                style: api_1.Toast.Style.Failure,
                title: 'Erro ao carregar scripts',
                message: error instanceof Error ? error.message : 'Erro desconhecido',
            });
        }
        finally {
            setIsLoading(false);
        }
    };
    const filteredScripts = scripts.filter((script) => script.projectName.toLowerCase().includes(searchText.toLowerCase()) ||
        script.scriptName.toLowerCase().includes(searchText.toLowerCase()));
    const executeScript = async (script) => {
        try {
            const { exec } = await Promise.resolve().then(() => __importStar(require('child_process')));
            // Executar npm run com o nome completo do script (incluindo ray:)
            const fullScriptName = script.scriptName.startsWith('ray:')
                ? script.scriptName
                : `ray:${script.scriptName}`;
            const command = `osascript -e 'tell application "Terminal" to activate' -e 'tell application "Terminal" to do script "cd \\"${script.projectPath}\\" && npm run ${fullScriptName}"'`;
            exec(command, (error) => {
                if (error) {
                    console.error('Error opening terminal:', error);
                    (0, api_1.showToast)({
                        style: api_1.Toast.Style.Failure,
                        title: 'Erro ao abrir terminal',
                        message: error.message,
                    });
                    return;
                }
                (0, api_1.showToast)({
                    style: api_1.Toast.Style.Success,
                    title: 'Script executado',
                    message: `${script.scriptName} em ${script.projectName}`,
                });
            });
        }
        catch (error) {
            (0, api_1.showToast)({
                style: api_1.Toast.Style.Failure,
                title: 'Erro ao executar script',
                message: error instanceof Error ? error.message : 'Erro desconhecido',
            });
        }
    };
    if (isLoading) {
        return ((0, jsx_runtime_1.jsx)(api_1.List, { isLoading: true, searchBarPlaceholder: "Carregando scripts..." }));
    }
    if (scripts.length === 0) {
        return ((0, jsx_runtime_1.jsx)(api_1.List, { searchBarPlaceholder: "Nenhum script encontrado", children: (0, jsx_runtime_1.jsx)(api_1.List.EmptyView, { icon: api_1.Icon.Folder, title: "Nenhum script Raycast encontrado", description: "Configure projetos com scripts no objeto 'raycast' do package.json", actions: (0, jsx_runtime_1.jsx)(api_1.ActionPanel, { children: (0, jsx_runtime_1.jsx)(api_1.Action, { title: "Abrir Configura\u00E7\u00F5es", icon: api_1.Icon.Gear, onAction: () => {
                            const { exec } = require('child_process');
                            exec('raycast://extensions/maxwesley/node-play/configure');
                        } }) }) }) }));
    }
    return ((0, jsx_runtime_1.jsx)(api_1.List, { isLoading: isLoading, onSearchTextChange: setSearchText, searchBarPlaceholder: "Buscar scripts r\u00E1pidos...", throttle: true, children: filteredScripts.map((script, index) => ((0, jsx_runtime_1.jsx)(api_1.List.Item, { title: script.scriptName, subtitle: script.projectName, accessories: [{ text: script.projectPath }], actions: (0, jsx_runtime_1.jsxs)(api_1.ActionPanel, { children: [(0, jsx_runtime_1.jsx)(api_1.Action, { title: "Executar Script", icon: api_1.Icon.Play, onAction: () => executeScript(script) }), (0, jsx_runtime_1.jsx)(api_1.Action, { title: "Abrir no Terminal", icon: api_1.Icon.Terminal, onAction: async () => {
                            const { exec } = await Promise.resolve().then(() => __importStar(require('child_process')));
                            exec(`open -a Terminal "${script.projectPath}"`);
                        } }), (0, jsx_runtime_1.jsx)(api_1.Action, { title: "Abrir no Finder", icon: api_1.Icon.Finder, onAction: async () => {
                            const { exec } = await Promise.resolve().then(() => __importStar(require('child_process')));
                            exec(`open "${script.projectPath}"`);
                        } })] }) }, `${script.projectPath}-${script.scriptName}-${index}`))) }));
}
//# sourceMappingURL=quickExecute.js.map