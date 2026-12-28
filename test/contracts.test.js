import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const json = (file) => JSON.parse(readFileSync(file, 'utf8'));

it('trims block-edge margins inside demo sections', () => {
	expect(readFileSync('demo/demo-shell.css', 'utf8')).toMatch(
		/\.demo-section(?:,\s*\.api-reference)?\s*\{[^}]*\bmargin-trim:\s*block;/,
	);
});

describe('published API and automation', () => {
	it('keeps auto-registration separate from the class-only module', async () => {
		const { ScriptDependentElement } =
			await import('../script-dependent.js');
		const { defineScriptDependent } = await import('../define.js');
		expect(defineScriptDependent('registered-gate')).toBe(true);
		expect(document.createElement('registered-gate')).toBeInstanceOf(
			ScriptDependentElement,
		);
		expect(defineScriptDependent('registered-gate')).toBe(true);
	});

	it('documents attributes, state, retry, events, inheritance and registration exports', () => {
		const manifest = json('custom-elements.json');
		const element = manifest.modules.find(
			(module) => module.path === 'script-dependent.js',
		).declarations[0];
		expect(element.superclass.name).toBe('HTMLElement');
		expect(element.attributes.map((attribute) => attribute.name)).toContain(
			'script',
		);
		expect(element.members.map((member) => member.name)).toEqual(
			expect.arrayContaining(['script', 'state', 'retry']),
		);
		expect(
			element.members.find((member) => member.name === 'script'),
		).toMatchObject({
			attribute: 'script',
			reflects: true,
			default: 'null',
		});
		expect(
			element.members.find((member) => member.name === 'state'),
		).toMatchObject({ readonly: true, default: "'idle'" });
		expect(element.events.map((event) => event.name).sort()).toEqual([
			'script-dependent:error',
			'script-dependent:loading',
			'script-dependent:ready',
		]);
		expect(
			manifest.modules
				.find((module) => module.path === 'define.js')
				.exports.map((entry) => entry.name),
		).toContain('defineScriptDependent');
	});

	it('documents native hidden provenance and visibility ownership without claiming an own accessor', () => {
		const element = json('custom-elements.json').modules.find(
			(module) => module.path === 'script-dependent.js',
		).declarations[0];
		const hidden = element.attributes.find(
			(attribute) => attribute.name === 'hidden',
		);
		expect(hidden).toMatchObject({
			type: { text: 'string' },
			inheritedFrom: { name: 'HTMLElement', package: 'global:' },
		});
		expect(hidden).not.toHaveProperty('fieldName');
		expect(element.members.some((member) => member.name === 'hidden')).toBe(
			false,
		);
		expect(hidden.description).toMatch(/loading, failure, and disconnect/);
		expect(hidden.description).toMatch(/first successful attempt removes/);
		expect(hidden.description).toMatch(
			/After readiness.*sampled when retry, source change, or disconnect begins/,
		);
		expect(hidden.description).toMatch(
			/preserves presence-based hiding, not the original attribute token/,
		);
		expect(hidden.description).toMatch(
			/Changing hidden alone does not start initialization/,
		);
		expect(hidden.description).toMatch(
			/connection, script changes, and retry drive attempts/,
		);
		expect(hidden.description).toMatch(/Do not use hidden="until-found"/);
		const source = readFileSync('script-dependent.js', 'utf8');
		const documented = source
			.match(/@attr \{string\} hidden - ([\s\S]*?)(?=\n \* @)/)?.[1]
			.replace(/\n \*\s*/g, ' ');
		expect(documented).toBe(hidden.description);
	});

	it('packs every runtime/types/manifest entry and preserves release scripts', () => {
		const pkg = json('package.json');
		expect(pkg.scripts.version).toBe(
			'node scripts/update-demo-versions.js && npm run examples:build -- --stage && git add examples/class-registration/registration.html',
		);
		expect(pkg.scripts.postversion).toBe('git push --follow-tags');
		const before = readFileSync(
			'examples/class-registration/registration.html',
			'utf8',
		);
		execFileSync(process.execPath, ['scripts/update-demo-versions.js']);
		expect(
			readFileSync(
				'examples/class-registration/registration.html',
				'utf8',
			),
		).toBe(before);
		const packResult = JSON.parse(
			execFileSync(
				'npm',
				['pack', '--dry-run', '--json', '--ignore-scripts'],
				{ encoding: 'utf8' },
			),
		);
		const packages = Array.isArray(packResult)
			? packResult
			: Object.values(packResult);
		expect(packages).toHaveLength(1);
		const [pack] = packages;
		const files = pack.files.map((file) => file.path);
		for (const file of [
			'index.js',
			'index.d.ts',
			'define.js',
			'define.d.ts',
			'script-dependent.js',
			'script-dependent.d.ts',
			'custom-elements.json',
		])
			expect(files).toContain(file);
		expect(
			files.some(
				(file) => file.startsWith('test/') || file.startsWith('demo/'),
			),
		).toBe(false);
	});
});
