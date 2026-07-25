import { test, expect, type Locator, type Page } from '@playwright/test';

const STEP_COUNT = 16;
const TRACK_NAMES = ['Kick', 'Snare', 'Hi-Hat'];
const DEFAULT_BPM = '120';

function playButton(page: Page) {
  return page.getByRole('button', { name: '播放' });
}

function stopButton(page: Page) {
  return page.getByRole('button', { name: '停止' });
}

function bpmInput(page: Page) {
  return page.getByRole('spinbutton', { name: 'BPM' });
}

// 一條音軌的容器(StepTrack 以 role="group" + 音軌名稱標示)
function track(page: Page, name: string) {
  return page.getByRole('group', { name });
}

// 音軌上的第 n 格(MusicCell 是 button,aria-pressed 表示開關)
function step(page: Page, trackName: string, index: number) {
  return track(page, trackName).getByRole('button').nth(index);
}

// 播放頭:StepTrack 對目前播放的那一步加上 aria-current="step"
function playhead(page: Page) {
  return page.locator('li[aria-current="step"]');
}

// 播放頭目前落在第幾步(沒有播放頭時回傳 -1),用兄弟節點順序反推索引
async function playheadIndex(page: Page) {
  return page.evaluate(() => {
    const current = document.querySelector('li[aria-current="step"]');
    if (!current?.parentElement) return -1;
    return [...current.parentElement.children].indexOf(current);
  });
}

// BPM 欄位以 change 事件送出,填完值後要 blur 才會觸發
async function setBpm(input: Locator, value: string) {
  await input.fill(value);
  await input.blur();
}

test.describe('SequencerView', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/sequencer');
  });

  test('顯示標題與三軌 × 16 步的格狀編輯區', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Step Sequencer' })).toBeVisible();

    for (const name of TRACK_NAMES) {
      const cells = track(page, name).getByRole('button');
      await expect(cells).toHaveCount(STEP_COUNT);
    }
  });

  test('初始狀態:全部格子關閉、可播放、不可停止、BPM 為 120', async ({ page }) => {
    await expect(playButton(page)).toBeEnabled();
    await expect(stopButton(page)).toBeDisabled();
    await expect(bpmInput(page)).toHaveValue(DEFAULT_BPM);
    await expect(playhead(page)).toHaveCount(0);

    for (const name of TRACK_NAMES) {
      const cells = track(page, name).getByRole('button');
      for (let index = 0; index < STEP_COUNT; index += 1) {
        await expect(cells.nth(index)).toHaveAttribute('aria-pressed', 'false');
      }
    }
  });

  test('點擊格子可切換開啟與關閉', async ({ page }) => {
    const cell = step(page, 'Kick', 0);

    await cell.click();
    await expect(cell).toHaveAttribute('aria-pressed', 'true');

    await cell.click();
    await expect(cell).toHaveAttribute('aria-pressed', 'false');
  });

  test('各音軌與各步的狀態互相獨立', async ({ page }) => {
    await step(page, 'Kick', 0).click();
    await step(page, 'Snare', 4).click();

    await expect(step(page, 'Kick', 0)).toHaveAttribute('aria-pressed', 'true');
    await expect(step(page, 'Kick', 4)).toHaveAttribute('aria-pressed', 'false');
    await expect(step(page, 'Snare', 0)).toHaveAttribute('aria-pressed', 'false');
    await expect(step(page, 'Snare', 4)).toHaveAttribute('aria-pressed', 'true');
    await expect(step(page, 'Hi-Hat', 0)).toHaveAttribute('aria-pressed', 'false');
  });

  test('可調整 BPM', async ({ page }) => {
    const input = bpmInput(page);

    await setBpm(input, '150');
    await expect(input).toHaveValue('150');
  });

  test('BPM 超出 40–240 時會被夾限並回填', async ({ page }) => {
    const input = bpmInput(page);

    await setBpm(input, '500');
    await expect(input).toHaveValue('240');

    await setBpm(input, '10');
    await expect(input).toHaveValue('40');
  });

  test('BPM 小數會四捨五入回填', async ({ page }) => {
    const input = bpmInput(page);

    await setBpm(input, '120.6');
    await expect(input).toHaveValue('121');
  });

  test('重新整理後回到預設狀態', async ({ page }) => {
    await step(page, 'Kick', 0).click();
    await setBpm(bpmInput(page), '90');

    await page.reload();

    await expect(step(page, 'Kick', 0)).toHaveAttribute('aria-pressed', 'false');
    await expect(bpmInput(page)).toHaveValue(DEFAULT_BPM);
  });

  // 播放依賴 Web Audio API,而 Playwright 的 WebKit 建置沒有提供
  // (AudioContext / webkitAudioContext 皆為 undefined),故這組只跑 chromium 與 firefox。
  test.describe('播放控制', () => {
    // eslint-disable-next-line playwright/no-skipped-test -- 條件式跳過:環境限制而非停用測試
    test.skip(
      ({ browserName }) => browserName === 'webkit',
      'Playwright WebKit 未實作 Web Audio API',
    );

    test('按下播放後兩顆按鈕互換啟用狀態並出現播放頭', async ({ page }) => {
      await playButton(page).click();

      await expect(playButton(page)).toBeDisabled();
      await expect(stopButton(page)).toBeEnabled();
      // 播放頭同時標示三條音軌上的同一步
      await expect(playhead(page)).toHaveCount(TRACK_NAMES.length);
    });

    test('播放時播放頭會沿著步進前進', async ({ page }) => {
      await playButton(page).click();

      const seen = new Set<number>();
      await expect
        .poll(
          async () => {
            const index = await playheadIndex(page);
            if (index >= 0) seen.add(index);
            return seen.size;
          },
          { timeout: 10_000, message: '播放頭應該停留在超過一個步進位置' },
        )
        .toBeGreaterThan(1);
    });

    test('按下停止後播放頭消失且按鈕狀態還原', async ({ page }) => {
      await playButton(page).click();
      await expect(playhead(page)).toHaveCount(TRACK_NAMES.length);

      await stopButton(page).click();

      await expect(playhead(page)).toHaveCount(0);
      await expect(playButton(page)).toBeEnabled();
      await expect(stopButton(page)).toBeDisabled();
    });
  });
});
