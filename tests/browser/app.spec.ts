import { expect, test, type Page } from '@playwright/test';

async function pick(page: Page, label: string, value: string) {
  await page.getByRole('button', { name: label, exact: true }).click();
  await page.locator('dialog input').fill(value);
  await expect(page.locator('dialog')).toHaveCount(0);
}

async function onboard(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Choose cycle start day' }).click();
  await page.getByRole('button', { name: 'Day 25', exact: true }).click();
  await page.getByRole('button', { name: 'Let’s begin' }).click();
  await expect(page.getByRole('tab', { name: 'Home', exact: true })).toBeVisible();
}

test('onboarding, entry validation, income and expense reconcile in the live UI', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await onboard(page);
  await page.getByRole('button', { name: 'Add expense', exact: true }).click();
  await page.getByRole('button', { name: 'Save entry', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Enter an amount');
  await page.getByRole('textbox', { name: 'Amount · NGN' }).fill('1250.50');
  await page.getByRole('button', { name: 'Choose category', exact: true }).click();
  await page.getByRole('button', { name: 'Feeding', exact: true }).click();
  await page.getByRole('textbox', { name: 'Merchant or source' }).fill('Campus canteen');
  await page.getByRole('textbox', { name: 'Note (optional)' }).fill('Lunch');
  await page.getByRole('button', { name: 'Save entry', exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => window.pablooooTest.state().transactions.length))
    .toBe(1);
  await page.getByRole('button', { name: 'Add income', exact: true }).click();
  await page.getByRole('textbox', { name: 'Amount · NGN' }).fill('10000');
  await page.getByRole('button', { name: 'Choose category', exact: true }).click();
  await page.getByRole('button', { name: 'Salary', exact: true }).click();
  await page.getByRole('button', { name: 'Save entry', exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => window.pablooooTest.state().transactions.length))
    .toBe(2);
  expect(await page.evaluate(() => window.pablooooTest.state().settings.cycleStartDay)).toBe(25);
  expect(await page.evaluate(() => window.pablooooTest.state().settings.remindersEnabled)).toBe(
    true,
  );
  await expect(page.getByText('₦8,749.50', { exact: true })).toBeVisible();
  await page.screenshot({ path: '.expo/ui-preview/home-populated.png' });
  await page.getByRole('button', { name: 'Plan ahead', exact: true }).click();
  await expect(page.getByText('This cycle’s plan')).toBeVisible();
  await page.getByRole('tab', { name: 'Insights', exact: true }).click();
  await expect(page.getByText('12.5% of recorded income spent.')).toBeVisible();
  await expect(page.getByText(/100.0% of spending/)).toBeVisible();
  await page.screenshot({ path: '.expo/ui-preview/report.png' });
  expect(errors).toEqual([]);
});

test('setup allows notification opt-out without blocking the offline journal', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Set up your journal').waitFor();
  await page.screenshot({ path: '.expo/ui-preview/welcome.png' });
  await page.getByRole('switch', { name: 'Enable daily check-ins during setup' }).click();
  await page.getByRole('button', { name: 'Let’s begin' }).click();
  await expect(page.getByRole('tab', { name: 'Home', exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.pablooooTest.state().settings.remindersEnabled)).toBe(
    false,
  );
});

test('insights tolerate bad date input, show hourly chart and generate XLSX', async ({ page }) => {
  await onboard(page);
  await page.getByRole('tab', { name: 'Insights', exact: true }).click();
  await pick(page, 'Date within period', '9999-12-31');
  await expect(page.getByRole('alert')).toContainText('calendar');
  await pick(page, 'Date within period', '2026-10-26');
  await page.getByRole('button', { name: 'Day', exact: true }).click();
  await expect(page.getByText('Hour by hour · local time')).toBeVisible();
  await page.getByRole('button', { name: 'Export this report' }).click();
  await expect
    .poll(() => page.evaluate(() => window.pablooooTest.exportedBytes()))
    .toBeGreaterThan(1000);
  await page.screenshot({ path: '.expo/ui-preview/insights.png' });
});

test('calculator result flows into entry and theme settings persist in state', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  for (const name of ['1', '0', '0', '+', '5', '0'])
    await page.getByRole('button', { name, exact: true }).click();
  await page.getByRole('button', { name: 'Use as expense', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Amount · NGN' })).toHaveValue('150.00');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('tab', { name: 'More', exact: true }).click();
  await page.getByRole('button', { name: 'Settings & data' }).click();
  await page.getByRole('button', { name: 'Choose cycle start day' }).click();
  await page.getByRole('button', { name: 'Day 31', exact: true }).click();
  await page.getByRole('button', { name: 'Save cycle day' }).click();
  await expect
    .poll(() => page.evaluate(() => window.pablooooTest.state().settings.cycleStartDay))
    .toBe(31);
  await page.getByRole('tab', { name: 'Dark', exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => window.pablooooTest.state().settings.theme))
    .toBe('dark');
  await page.screenshot({ path: '.expo/ui-preview/settings-dark.png' });
});

test('custom subcategories, cycle budgets and savings goals save through their editors', async ({
  page,
}) => {
  await onboard(page);
  await page.getByRole('tab', { name: 'More', exact: true }).click();
  await page.getByRole('button', { name: 'Categories', exact: true }).click();
  await page.getByRole('button', { name: 'New', exact: true }).click();
  await page.getByRole('textbox', { name: 'Category name' }).fill('Campus meals');
  await page.getByRole('button', { name: 'Feeding', exact: true }).click();
  await page.getByRole('button', { name: 'Save category', exact: true }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          window.pablooooTest
            .state()
            .categories.find((category) => category.name === 'Campus meals')?.parentId,
      ),
    )
    .toBe('category-feeding');
  await page.getByRole('tab', { name: 'Plan', exact: true }).click();
  await page.getByRole('textbox', { name: 'Expected cycle income · NGN' }).fill('100000');
  await page.getByRole('button', { name: 'Update plan', exact: true }).click();
  await page.getByRole('button', { name: 'Add category budgets', exact: true }).click();
  await page.getByRole('button', { name: 'Choose category', exact: true }).click();
  await page.getByRole('textbox', { name: 'Find a category' }).fill('campus');
  await page.getByRole('button', { name: 'Feeding / Campus meals', exact: true }).click();
  await page.getByRole('textbox', { name: 'Spending limit · NGN' }).fill('20000');
  await page.getByRole('button', { name: 'Save budget', exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.pablooooTest.state().budgets.length)).toBe(1);
  await page.getByRole('button', { name: 'Add things worth saving for', exact: true }).click();
  await page.getByRole('textbox', { name: 'Goal name' }).fill('Rainy-day fund');
  await page.getByRole('textbox', { name: 'Target · NGN' }).fill('50000');
  await page.getByRole('textbox', { name: 'Already saved · NGN' }).fill('5000');
  await pick(page, 'Target date (optional)', '2028-02-29');
  await page.getByRole('button', { name: 'Clear date' }).click();
  await expect(page.getByText('Choose date')).toBeVisible();
  await page.getByRole('button', { name: 'Save goal', exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => window.pablooooTest.state().goals[0]?.savedKobo))
    .toBe(500000);
  await expect
    .poll(() => page.evaluate(() => window.pablooooTest.state().settings.plannedIncomeKobo))
    .toBe(10000000);
});

test('recurring schedules save and pause without inventing expenses', async ({ page }) => {
  await onboard(page);
  await page.getByRole('tab', { name: 'More', exact: true }).click();
  await page.getByRole('button', { name: 'Recurring entries', exact: true }).click();
  await page.getByRole('button', { name: 'New', exact: true }).click();
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Internet subscription');
  await page.getByRole('textbox', { name: 'Amount · NGN' }).fill('5000');
  await page.getByRole('button', { name: 'Choose category', exact: true }).click();
  await page.getByRole('button', { name: 'Utilities', exact: true }).click();
  await pick(page, 'Next due date', '2028-02-29');
  await page.getByRole('button', { name: 'Save recurring entry', exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => window.pablooooTest.state().recurringRules.length))
    .toBe(1);
  expect(
    await page.evaluate(() => window.pablooooTest.state().recurringRules[0]?.nextDueDate),
  ).toBe('2028-02-29');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => window.pablooooTest.state().recurringRules[0]?.active))
    .toBe(false);
  expect(await page.evaluate(() => window.pablooooTest.state().transactions.length)).toBe(0);
});

test('focused inputs stay visible when a keyboard shrinks sheets and screens', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Add expense', exact: true }).click();
  const note = page.getByRole('textbox', { name: 'Note (optional)' });
  await note.fill('Lunch');
  await page.setViewportSize({ width: 360, height: 380 });
  await expect(note).toBeInViewport({ ratio: 1 });
  await expect(note).toBeFocused();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.setViewportSize({ width: 360, height: 740 });
  await page.getByRole('tab', { name: 'Plan', exact: true }).click();
  const extra = page.getByRole('textbox', { name: /I earn a little extra/ });
  await extra.fill('500');
  await page.setViewportSize({ width: 360, height: 360 });
  await expect(extra).toBeInViewport({ ratio: 1 });
  await expect(extra).toBeFocused();
});

test('entry calendar and clock keep the chosen local day and minute', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await onboard(page);
  await page.getByRole('button', { name: 'Add expense', exact: true }).click();
  await page.getByRole('textbox', { name: 'Amount · NGN' }).fill('450');
  await page.getByRole('button', { name: 'Choose category', exact: true }).click();
  await page.getByRole('button', { name: 'Feeding', exact: true }).click();
  await pick(page, 'Date', '2024-02-29');
  await pick(page, 'Time', '00:15');
  await page.getByRole('button', { name: 'Save entry', exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => window.pablooooTest.state().transactions[0]?.occurredAt))
    .toBe(await page.evaluate(() => new Date('2024-02-29T00:15:00').toISOString()));
});

test('manage income groups, find children and restore archived categories in order', async ({
  page,
}) => {
  await onboard(page);
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await page.getByRole('tab', { name: 'More', exact: true }).click();
  await button('Categories').click();
  await page.getByRole('tab', { name: 'Income', exact: true }).click();
  await button('New').click();
  await page.getByRole('textbox', { name: 'Category name' }).fill('Freelance');
  await button('Icon school').click();
  await button('Save category').click();
  await button('Add subcategory to Freelance').click();
  await page.getByRole('textbox', { name: 'Category name' }).fill('Tutoring');
  await button('Save category').click();
  const search = page.getByRole('textbox', { name: 'Search categories' });
  await search.fill('tutor');
  await expect(button('Edit Salary')).toHaveCount(0);
  await expect(button('Edit Freelance')).toBeVisible();
  await search.fill('');
  await page.screenshot({ path: '.expo/ui-preview/categories.png' });
  await button('Archive Freelance').click();
  await expect(page.getByText('Also archives Tutoring.')).toBeVisible();
  await button('Confirm archive').click();
  await expect(button('Restore Freelance / Tutoring')).toBeDisabled();
  await button('Restore Freelance').click();
  await button('Restore Freelance / Tutoring').click();
  await expect(button('Edit Tutoring')).toBeVisible();
  expect(
    await page.evaluate(() =>
      window.pablooooTest.state().categories.find((c) => c.name === 'Tutoring'),
    ),
  ).toMatchObject({ kind: 'income', icon: 'school', archived: false });
});

test('create a category while entering a payment without losing the draft', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await onboard(page);
  await button('Add expense').click();
  await page.getByRole('textbox', { name: 'Amount · NGN' }).fill('8500');
  await page.getByRole('textbox', { name: 'Merchant or source' }).fill('Tech hub');
  await button('Choose category').click();
  await button('Create category').click();
  await page.getByRole('textbox', { name: 'Category name' }).fill('Workspace');
  await button('Save category').click();
  await expect(page.getByText('Workspace', { exact: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Amount · NGN' })).toHaveValue('8500');
  await page.screenshot({ path: '.expo/ui-preview/entry.png' });
  await button('Save entry').click();
  await expect
    .poll(() => page.evaluate(() => window.pablooooTest.state().transactions.length))
    .toBe(1);
  const state = await page.evaluate(() => window.pablooooTest.state());
  expect(state.transactions[0]).toMatchObject({
    merchant: 'Tech hub',
    categoryId: state.categories.find((c) => c.name === 'Workspace')?.id,
    amountKobo: 850000,
  });
});

test('browse periods, reject reversed ranges and recover on the inclusive end date', async ({
  page,
}) => {
  await onboard(page);
  await page.getByRole('tab', { name: 'Insights', exact: true }).click();
  await pick(page, 'Date within period', '2024-01-31');
  await page.getByRole('button', { name: 'Next period' }).click();
  await expect(page.getByText('February 2024')).toBeVisible();
  await page.getByRole('button', { name: 'Custom', exact: true }).click();
  await pick(page, 'From (inclusive)', '2024-02-29');
  await pick(page, 'To (inclusive)', '2024-02-28');
  await expect(page.getByRole('alert')).toContainText('on or after');
  await expect(page.getByRole('button', { name: 'Export this report' })).toBeDisabled();
  await pick(page, 'To (inclusive)', '2024-02-29');
  await expect(page.getByRole('button', { name: 'Export this report' })).toBeEnabled();
});
