import { getConfig } from './config';
import { scanForProjects, flattenProjectsToScripts } from './projectScanner';
import { ProjectScript } from './types';

export async function getQuickCommands(): Promise<ProjectScript[]> {
  try {
    const config = await getConfig();
    
    if (config.rootDirectories.length === 0) {
      return [];
    }

    const projects = await scanForProjects(config.rootDirectories);
    const scripts = flattenProjectsToScripts(projects);
    
    // Retornar apenas os primeiros 20 scripts para evitar sobrecarga
    return scripts.slice(0, 20);
  } catch (error) {
    console.error('Error getting quick commands:', error);
    return [];
  }
}

export function generateCommandName(script: ProjectScript): string {
  // Gerar nome único para o comando baseado no projeto e script
  const projectName = script.projectName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  const scriptName = script.scriptName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  return `${projectName}-${scriptName}`;
}

export function generateCommandTitle(script: ProjectScript): string {
  return `${script.scriptName} (${script.projectName})`;
}

export function generateCommandDescription(script: ProjectScript): string {
  return `Execute ${script.scriptName} in ${script.projectName}`;
}
