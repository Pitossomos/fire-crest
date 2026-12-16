/**
 * Arquivos do jogador (exportar e importar saves). Só o navegador: sem DOM,
 * as funções não fazem nada.
 */

/** Baixa um texto como arquivo (Blob + link temporário). */
export function downloadText(fileName: string, text: string): void {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Abre o seletor de arquivo e lê o escolhido como texto. Chama `onText` com o
 * conteúdo; se o jogador cancelar, nada acontece.
 */
export function pickTextFile(onText: (text: string) => void, accept = '.json,application/json'): void {
  if (typeof document === 'undefined') return;
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = accept;
  input.style.display = 'none';
  document.body.appendChild(input);
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    input.remove();
    if (!file) return;
    file.text().then(onText, () => onText(''));
  }, { once: true });
  // Cancelado: o `change` não vem, então tira o campo da página aqui.
  input.addEventListener('cancel', () => input.remove(), { once: true });
  input.click();
}
