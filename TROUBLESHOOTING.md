# Solução de Problemas - Node Play

## Problema: Botão "Adicionar Pasta" não funciona

Se ao clicar em "Adicionar Pasta" nada acontece, siga estes passos:

### 1. Verificar Permissões do Raycast

1. Abra **Preferências do Sistema** no macOS
2. Vá para **Segurança e Privacidade** > **Privacidade**
3. Na lista à esquerda, selecione **Acesso Total ao Disco**
4. Verifique se o **Raycast** está listado e com a permissão ativada
5. Se não estiver, clique no cadeado para desbloquear e adicione o Raycast

### 2. Verificar Permissões do Terminal

1. Nas mesmas **Preferências do Sistema** > **Segurança e Privacidade** > **Privacidade**
2. Selecione **Terminal** ou **Aplicativos de Terminal**
3. Verifique se o Raycast tem permissão para controlar o Terminal

### 3. Alternativa: Adicionar Pasta Manualmente

Se o seletor de pastas não funcionar, você pode:

1. Use a opção **"Abrir Pasta Padrão"** para abrir o Finder
2. Navegue até a pasta desejada
3. Copie o caminho da pasta (Cmd+C)
4. Adicione manualmente o caminho no código ou use uma extensão que permita entrada de texto

### 4. Testar o AppleScript

Para testar se o AppleScript está funcionando, execute no Terminal:

```bash
osascript -e 'tell application "System Events" to return POSIX path of (choose folder with prompt "Teste:")'
```

Se isso não funcionar, o problema é com as permissões do sistema.

### 5. Solução Alternativa

Se nenhuma das soluções acima funcionar, você pode:

1. Editar o arquivo `src/config.ts` diretamente
2. Adicionar os caminhos das pastas manualmente no código
3. Recompilar a extensão com `npm run build`

## Outros Problemas Comuns

### Extensão não aparece no Raycast
- Verifique se a extensão foi instalada corretamente
- Execute `npm run dev` para testar em modo de desenvolvimento
- Verifique se não há erros no console

### Scripts não são encontrados
- Verifique se as pastas configuradas contêm arquivos `package.json`
- Certifique-se de que os projetos têm scripts definidos no `package.json`
- Verifique as permissões de leitura das pastas
