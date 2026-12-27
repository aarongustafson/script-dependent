import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { serveDemo } from './demo-fixture.js';

test('catalog presentation preserves native hidden gates without the demo shell', async ({
	page,
}) => {
	await serveDemo(page);
	const catalog = JSON.parse(
		await readFile(
			new URL('../../examples/catalog.json', import.meta.url),
			'utf8',
		),
	);
	const example = catalog.examples.find(
		(example) => example.id === 'existing-markup',
	);
	await page.route('**/demo/catalog.html', (route) =>
		route.fulfill({
			contentType: 'text/html',
			body: `<!doctype html><html lang="en"><title>Catalog native fallback</title><style>${catalog.styles}</style><body>${example.html}</body></html>`,
		}),
	);
	await page.goto('http://code-demo.test/demo/catalog.html');
	await expect(page.locator('textarea')).toBeVisible();
	await expect(page.locator('script-dependent')).toBeHidden();
	await expect(
		page.getByRole('button', { name: 'Count words', includeHidden: true }),
	).toBeHidden();
	await page
		.locator('script-dependent')
		.evaluate((gate) => gate.removeAttribute('hidden'));
	await expect(page.locator('script-dependent')).toBeVisible();
});

test('the copied existing-markup example counts words without a demo wrapper', async ({
	page,
}) => {
	await serveDemo(page);
	await page.goto('http://code-demo.test/demo/index.html');
	const markup = (
		await page.locator('#existing-markup pre code').allTextContents()
	).join('\n');
	await page.route('**/demo/copied.html', (route) =>
		route.fulfill({
			contentType: 'text/html',
			body: `<!doctype html><html lang="en"><title>Copied example</title><body>${markup}</body></html>`,
		}),
	);
	await page.goto('http://code-demo.test/demo/copied.html');
	await expect(page.locator('script-dependent')).toBeVisible();
	await page.locator('textarea').fill('Copied examples work too');
	await page
		.getByRole('button', { name: 'Count words', exact: true })
		.focus();
	await page.keyboard.press('Enter');
	await expect(page.locator('output')).toHaveText('4');
});

test('two copied counter snippets target their own drafts and feedback', async ({
	page,
}) => {
	await serveDemo(page);
	await page.goto('http://code-demo.test/demo/index.html');
	const markup = (
		await page
			.locator('#existing-markup pre code, #template-content pre code')
			.allTextContents()
	).join('\n');
	await page.route('**/demo/two-counters.html', (route) =>
		route.fulfill({
			contentType: 'text/html',
			body: `<!doctype html><html lang="en"><title>Two copied counters</title><body>${markup}</body></html>`,
		}),
	);
	await page.goto('http://code-demo.test/demo/two-counters.html');
	await expect(page.locator('#existing-status')).toHaveText(
		'The word counter is ready.',
	);
	await expect(page.locator('#templated-status')).toHaveText(
		'The word counter is ready.',
	);
	await page.locator('#existing-text').fill('Two words');
	await page.locator('#template-text').fill('This draft has five words');
	await page.locator('#existing button').click();
	await page.locator('#templated button').click();
	await expect(page.locator('#existing output')).toHaveText('2');
	await expect(page.locator('#templated output')).toHaveText('5');
});

test('late mounts synchronize failure and cleanup prevents stale retry handlers', async ({
	page,
}) => {
	await serveDemo(page);
	await page.goto('http://code-demo.test/demo/index.html');
	await expect(page.locator('#failure')).toHaveAttribute(
		'data-script-dependent-state',
		'error',
	);
	const result = await page.evaluate(async () => {
		const { mount } = await import(
			new URL('/examples/failure-recovery/behavior.js', location.href)
				.href
		);
		const root = document.createElement('div');
		root.innerHTML =
			'<script-dependent id="failure" script="../examples/assets/failure.js" hidden></script-dependent><a href="#existing-text">Use the ordinary field</a><p id="failure-status" role="status">Ready</p><button id="retry" type="button" hidden>Try again</button>';
		document.body.append(root);
		await new Promise((resolve) =>
			root
				.querySelector('script-dependent')
				.addEventListener('script-dependent:error', resolve, {
					once: true,
				}),
		);
		const cleanup = mount(root);
		let retries = 0;
		root.querySelector('script-dependent').retry = () => {
			retries += 1;
		};
		const visible = !root.querySelector('button').hidden;
		const message = root.querySelector('[role="status"]').textContent;
		root.querySelector('button').click();
		cleanup();
		root.querySelector('button').click();
		root.remove();
		return { visible, message, retries };
	});
	expect(result.visible).toBe(true);
	expect(result.message).toContain('could not start');
	expect(result.retries).toBe(1);
});
