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
exports.default = ConfigureCommand;
const jsx_runtime_1 = require("react/jsx-runtime");
const api_1 = require("@raycast/api");
const react_1 = require("react");
const config_1 = require("./config");
function AddDirectoryForm() {
    const { pop } = (0, api_1.useNavigation)();
    const [path, setPath] = (0, react_1.useState)('');
    const handleSubmit = async () => {
        if (!path.trim()) {
            (0, api_1.showToast)({
                style: api_1.Toast.Style.Failure,
                title: 'Caminho inválido',
                message: 'Por favor, insira um caminho válido',
            });
            return;
        }
        try {
            await (0, config_1.addRootDirectory)(path.trim());
            (0, api_1.showToast)({
                style: api_1.Toast.Style.Success,
                title: 'Pasta adicionada',
                message: path.trim(),
            });
            pop();
        }
        catch (error) {
            (0, api_1.showToast)({
                style: api_1.Toast.Style.Failure,
                title: 'Erro ao adicionar pasta',
                message: error instanceof Error ? error.message : 'Erro desconhecido',
            });
        }
    };
    return ((0, jsx_runtime_1.jsx)(api_1.Form, { actions: (0, jsx_runtime_1.jsx)(api_1.ActionPanel, { children: (0, jsx_runtime_1.jsx)(api_1.Action, { title: "Adicionar Pasta", onAction: handleSubmit }) }), children: (0, jsx_runtime_1.jsx)(api_1.Form.TextField, { id: "path", title: "Caminho da Pasta", placeholder: "/Users/seu-usuario/Documents/projetos", value: path, onChange: setPath, info: "Digite o caminho completo da pasta que cont\u00E9m seus projetos Node.js" }) }));
}
function ConfigureCommand() {
    const { push } = (0, api_1.useNavigation)();
    const [rootDirectories, setRootDirectories] = (0, react_1.useState)([]);
    const [isLoading, setIsLoading] = (0, react_1.useState)(true);
    (0, react_1.useEffect)(() => {
        loadConfig();
    }, []);
    const loadConfig = async () => {
        try {
            const config = await (0, config_1.getConfig)();
            setRootDirectories(config.rootDirectories);
        }
        catch (error) {
            (0, api_1.showToast)({
                style: api_1.Toast.Style.Failure,
                title: 'Erro ao carregar configuração',
                message: error instanceof Error ? error.message : 'Erro desconhecido',
            });
        }
        finally {
            setIsLoading(false);
        }
    };
    const addDirectory = async () => {
        console.log('addDirectory - abrindo seletor de pastas');
        try {
            const { exec } = await Promise.resolve().then(() => __importStar(require('child_process')));
            const script = `
        tell application "System Events"
          activate
          set selectedFolder to choose folder with prompt "Selecione uma pasta raiz para projetos Node.js:"
          return POSIX path of selectedFolder
        end tell
      `;
            exec(`osascript -e '${script}'`, (error, stdout) => {
                if (error) {
                    console.error('AppleScript error:', error);
                    // Se o usuário cancelou, não mostrar erro
                    if (error.code === 1 && error.signal === null) {
                        console.log('Usuário cancelou a seleção');
                        return;
                    }
                    (0, api_1.showToast)({
                        style: api_1.Toast.Style.Failure,
                        title: 'Erro ao selecionar pasta',
                        message: 'Verifique as permissões do Raycast ou tente novamente',
                    });
                    return;
                }
                const selectedPath = stdout.trim();
                console.log('Selected path:', selectedPath);
                if (selectedPath && !rootDirectories.includes(selectedPath)) {
                    (0, config_1.addRootDirectory)(selectedPath).then(() => {
                        setRootDirectories((prev) => [...prev, selectedPath]);
                        (0, api_1.showToast)({
                            style: api_1.Toast.Style.Success,
                            title: 'Pasta adicionada',
                            message: selectedPath,
                        });
                    });
                }
                else if (selectedPath && rootDirectories.includes(selectedPath)) {
                    (0, api_1.showToast)({
                        style: api_1.Toast.Style.Failure,
                        title: 'Pasta já adicionada',
                        message: 'Esta pasta já está na lista',
                    });
                }
            });
        }
        catch (error) {
            console.error('Error in addDirectory:', error);
            (0, api_1.showToast)({
                style: api_1.Toast.Style.Failure,
                title: 'Erro ao adicionar pasta',
                message: error instanceof Error ? error.message : 'Erro desconhecido',
            });
        }
    };
    const removeDirectory = async (path) => {
        try {
            await (0, config_1.removeRootDirectory)(path);
            setRootDirectories((prev) => prev.filter((p) => p !== path));
            (0, api_1.showToast)({
                style: api_1.Toast.Style.Success,
                title: 'Pasta removida',
                message: path,
            });
        }
        catch (error) {
            (0, api_1.showToast)({
                style: api_1.Toast.Style.Failure,
                title: 'Erro ao remover pasta',
                message: error instanceof Error ? error.message : 'Erro desconhecido',
            });
        }
    };
    const openInFinder = async (path) => {
        const { exec } = await Promise.resolve().then(() => __importStar(require('child_process')));
        exec(`open "${path}"`);
    };
    return ((0, jsx_runtime_1.jsxs)(api_1.List, { isLoading: isLoading, searchBarPlaceholder: "Configurar pastas raiz...", children: [(0, jsx_runtime_1.jsx)(api_1.List.Section, { title: "Pastas Raiz Configuradas", children: rootDirectories.map((path, index) => ((0, jsx_runtime_1.jsx)(api_1.List.Item, { title: path.split('/').pop() || path, subtitle: path, icon: api_1.Icon.Folder, actions: (0, jsx_runtime_1.jsxs)(api_1.ActionPanel, { children: [(0, jsx_runtime_1.jsx)(api_1.Action, { title: "Remover Pasta", icon: api_1.Icon.Trash, style: api_1.Action.Style.Destructive, onAction: () => removeDirectory(path) }), (0, jsx_runtime_1.jsx)(api_1.Action, { title: "Abrir no Finder", icon: api_1.Icon.Finder, onAction: () => openInFinder(path) })] }) }, index))) }), (0, jsx_runtime_1.jsx)(api_1.List.Section, { title: "A\u00E7\u00F5es", children: (0, jsx_runtime_1.jsx)(api_1.List.Item, { title: "Adicionar Nova Pasta", subtitle: "Selecionar pasta usando o seletor nativo do macOS", icon: api_1.Icon.Plus, actions: (0, jsx_runtime_1.jsx)(api_1.ActionPanel, { children: (0, jsx_runtime_1.jsx)(api_1.Action, { title: "Selecionar Pasta", icon: api_1.Icon.Plus, onAction: addDirectory }) }) }) }), rootDirectories.length === 0 && ((0, jsx_runtime_1.jsx)(api_1.List.EmptyView, { icon: api_1.Icon.Folder, title: "Nenhuma pasta configurada", description: "Adicione pastas raiz que contenham projetos Node.js", actions: (0, jsx_runtime_1.jsx)(api_1.ActionPanel, { children: (0, jsx_runtime_1.jsx)(api_1.Action, { title: "Adicionar Primeira Pasta", icon: api_1.Icon.Plus, onAction: addDirectory }) }) }))] }));
}
//# sourceMappingURL=configure.js.map