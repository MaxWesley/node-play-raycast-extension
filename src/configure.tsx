import {
  Action,
  ActionPanel,
  List,
  showToast,
  Toast,
  Icon,
  Form,
  useNavigation,
} from '@raycast/api';
import { useEffect, useState } from 'react';
import { getConfig, addRootDirectory, removeRootDirectory } from './config';

function AddDirectoryForm() {
  const { pop } = useNavigation();
  const [path, setPath] = useState('');

  const handleSubmit = async () => {
    if (!path.trim()) {
      showToast({
        style: Toast.Style.Failure,
        title: 'Caminho inválido',
        message: 'Por favor, insira um caminho válido',
      });
      return;
    }

    try {
      await addRootDirectory(path.trim());
      showToast({
        style: Toast.Style.Success,
        title: 'Pasta adicionada',
        message: path.trim(),
      });
      pop();
    } catch (error) {
      showToast({
        style: Toast.Style.Failure,
        title: 'Erro ao adicionar pasta',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  };

  return (
    <Form
      actions={
        <ActionPanel>
          <Action title="Adicionar Pasta" onAction={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="path"
        title="Caminho da Pasta"
        placeholder="/Users/seu-usuario/Documents/projetos"
        value={path}
        onChange={setPath}
        info="Digite o caminho completo da pasta que contém seus projetos Node.js"
      />
    </Form>
  );
}

export default function ConfigureCommand() {
  const { push } = useNavigation();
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

  const addDirectory = () => {
    push(<AddDirectoryForm />);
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
          subtitle="Inserir caminho da pasta manualmente"
          icon={Icon.Plus}
          actions={
            <ActionPanel>
              <Action
                title="Adicionar Pasta"
                icon={Icon.Plus}
                onAction={addDirectory}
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
