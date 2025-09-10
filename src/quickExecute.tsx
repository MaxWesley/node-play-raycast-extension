import {
  Action,
  ActionPanel,
  List,
  showToast,
  Toast,
  Icon,
  getPreferenceValues,
} from '@raycast/api';
import { useEffect, useState } from 'react';
import { ProjectScript } from './types';
import { getQuickCommands } from './quickCommands';

export default function QuickExecuteCommand() {
  const [scripts, setScripts] = useState<ProjectScript[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    loadScripts();
  }, []);

  const loadScripts = async () => {
    try {
      setIsLoading(true);
      const quickScripts = await getQuickCommands();
      setScripts(quickScripts);
    } catch (error) {
      showToast({
        style: Toast.Style.Failure,
        title: 'Erro ao carregar scripts',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredScripts = scripts.filter(
    (script) =>
      script.projectName.toLowerCase().includes(searchText.toLowerCase()) ||
      script.scriptName.toLowerCase().includes(searchText.toLowerCase())
  );

  const executeScript = async (script: ProjectScript) => {
    try {
      const { exec } = await import('child_process');

      // Executar npm run com o nome completo do script (incluindo ray:)
      const fullScriptName = script.scriptName.startsWith('ray:')
        ? script.scriptName
        : `ray:${script.scriptName}`;
      const command = `osascript -e 'tell application "Terminal" to activate' -e 'tell application "Terminal" to do script "cd \\"${script.projectPath}\\" && npm run ${fullScriptName}"'`;

      exec(command, (error) => {
        if (error) {
          console.error('Error opening terminal:', error);
          showToast({
            style: Toast.Style.Failure,
            title: 'Erro ao abrir terminal',
            message: error.message,
          });
          return;
        }

        showToast({
          style: Toast.Style.Success,
          title: 'Script executado',
          message: `${script.scriptName} em ${script.projectName}`,
        });
      });
    } catch (error) {
      showToast({
        style: Toast.Style.Failure,
        title: 'Erro ao executar script',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  };

  if (isLoading) {
    return (
      <List isLoading={true} searchBarPlaceholder="Carregando scripts..." />
    );
  }

  if (scripts.length === 0) {
    return (
      <List searchBarPlaceholder="Nenhum script encontrado">
        <List.EmptyView
          icon={Icon.Folder}
          title="Nenhum script Raycast encontrado"
          description="Configure projetos com scripts no objeto 'raycast' do package.json"
          actions={
            <ActionPanel>
              <Action
                title="Abrir Configurações"
                icon={Icon.Gear}
                onAction={() => {
                  const { exec } = require('child_process');
                  exec('raycast://extensions/maxwesley/node-play/configure');
                }}
              />
            </ActionPanel>
          }
        />
      </List>
    );
  }

  return (
    <List
      isLoading={isLoading}
      onSearchTextChange={setSearchText}
      searchBarPlaceholder="Buscar scripts rápidos..."
      throttle
    >
      {filteredScripts.map((script, index) => (
        <List.Item
          key={`${script.projectPath}-${script.scriptName}-${index}`}
          title={script.scriptName}
          subtitle={script.projectName}
          accessories={[{ text: script.projectPath }]}
          actions={
            <ActionPanel>
              <Action
                title="Executar Script"
                icon={Icon.Play}
                onAction={() => executeScript(script)}
              />
              <Action
                title="Abrir no Terminal"
                icon={Icon.Terminal}
                onAction={async () => {
                  const { exec } = await import('child_process');
                  exec(`open -a Terminal "${script.projectPath}"`);
                }}
              />
              <Action
                title="Abrir no Finder"
                icon={Icon.Finder}
                onAction={async () => {
                  const { exec } = await import('child_process');
                  exec(`open "${script.projectPath}"`);
                }}
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
