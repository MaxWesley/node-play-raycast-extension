import {
  Action,
  ActionPanel,
  List,
  showToast,
  Toast,
  Icon,
  showHUD,
} from '@raycast/api';
import { useEffect, useState } from 'react';
import { getConfig, addRootDirectory, removeRootDirectory } from './config';

export default function ConfigureCommand() {
  const [rootDirectories, setRootDirectories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const config = await getConfig();
      setRootDirectories(config.rootDirectories);
    } catch (error) {
      showToast({
        style: Toast.Style.Failure,
        title: 'Erro ao carregar configuração',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addDirectory = async () => {
    try {
      const { exec } = await import('child_process');

      const script = `tell application "System Events" to return POSIX path of (choose folder with prompt "Selecione uma pasta raiz para projetos Node.js:")`;

      exec(`osascript -e '${script}'`, (error, stdout) => {
        if (error) {
          console.error('AppleScript error:', error);
          showToast({
            style: Toast.Style.Failure,
            title: 'Erro ao selecionar pasta',
            message: 'Verifique as permissões do Raycast ou tente novamente',
          });
          return;
        }

        const selectedPath = stdout.trim();
        console.log('Selected path:', selectedPath);
        
        if (selectedPath && !rootDirectories.includes(selectedPath)) {
          addRootDirectory(selectedPath).then(() => {
            setRootDirectories((prev) => [...prev, selectedPath]);
            showToast({
              style: Toast.Style.Success,
              title: 'Pasta adicionada',
              message: selectedPath,
            });
          });
        } else if (selectedPath && rootDirectories.includes(selectedPath)) {
          showToast({
            style: Toast.Style.Failure,
            title: 'Pasta já adicionada',
            message: 'Esta pasta já está na lista',
          });
        }
      });
    } catch (error) {
      console.error('Error in addDirectory:', error);
      showToast({
        style: Toast.Style.Failure,
        title: 'Erro ao adicionar pasta',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  };

  const removeDirectory = async (path: string) => {
    try {
      await removeRootDirectory(path);
      setRootDirectories((prev) => prev.filter((p) => p !== path));
      showToast({
        style: Toast.Style.Success,
        title: 'Pasta removida',
        message: path,
      });
    } catch (error) {
      showToast({
        style: Toast.Style.Failure,
        title: 'Erro ao remover pasta',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  };

  const openInFinder = async (path: string) => {
    const { exec } = await import('child_process');
    exec(`open "${path}"`);
  };

  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Configurar pastas raiz..."
    >
      <List.Section title="Pastas Raiz Configuradas">
        {rootDirectories.map((path, index) => (
          <List.Item
            key={index}
            title={path.split('/').pop() || path}
            subtitle={path}
            icon={Icon.Folder}
            actions={
              <ActionPanel>
                <Action
                  title="Remover Pasta"
                  icon={Icon.Trash}
                  style={Action.Style.Destructive}
                  onAction={() => removeDirectory(path)}
                />
                <Action
                  title="Abrir no Finder"
                  icon={Icon.Finder}
                  onAction={() => openInFinder(path)}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>

      <List.Section title="Ações">
        <List.Item
          title="Adicionar Nova Pasta"
          subtitle="Selecionar uma pasta raiz para projetos Node.js"
          icon={Icon.Plus}
          actions={
            <ActionPanel>
              <Action
                title="Selecionar Pasta"
                icon={Icon.Plus}
                onAction={addDirectory}
              />
              <Action
                title="Abrir Pasta Padrão"
                icon={Icon.Folder}
                onAction={async () => {
                  const { exec } = await import('child_process');
                  exec('open ~/Documents');
                }}
              />
            </ActionPanel>
          }
        />
      </List.Section>

      {rootDirectories.length === 0 && (
        <List.EmptyView
          icon={Icon.Folder}
          title="Nenhuma pasta configurada"
          description="Adicione pastas raiz que contenham projetos Node.js"
          actions={
            <ActionPanel>
              <Action
                title="Adicionar Primeira Pasta"
                icon={Icon.Plus}
                onAction={addDirectory}
              />
            </ActionPanel>
          }
        />
      )}
    </List>
  );
}
