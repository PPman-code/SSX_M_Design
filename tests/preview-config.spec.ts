import { test, expect } from '@playwright/test';

test('configuration follows preview navigation and edits the current report without breaking back', async ({ page }) => {
  await page.goto('/#/?page=home&theme=light');
  const frame = page.frameLocator('iframe');
  const config = page.getByRole('region', { name: '页面配置', exact: true });
  await expect(config.getByLabel('页面版本').locator('option')).toHaveText(['首页 v1']);
  await frame.getByRole('button', { name: '出勤率', exact: true }).click();
  await expect(config).toContainText('出勤率');
  await expect(config.getByLabel('当前身份')).toHaveCount(0);
  await expect(config).not.toContainText('统计身份');
  await config.getByLabel('页面版本').selectOption('/pages/attendance/v1');
  await expect(frame.locator('.att-overview')).toBeVisible();
  await expect(config.getByLabel('页面版本')).toHaveValue('/pages/attendance/v1');
  await expect(config.getByLabel('页面版本').locator('option')).toHaveText(['出勤率报表 1.0', '出勤率报表 1.1']);
  await expect(page.getByRole('link', { name: '独立打开' })).toHaveAttribute('href', /attendance\/v1\?.*role=teacher/);
  await expect(page.getByRole('link', { name: '独立打开' })).not.toHaveAttribute('href', /chrome=/);
  await expect.poll(() => frame.locator('html').evaluate(() => location.hash)).toContain('role=teacher');
  await config.getByLabel('页面版本').selectOption('/pages/attendance/v2');
  await expect(frame.locator('.att-v2-overview')).toBeVisible();
  await frame.locator('.att-v2-summary').first().getByRole('button').first().click();
  await frame.getByRole('button', { name: '查看课次明细', exact: true }).click();
  await expect(config).toContainText('上课明细');
  await config.getByLabel('页面版本').selectOption('/pages/attendance/v1');
  await expect(config).toContainText('上课明细');
  await expect.poll(() => frame.locator('html').evaluate(() => location.hash)).toContain('view=detail');
  await config.getByLabel('页面版本').selectOption('/pages/attendance/v2');
  await frame.getByRole('button', { name: '微信后退', exact: true }).click();
  await expect(config).toContainText('出勤率');
  await frame.getByRole('button', { name: '微信后退', exact: true }).click();
  await expect(frame.getByRole('region', { name: '报表中心', exact: true })).toBeVisible();
  await expect(config.getByLabel('页面版本').locator('option')).toHaveText(['首页 v1']);
  await expect(config.getByLabel('当前身份')).toHaveCount(0);
});

test('configuration follows my page and applies its display state to the preview', async ({ page }) => {
  await page.goto('/#/?page=home&theme=light');
  const frame = page.frameLocator('iframe');
  const config = page.getByRole('region', { name: '页面配置', exact: true });
  await frame.getByRole('button', { name: '我的', exact: true }).click();
  await expect(config.getByLabel('页面版本').locator('option')).toHaveText(['我的 v1']);
  await config.getByLabel('收费管家状态').selectOption('enabled');
  await expect.poll(() => frame.locator('html').evaluate(() => location.hash)).toContain('payment=enabled');
  await expect(config.getByLabel('收费管家状态')).toHaveValue('enabled');
  await frame.getByRole('button', { name: '首页', exact: true }).click();
  await expect(config.getByLabel('页面版本').locator('option')).toHaveText(['首页 v1']);
  await expect(config.getByLabel('收费管家状态')).toHaveCount(0);
});

test('teacher App lists complete home version names and loads the shared empty illustration', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-24T12:00:00Z'));
  await page.goto('/#/?page=teacher-app&theme=light');
  const frame = page.frameLocator('iframe');
  await frame.getByRole('button', { name: '账号登录', exact: true }).click();
  await frame.getByLabel('工作账号', { exact: true }).fill('teacher@example.com');
  await frame.getByLabel('密码', { exact: true }).fill('888888');
  await frame.getByRole('button', { name: '登录', exact: true }).click();

  const version = page.getByRole('combobox', { name: '页面版本', exact: true });
  await expect(version.locator('option')).toHaveText(['首页 v1', '首页 v2']);
  await expect(version).toHaveValue('v2');
  await version.selectOption('v1');
  await expect(frame.getByRole('region', { name: '今日上课', exact: true })).toBeVisible();
  await version.selectOption('v2');
  const todayBadge = frame.getByRole('tab', { name: '今日课程 (5)', exact: true }).locator('.workbench-v2-tile-badge');
  await expect(todayBadge).toHaveCount(0);
  const rollCallTab = frame.getByRole('tab', { name: '待点名 (4)', exact: true });
  const rollCallBadge = rollCallTab.locator('.workbench-v2-tile-badge');
  await expect(rollCallBadge).toHaveText('4');
  await rollCallTab.click();
  await expect(rollCallBadge).toHaveCount(0);
  await expect(todayBadge).toHaveText('5');
  const overdue = frame.getByRole('tabpanel', { name: '待点名 (4)', exact: true });
  const dates = overdue.getByRole('heading', { level: 3 });
  await expect(dates).toHaveText(['11月24日星期二', '11月23日星期一', '11月21日星期六']);
  await expect(dates.first()).toHaveCSS('font-size', '12px');
  await expect(dates.first()).toHaveCSS('text-align', 'center');
  await expect(overdue.locator('.app-course-dot, .workbench-course-connector')).toHaveCount(0);
  await expect(overdue.getByRole('listitem')).toHaveCount(4);
  await expect(overdue.locator('.workbench-status-tag')).toHaveCount(0);
  await expect(overdue.locator('.workbench-attendance-count')).toHaveText(['出勤：0/10', '出勤：0/12', '出勤：0/8', '出勤：0/14']);

  for (const label of ['待点评', '待跟进', '待审批']) {
    const emptyTab = frame.getByRole('tab', { name: `${label} (0)`, exact: true });
    await expect(emptyTab).toBeVisible();
    await expect(emptyTab.locator('.workbench-v2-tile-badge')).toHaveCount(0);
  }

  const reviewTab = frame.getByRole('tab', { name: '待点评 (0)', exact: true });
  await reviewTab.click();
  await expect(reviewTab.locator('.workbench-v2-tile-badge')).toHaveCount(0);
  await expect(rollCallBadge).toHaveText('4');
  const empty = frame.getByRole('tabpanel', { name: /待点评/ });
  await expect(empty.getByText('暂无待点评课次', { exact: true })).toBeVisible();
  const illustration = empty.locator('img.empty-state-illustration');
  await expect(illustration).toHaveAttribute('src', /illustrations\/empty\/guanzai-sparkle\.png$/);
  await expect.poll(() => illustration.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBe(802);
});
