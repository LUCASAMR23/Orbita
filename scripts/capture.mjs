import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined, args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:4179');
  await page.locator('canvas').waitFor();
  await page.getByText('Preparando seu universo…').waitFor({ state: 'hidden' });
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: 'Pausar rotação' }).click();
  await mkdir('docs/images', { recursive: true });
  await page.screenshot({ path: 'docs/images/desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'docs/images/mobile.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole('button', { name: /MUNDO DE ANÉIS/ }).click();
  await page.getByRole('button', { name: 'Estúdio', exact: true }).click();
  await page.screenshot({ path: 'docs/images/studio.png', fullPage: true });
  console.log('Capturas desktop, mobile e estúdio geradas.');
} finally { await browser.close(); }
