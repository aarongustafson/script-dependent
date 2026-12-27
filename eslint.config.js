import eslintConfig from '@open-wc/eslint-config';
import eslintConfigPrettier from 'eslint-config-prettier';

export default [
	...eslintConfig,
	eslintConfigPrettier,
	{
		ignores: [
			'node_modules/**',
			'coverage/**',
			'demo/**',
			'test/types.ts',
			'test/define-types.ts',
			'_site/**',
		],
	},
	{
		files: ['scripts/build-examples.js', 'scripts/build-pages.js'],
		rules: {
			'import-x/no-extraneous-dependencies': [
				'error',
				{ devDependencies: true },
			],
		},
	},
];
