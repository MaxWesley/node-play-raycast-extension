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
exports.default = Command;
const jsx_runtime_1 = require("react/jsx-runtime");
const api_1 = require("@raycast/api");
const react_1 = require("react");
const projectScanner_1 = require("./projectScanner");
const config_1 = require("./config");
function Command() {
    const [scripts, setScripts] = (0, react_1.useState)([]);
    const [isLoading, setIsLoading] = (0, react_1.useState)(true);
    const [searchText, setSearchText] = (0, react_1.useState)('');
    (0, react_1.useEffect)(() => {
        loadScripts();
    }, []);
    const loadScripts = async () => {
        try {
            setIsLoading(true);
            const config = await (0, config_1.getConfig)();
            if (config.rootDirectories.length === 0) {
                setScripts([]);
                return;
            }
            const projects = await (0, projectScanner_1.scanForProjects)(config.rootDirectories);
            const allScripts = (0, projectScanner_1.flattenProjectsToScripts)(projects);
            setScripts(allScripts);
        }
        catch (error) {
            (0, api_1.showToast)({
                style: api_1.Toast.Style.Failure,
                title: 'Erro ao carregar projetos',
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
            // Executar npm run com o nome completo do script (incluindo ray:) e trazer terminal para frente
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
                    title: 'Terminal aberto',
                    message: `Executando ${script.scriptName} em ${script.projectName}`,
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
        return ((0, jsx_runtime_1.jsx)(api_1.List, { isLoading: true, searchBarPlaceholder: "Carregando projetos..." }));
    }
    if (scripts.length === 0) {
        return ((0, jsx_runtime_1.jsx)(api_1.List, { searchBarPlaceholder: "Nenhum projeto encontrado", children: (0, jsx_runtime_1.jsx)(api_1.List.EmptyView, { icon: api_1.Icon.Folder, title: "Nenhum projeto Node.js encontrado", description: "Configure as pastas raiz dos seus projetos nas prefer\u00EAncias", actions: (0, jsx_runtime_1.jsx)(api_1.ActionPanel, { children: (0, jsx_runtime_1.jsx)(api_1.Action, { title: "Abrir Configura\u00E7\u00F5es", icon: api_1.Icon.Gear, onAction: async () => {
                            const { exec } = await Promise.resolve().then(() => __importStar(require('child_process')));
                            exec('raycast://extensions/maxwesley/node-play/configure');
                        } }) }) }) }));
    }
    return ((0, jsx_runtime_1.jsx)(api_1.List, { isLoading: isLoading, onSearchTextChange: setSearchText, searchBarPlaceholder: "Buscar projetos e scripts...", throttle: true, children: filteredScripts.map((script, index) => ((0, jsx_runtime_1.jsx)(api_1.List.Item, { title: script.scriptName, subtitle: script.projectName, accessories: [{ text: script.projectPath }], actions: (0, jsx_runtime_1.jsxs)(api_1.ActionPanel, { children: [(0, jsx_runtime_1.jsx)(api_1.Action, { title: "Executar Script", icon: api_1.Icon.Play, onAction: () => executeScript(script) }), (0, jsx_runtime_1.jsx)(api_1.Action, { title: "Abrir no Terminal", icon: api_1.Icon.Terminal, onAction: async () => {
                            const { exec } = await Promise.resolve().then(() => __importStar(require('child_process')));
                            exec(`open -a Terminal "${script.projectPath}"`);
                        } }), (0, jsx_runtime_1.jsx)(api_1.Action, { title: "Abrir no Finder", icon: api_1.Icon.Finder, onAction: async () => {
                            const { exec } = await Promise.resolve().then(() => __importStar(require('child_process')));
                            exec(`open "${script.projectPath}"`);
                        } }), (0, jsx_runtime_1.jsx)(api_1.Action, { title: "Recarregar Projetos", icon: api_1.Icon.ArrowClockwise, onAction: loadScripts })] }) }, `${script.projectPath}-${script.scriptName}-${index}`))) }));
}
//# sourceMappingURL=index.js.map