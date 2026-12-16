import { test, expect } from '@playwright/test';

test('renderiza 3D sem erros, muda mundos e exporta uma captura', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error' && /shader|webgl|three/i.test(msg.text())) errors.push(msg.text()); });
  await page.goto('/');
  await expect(page.getByText('Preparando seu universo…')).toHaveCount(0);
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.locator('.webgl-fallback')).toHaveCount(0);
  await page.getByRole('button', { name: /MUNDO DE ANÉIS/ }).click();
  await expect(page.locator('.world-heading h2')).toContainText('Áurea');
  await page.getByRole('button', { name: 'Pausar rotação' }).click();
  await expect(page.getByText('ROTAÇÃO PAUSADA')).toBeVisible();
  await page.getByRole('button', { name: 'Aproximar', exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Capturar imagem' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.png$/);
  await page.getByRole('button', { name: 'Modo imersivo', exact: true }).click();
  await expect(page.locator('.topbar')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('.topbar')).toBeVisible();
  expect(errors).toEqual([]);
});

test('personaliza, salva, reabre e exclui um mundo entre sessões', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Estúdio', exact: true }).click();
  await page.getByRole('slider', { name: 'Oceanos', exact: true }).fill('77');
  await page.getByRole('switch', { name: 'Anéis orbitais' }).click();
  await page.getByRole('button', { name: 'Salvar na coleção' }).click();
  await page.getByRole('textbox', { name: 'Nome do mundo' }).fill('Aurora pessoal');
  await page.getByRole('button', { name: 'Salvar mundo', exact: true }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: /Coleção/ }).click();
  await page.getByRole('button', { name: /Aurora pessoal MUNDO OCEÂNICO/ }).click();
  await expect(page.getByRole('slider', { name: 'Oceanos', exact: true })).toHaveValue('77');
  await expect(page.getByRole('switch', { name: 'Anéis orbitais' })).toBeChecked();
  await page.getByRole('button', { name: /Coleção/ }).click();
  await page.getByRole('button', { name: 'Excluir Aurora pessoal' }).click();
  await expect(page.getByText('Um espaço para suas ideias.')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: /Coleção/ }).click();
  await expect(page.getByText('Um espaço para suas ideias.')).toBeVisible();
});

test('mobile, movimento reduzido e armazenamento inválido', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('orbita-worlds-v1', '[{"name":"invalido"}]'));
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Retomar rotação' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Estúdio', exact: true }).click();
  await page.getByRole('slider', { name: 'Nuvens', exact: true }).fill('80');
  await page.getByRole('button', { name: 'Salvar na coleção' }).click();
  await expect(page.getByRole('textbox', { name: 'Nome do mundo' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('WebGL indisponível oferece alternativa e mantém a criação disponível', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      if (type.startsWith('webgl')) return null;
      return original.apply(this, [type, ...args] as Parameters<typeof original>);
    } as typeof original;
  });
  await page.goto('/');
  await expect(page.getByText(/Visualização simplificada/)).toBeVisible();
  await page.getByRole('button', { name: 'Estúdio', exact: true }).click();
  await expect(page.getByRole('slider', { name: 'Oceanos', exact: true })).toBeVisible();
});
