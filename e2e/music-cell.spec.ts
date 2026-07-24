import { test, expect } from '@playwright/test'

test.describe('MusicCell', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('renders as a toggle button', async ({ page }) => {
    const cell = page.getByRole('button')
    await expect(cell).toBeVisible()
  })

  test('starts in the off state (isOn=false)', async ({ page }) => {
    const cell = page.getByRole('button')
    await expect(cell).toHaveAttribute('aria-pressed', 'false')
  })

  test('toggles state on click', async ({ page }) => {
    const cell = page.getByRole('button')

    await cell.click()
    await expect(cell).toHaveAttribute('aria-pressed', 'true')

    await cell.click()
    await expect(cell).toHaveAttribute('aria-pressed', 'false')
  })
})
