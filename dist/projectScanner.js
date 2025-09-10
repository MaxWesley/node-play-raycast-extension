"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scanForProjects = scanForProjects;
exports.flattenProjectsToScripts = flattenProjectsToScripts;
const promises_1 = require("fs/promises");
const path_1 = require("path");
// Pastas que devem ser ignoradas para economizar memória
const IGNORED_DIRECTORIES = new Set([
    'node_modules',
    '.git',
    '.vscode',
    '.idea',
    'dist',
    'build',
    'coverage',
    '.nyc_output',
    'logs',
    'tmp',
    'temp',
    '.cache',
    '.next',
    '.nuxt',
    'vendor',
    'bower_components',
    '.sass-cache',
    '.parcel-cache',
    '.DS_Store',
    'Thumbs.db',
    '.env',
    '.env.local',
    '.env.development.local',
    '.env.test.local',
    '.env.production.local',
    'package-lock.json',
    'yarn.lock',
    'pnpm-lock.yaml',
    '.npm',
    '.yarn',
    '.pnpm',
    'lib',
    'libs',
    'packages',
    'apps',
    'workspaces',
]);
// Limite de profundidade para evitar recursão infinita
const MAX_DEPTH = 5;
async function scanForProjects(rootDirectories) {
    const projects = [];
    for (const rootDir of rootDirectories) {
        try {
            console.log(`Scanning directory: ${rootDir}`);
            const foundProjects = await scanDirectory(rootDir, 0);
            projects.push(...foundProjects);
            console.log(`Found ${foundProjects.length} projects in ${rootDir}`);
        }
        catch (error) {
            console.error(`Error scanning directory ${rootDir}:`, error);
        }
    }
    return projects;
}
async function scanDirectory(dirPath, depth) {
    // Limitar profundidade para evitar consumo excessivo de memória
    if (depth > MAX_DEPTH) {
        console.log(`Max depth reached for ${dirPath}`);
        return [];
    }
    const projects = [];
    try {
        const entries = await (0, promises_1.readdir)(dirPath, { withFileTypes: true });
        // Verificar se há package.json no diretório atual primeiro
        const packageJsonEntry = entries.find((entry) => entry.name === 'package.json');
        if (packageJsonEntry) {
            try {
                const packageJsonPath = (0, path_1.join)(dirPath, packageJsonEntry.name);
                const packageJsonContent = await (0, promises_1.readFile)(packageJsonPath, 'utf-8');
                const packageJson = JSON.parse(packageJsonContent);
                // Buscar scripts que começam com "ray:" no objeto 'scripts'
                if (packageJson.scripts && typeof packageJson.scripts === 'object') {
                    const rayScripts = Object.keys(packageJson.scripts).filter((scriptName) => scriptName.startsWith('ray:'));
                    if (rayScripts.length > 0) {
                        const projectName = packageJson.name || dirPath.split('/').pop() || 'unnamed-project';
                        // Criar objeto apenas com scripts que começam com "ray:"
                        const filteredScripts = {};
                        rayScripts.forEach((scriptName) => {
                            filteredScripts[scriptName] = packageJson.scripts[scriptName];
                        });
                        let finalProjectName = '';
                        if (projectName.startsWith('ray:')) {
                            finalProjectName = projectName.split('ray:')[1];
                        }
                        else {
                            finalProjectName = projectName;
                        }
                        projects.push({
                            name: finalProjectName,
                            path: dirPath,
                            scripts: filteredScripts,
                        });
                        console.log(`Found project: ${projectName} at ${dirPath} with ${rayScripts.length} ray scripts`);
                    }
                }
            }
            catch (error) {
                console.error(`Error reading package.json at ${dirPath}:`, error);
            }
        }
        // Sempre escanear subdiretórios para encontrar todos os projetos (monorepo)
        for (const entry of entries) {
            if (entry.isDirectory() && !IGNORED_DIRECTORIES.has(entry.name)) {
                const fullPath = (0, path_1.join)(dirPath, entry.name);
                // Log para debug
                if (depth === 0) {
                    console.log(`Scanning subdirectory: ${entry.name}`);
                }
                try {
                    const subProjects = await scanDirectory(fullPath, depth + 1);
                    projects.push(...subProjects);
                }
                catch (error) {
                    console.error(`Error scanning subdirectory ${fullPath}:`, error);
                }
            }
            else if (entry.isDirectory() && IGNORED_DIRECTORIES.has(entry.name)) {
                console.log(`Ignoring directory: ${entry.name}`);
            }
        }
    }
    catch (error) {
        console.error(`Error reading directory ${dirPath}:`, error);
    }
    return projects;
}
function flattenProjectsToScripts(projects) {
    const scripts = [];
    for (const project of projects) {
        // Filtrar apenas scripts válidos
        const validScripts = Object.entries(project.scripts).filter(([scriptName, scriptCommand]) => scriptName &&
            scriptCommand &&
            typeof scriptCommand === 'string' &&
            scriptCommand.trim().length > 0);
        for (const [scriptName, scriptCommand] of validScripts) {
            // Remover o prefixo "ray:" do nome do script para exibição
            const displayName = scriptName.startsWith('ray:')
                ? scriptName.substring(4) // Remove "ray:" (4 caracteres)
                : scriptName;
            scripts.push({
                projectName: project.name,
                scriptName: displayName, // Nome sem o prefixo ray:
                scriptCommand: scriptCommand,
                projectPath: project.path,
            });
        }
    }
    console.log(`Flattened ${scripts.length} scripts from ${projects.length} projects`);
    return scripts;
}
//# sourceMappingURL=projectScanner.js.map