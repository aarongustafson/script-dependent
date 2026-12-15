import { ScriptDependentElement, defineScriptDependent } from '../index.js';
import type {
	ScriptDependentModule,
	ScriptDependentState,
} from '../script-dependent.js';
import { defineScriptDependent as register } from '../define.js';

const element = document.createElement('script-dependent');
const typed: ScriptDependentElement = element;
typed.script = './module.js';
typed.script = undefined;
typed.script = null;
const state: ScriptDependentState = typed.state;
// @ts-expect-error Readiness state is component-owned.
typed.state = 'ready';
// @ts-expect-error Script configuration accepts strings or nullish values.
typed.script = 42;
typed.retry();
const registered: boolean = defineScriptDependent();
register();
const module: ScriptDependentModule = {
	async initialize(gate, { signal }) {
		gate.addEventListener('click', () => {}, { signal });
	},
};
element.addEventListener('script-dependent:error', (event) => {
	const error: unknown = event.detail.error;
	const source: string | null = event.detail.script;
	void error;
	void source;
});
for (const name of [
	'script-dependent:loading',
	'script-dependent:ready',
] as const)
	element.addEventListener(name, (event) => {
		const source: string | null = event.detail.script;
		void source;
	});
void module;
void state;
void registered;
