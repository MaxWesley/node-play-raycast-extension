import { Config } from './types';
export declare function getConfig(): Promise<Config>;
export declare function saveConfig(config: Config): Promise<void>;
export declare function addRootDirectory(path: string): Promise<void>;
export declare function removeRootDirectory(path: string): Promise<void>;
//# sourceMappingURL=config.d.ts.map