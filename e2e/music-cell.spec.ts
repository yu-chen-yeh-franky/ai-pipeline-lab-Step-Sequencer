import { test, expect } from '@playwright/test'

test.describe('MusicCell', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('renders as a button with the label as accessible name', async ({ page }) => {
    const cell = page.getByRole('button', { name: 'franky' })
    await expect(cell).toBeVisible()
  })

  test('starts in the off state (isOn=false) with the active style', async ({ page }) => {
    const cell = page.getByRole('button', { name: 'franky' })
    await expect(cell).toHaveAttribute('aria-pressed', 'false')
    await expect(cell).toHaveClass(/bg-gray-100/)
  })

  test('toggles state on click', async ({ page }) => {
    const cell = page.getByRole('button', { name: 'franky' })

    await cell.click()
    await expect(cell).toHaveAttribute('aria-pressed', 'true')
    await expect(cell).toHaveClass(/bg-emerald-400/)

    await cell.click()
    await expect(cell).toHaveAttribute('aria-pressed', 'false')
    await expect(cell).toHaveClass(/bg-gray-100/)
  })
})
