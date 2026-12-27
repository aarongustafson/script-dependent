import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';

it('publishes ready-to-use authored examples and their initializer assets', async () => {
	const pkg = JSON.parse(await readFile('package.json', 'utf8'));
	const catalog = JSON.parse(await readFile('examples/catalog.json', 'utf8'));
	expect(pkg.exports['./examples/catalog.json']).toBe(
		'./examples/catalog.json',
	);
	expect(catalog.component.version).toBe(pkg.version);
	expect(catalog.examples.map((example) => example.id)).toEqual([
		'existing-markup',
		'template-content',
		'failure-recovery',
		'class-registration',
		'helper-registration',
	]);
	expect(catalog.assets.map((asset) => asset.output)).toEqual([
		'examples/assets/word-count.js',
		'examples/assets/failure.js',
	]);
	for (const example of catalog.examples) {
		const fragment = document.createElement('template');
		fragment.innerHTML = example.html;
		const gate = fragment.content.querySelector('script-dependent');
		expect(gate.hidden, example.id).toBe(true);
		expect(gate.getAttribute('script')).toMatch(
			/^\.\.\/examples\/assets\/(?:word-count|failure)\.js$/,
		);
		expect(
			example.sources.some((source) =>
				['word-count.js', 'failure.js'].includes(source.file),
			),
			example.id,
		).toBe(true);
	}
	for (const name of ['index', 'esm', 'unpkg']) {
		const html = await readFile(`demo/${name}.html`, 'utf8');
		expect(html).not.toContain('COMPONENT-NAME');
		expect(html).toContain('presentation="linear"');
	}
});
