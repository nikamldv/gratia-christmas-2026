import { expect, test } from '@playwright/test';

const viewports = [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

for (const viewport of viewports) {
  test.describe(`${viewport.width}px viewport`, () => {
  test.use({ hasTouch: viewport.width === 375 });
  test(`opening, controls and responsive layout at ${viewport.width} × ${viewport.height}`, async ({ page }) => {
    const errors: string[] = [];
    const failures: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => {
      if (response.status() >= 400) failures.push(response.url());
    });
    await page.setViewportSize(viewport);
    await page.goto('./', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Frohe Weihnachten' })).toBeVisible();
    const logo = page.getByRole('img', { name: 'Logo der Pflegedienst GRATIA GmbH' });
    await expect(logo).toBeVisible();
    expect(await logo.evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([1536, 1024]);
    const experience = page.locator('.experience');
    const noOverflow = () => expect(page.locator('html').evaluate((html) => html.scrollWidth <= html.clientWidth)).resolves.toBeTruthy();
    await noOverflow();
    const audio = page.locator('.sound-toggle');
    await expect(audio).toHaveAttribute('aria-pressed', 'false');
    await audio.click();
    await expect(audio).toHaveAttribute('aria-pressed', 'true');
    const volume = page.getByRole('slider', { name: 'Lautstärke' });
    await volume.focus();
    await volume.press('End');
    await expect(volume).toHaveValue('1');
    await volume.press('Escape');
    await expect(audio).toBeFocused();
    await expect(volume).toBeHidden();
    await audio.click();
    await expect(audio).toHaveAttribute('aria-pressed', 'false');
    if (viewport.width === 375) await page.getByRole('button', { name: 'Umschlag öffnen' }).tap();
    else {
      const open = page.getByRole('button', { name: 'Weihnachtsgrüße öffnen' });
      await open.focus();
      await open.press('Enter');
    }
    await expect(experience).toHaveAttribute('data-phase', 'opening');
    const skip = page.getByRole('button', { name: 'Animation überspringen' });
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.getByRole('heading', { name: 'Ein wundervolles neues Jahr 2027!' })).toBeFocused();
    await expect(page.getByRole('link', { name: 'pflegedienstgratia.com' })).toHaveAttribute('href', 'https://pflegedienstgratia.com');
    await noOverflow();
    await page.getByRole('button', { name: 'Weihnachtsgruß lesen' }).click();
    await expect(page.getByRole('heading', { name: 'Frohe Weihnachten' })).toBeVisible();
    await expect(page.getByText('Ihr Team der Pflegedienst GRATIA GmbH')).toBeVisible();
    await noOverflow();
    await page.getByRole('button', { name: 'Zum neuen Jahr' }).click();
    await page.getByRole('button', { name: 'Weihnachtsgrüße erneut erleben' }).click();
    await expect(page.getByRole('button', { name: 'Weihnachtsgrüße öffnen' })).toBeFocused();
    await expect(experience).toHaveAttribute('data-phase', 'intro');
    expect(errors).toEqual([]);
    expect(failures).toEqual([]);
  });
  });
}

test('real-time seal, flap, card, tree and complete finale', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Weihnachtsgrüße öffnen' }).click();
  await expect(page.getByRole('button', { name: 'Ton an' })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => page.locator('.seal').evaluate((element) => +getComputedStyle(element).opacity)).toBeLessThan(.5);
  await expect.poll(() => page.locator('.envelope-flap').evaluate((element) => getComputedStyle(element).transform), { timeout: 7000 }).toContain('matrix3d');
  await expect.poll(() => page.locator('.letter').evaluate((element: HTMLElement) => element.style.transform), { timeout: 10_000 }).toContain('%');
  await expect(page.locator('.experience')).toHaveAttribute('data-phase', 'greeting', { timeout: 22_000 });
  await expect(page.getByText('Wir bedanken uns herzlich', { exact: false })).toBeVisible();
  if (browserName === 'chromium') await expect(page.locator('#world canvas')).toBeVisible();
  await expect(page.locator('.experience')).toHaveAttribute('data-phase', 'finale', { timeout: 27_000 });
  await expect(page.locator('.final-brand img')).toBeVisible();
  await page.waitForTimeout(9300);
  await expect(page.getByRole('heading', { name: 'Ein wundervolles neues Jahr 2027!' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Weihnachtsgrüße erneut erleben' })).toBeVisible();
});

test('reduced motion presents the complete greeting with manual navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Weihnachtsgrüße öffnen' }).click();
  await expect(page.getByRole('heading', { name: 'Frohe Weihnachten' })).toBeFocused();
  await expect(page.getByText('Gesundheit, Glück und Erfolg im neuen Jahr.', { exact: false })).toBeVisible();
  await expect(page.locator('#world canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Zum neuen Jahr' }).click();
  await expect(page.getByRole('heading', { name: 'Ein wundervolles neues Jahr 2027!' })).toBeFocused();
});

test('WebGL unavailable leaves the greeting and year visible', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type: string, ...args: unknown[]) {
      if (type.startsWith('webgl')) return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Animation überspringen' }).click();
  await expect(page.locator('.finale-year')).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Weihnachtsgruß lesen' }).click();
  await expect(page.locator('.experience')).toHaveClass(/no-webgl/);
  await expect(page.locator('.greeting-backdrop')).toHaveCSS('background-image', /christmas-tree\.jpg/);
  await expect(page.getByRole('heading', { name: 'Frohe Weihnachten' })).toBeVisible();
});

test('a locally supplied recording starts only after opening and pauses when muted', async ({ page }) => {
  const sampleRate = 8000;
  const dataLength = sampleRate * 2;
  const wave = Buffer.alloc(44 + dataLength, 128);
  wave.write('RIFF', 0);
  wave.writeUInt32LE(36 + dataLength, 4);
  wave.write('WAVEfmt ', 8);
  wave.writeUInt32LE(16, 16);
  wave.writeUInt16LE(1, 20);
  wave.writeUInt16LE(1, 22);
  wave.writeUInt32LE(sampleRate, 24);
  wave.writeUInt32LE(sampleRate, 28);
  wave.writeUInt16LE(1, 32);
  wave.writeUInt16LE(8, 34);
  wave.write('data', 36);
  wave.writeUInt32LE(dataLength, 40);
  await page.route('**/assets/local.json', async (route) => {
    await route.fulfill({ json: { logo: null, music: 'audio/test-recording.wav' } });
  });
  await page.route('**/assets/audio/test-recording.wav', async (route) => {
    await route.fulfill({ body: wave, contentType: 'audio/wav' });
  });
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function() {
      Reflect.set(window, 'testRecording', this);
      return play.call(this);
    };
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const manifest = page.waitForResponse('**/assets/local.json');
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await manifest;
  const state = () => page.evaluate(() => (Reflect.get(window, 'testRecording') as HTMLMediaElement | undefined)?.paused ?? null);
  expect(await state()).toBeNull();
  await page.getByRole('button', { name: 'Weihnachtsgrüße öffnen' }).click();
  await expect.poll(state).toBe(false);
  await page.getByRole('button', { name: 'Lautstärke einstellen' }).click();
  await expect(page.getByRole('slider', { name: 'Lautstärke' })).toBeFocused();
  await page.getByRole('button', { name: 'Ton an' }).click();
  await expect.poll(state).toBe(true);
});
