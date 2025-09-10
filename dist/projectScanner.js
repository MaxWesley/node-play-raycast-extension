"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scanForProjects = scanForProjects;
exports.flattenProjectsToScripts = flattenProjectsToScripts;
const promises_1 = require("fs/promises");
const path_1 = require("path");
async function scanForProjects(rootDirectories) {
    const projects = [];
    for (const rootDir of rootDirectories) {
        try {
            const foundProjects = await scanDirectory(rootDir);
            projects.push(...foundProjects);
        }
        catch (error) {
            console.error(`Error scanning directory ${rootDir}:`, error);
        }
    }
    return projects;
}
async function scanDirectory(dirPath) {
    const projects = [];
    try {
        const entries = await (0, promises_1.readdir)(dirPath, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = (0, path_1.join)(dirPath, entry.name);
            if (entry.isDirectory()) {
                const subProjects = await scanDirectory(fullPath);
                projects.push(...subProjects);
            }
            else if (entry.name === "package.json") {
                try {
                    const packageJsonContent = await (0, promises_1.readFile)(fullPath, "utf-8");
                    const packageJson = JSON.parse(packageJsonContent);
                    if (packageJson.scripts && typeof packageJson.scripts === "object") {
                        const projectName = packageJson.name ||
                            entry.name.replace("package.json", "").trim() ||
                            "unnamed-project";
                        projects.push({
                            name: projectName,
                            path: dirPath,
                            scripts: packageJson.scripts,
                        });
                    }
                }
                catch (error) {
                    console.error(`Error reading package.json at ${fullPath}:`, error);
                }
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
        for (const [scriptName, scriptCommand] of Object.entries(project.scripts)) {
            scripts.push({
                projectName: project.name,
                scriptName,
                scriptCommand,
                projectPath: project.path,
            });
        }
    }
    return scripts;
}
//# sourceMappingURL=projectScanner.js.map