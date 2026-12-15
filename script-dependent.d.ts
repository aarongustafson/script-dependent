export type ScriptDependentState = 'idle' | 'loading' | 'ready' | 'error';

export interface ScriptDependentDetail {
	/** Authored source for loading; resolved HTTP(S) URL for ready. */
	script: string | null;
}

export interface ScriptDependentErrorDetail extends ScriptDependentDetail {
	/** Original failure; script is resolved only after URL validation succeeds. */
	error: unknown;
}

export interface ScriptDependentModule {
	initialize?(
		element: ScriptDependentElement,
		options: { signal: AbortSignal },
	): void | Promise<void>;
}

export class ScriptDependentElement extends HTMLElement {
	static readonly observedAttributes: string[];
	/** Reflected authored URL, or null. Pre-definition assignments survive upgrade. */
	get script(): string | null;
	set script(value: string | null | undefined);
	/** Idle before connection and after disconnect; stale attempts cannot update it. */
	readonly state: ScriptDependentState;
	/** Starts a new attempt when connected; returns immediately without cache-busting. */
	retry(): void;
	connectedCallback(): void;
	disconnectedCallback(): void;
	attributeChangedCallback(
		name: string,
		oldValue: string | null,
		newValue: string | null,
	): void;
}

declare global {
	interface HTMLElementTagNameMap {
		'script-dependent': ScriptDependentElement;
	}
	interface HTMLElementEventMap {
		'script-dependent:loading': CustomEvent<ScriptDependentDetail>;
		'script-dependent:ready': CustomEvent<ScriptDependentDetail>;
		'script-dependent:error': CustomEvent<ScriptDependentErrorDetail>;
	}
}
