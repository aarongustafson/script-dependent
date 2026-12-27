import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';

it('shows authored failure UI and the JavaScript that updates and reveals it', async () => {
	const page = document.createElement('template');
	page.innerHTML = await readFile('demo/index.html', 'utf8');
	const liveGate = page.content.querySelector('#failure');
	const section = liveGate.closest('section');
	const catalog = JSON.parse(await readFile('examples/catalog.json', 'utf8'));
	const authored = catalog.examples.find(
		(example) => example.id === 'failure-recovery',
	);
	const markup = authored.sources.find(
		(source) => source.file === 'failure-recovery/example.html',
	).code;
	const displayed = [...section.querySelectorAll('pre code')].map(
		(code) => code.textContent,
	);
	expect(displayed.some((code) => code.includes(markup))).toBe(true);
	const example = document.createElement('template');
	example.innerHTML = markup;
	for (const content of [section, example.content]) {
		const gate = content.querySelector('#failure');
		const status = content.querySelector('#failure-status');
		const retry = content.querySelector('#retry');
		expect(gate).not.toBeNull();
		expect(status?.getAttribute('role')).toBe('status');
		expect(status?.textContent.trim()).toBe(
			'The ordinary text field is always available.',
		);
		expect(retry?.hidden).toBe(true);
		expect(retry?.textContent.trim()).toBe('Try again');
		expect(gate.contains(status)).toBe(false);
		expect(gate.contains(retry)).toBe(false);
	}
	const script = displayed.join('\n');
	expect(script).toContain("gate.addEventListener('script-dependent:error'");
	expect(script).toContain('status.textContent');
	expect(script).toMatch(/retry\.hidden\s*=\s*false/);
	expect(script).toContain('gate.retry()');
});
