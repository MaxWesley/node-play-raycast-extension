import { NodeProject, ProjectScript } from './types';
export declare function scanForProjects(rootDirectories: string[]): Promise<NodeProject[]>;
export declare function flattenProjectsToScripts(projects: NodeProject[]): ProjectScript[];
//# sourceMappingURL=projectScanner.d.ts.map