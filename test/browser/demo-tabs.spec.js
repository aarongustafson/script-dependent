import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { serveDemo } from './demo-fixture.js';

test('presentation changes preserve pending readiness, live nodes, and entered text', async ({
	page,
}) => {
	await serveDemo(page, { tabs: true });
	await page.addInitScript(() => {
		globalThis.counterAttempts = [];
		globalThis.countersMayInitialize = new Promise((resolve) => {
			globalThis.releaseCounters = resolve;
		});
	});
	const initializer = await readFile(
		new URL('../../demo/word-count.js', import.meta.url),
		'utf8',
	);
	await page.route('**/demo/word-count.js', (route) =>
		route.fulfill({
			contentType: 'text/javascript',
			body: `${initializer.replace('export async function initialize', 'async function initializeCounter')}
				export async function initialize(element, options) {
					globalThis.counterAttempts.push({element, signal: options.signal});
					await globalThis.countersMayInitialize;
					return initializeCounter(element, options);
				}`,
		}),
	);
	await page.goto('http://code-demo.test/demo/index.html');
	const toggle = page.locator('#demo-tabs-controls button');
	await expect(toggle).toBeVisible();
	const example = page.locator('.code-demo-pair').first();
	await example
		.getByRole('tab', { name: 'Live example', exact: true })
		.click();
	await expect
		.poll(() => page.evaluate(() => globalThis.counterAttempts.length))
		.toBe(2);
	await page
		.locator('#existing-text')
		.fill('My draft survives presentation changes');
	await page.evaluate(() => {
		globalThis.savedGate = document.querySelector('#existing');
		globalThis.savedField = document.querySelector('#existing-text');
		globalThis.savedButton = document.querySelector('#existing button');
	});
	for (const enabled of [false, true, false, true]) {
		await toggle.click();
		await expect(toggle).toHaveAttribute('aria-pressed', String(enabled));
		await expect(page.locator('#existing-text')).toBeVisible();
		await expect(page.locator('#existing')).toHaveAttribute(
			'data-script-dependent-state',
			'loading',
		);
	}
	expect(
		await page.evaluate(() => ({
			attempts: globalThis.counterAttempts.length,
			aborted: globalThis.counterAttempts.some(
				({ signal }) => signal.aborted,
			),
			sameGate:
				globalThis.savedGate === document.querySelector('#existing'),
			sameField:
				globalThis.savedField ===
				document.querySelector('#existing-text'),
			sameButton:
				globalThis.savedButton ===
				document.querySelector('#existing button'),
		})),
	).toEqual({
		attempts: 2,
		aborted: false,
		sameGate: true,
		sameField: true,
		sameButton: true,
	});
	await page.evaluate(() => globalThis.releaseCounters());
	await expect(page.locator('#existing')).toHaveAttribute(
		'data-script-dependent-state',
		'ready',
	);
	await expect(page.locator('#existing-text')).toHaveValue(
		'My draft survives presentation changes',
	);
	await page.locator('#existing button').click();
	await expect(page.locator('#existing output')).toHaveText('5');
});
