export function mount(root) {
	const gate = root.querySelector('#templated');
	const status = root.querySelector('#templated-status');
	const update = () => {
		if (gate.state === 'ready')
			status.textContent = 'The word counter is ready.';
		else if (gate.state === 'error')
			status.textContent =
				'The enhancement could not start. The ordinary text field is still available.';
	};
	gate.addEventListener('script-dependent:ready', update);
	gate.addEventListener('script-dependent:error', update);
	update();
	return () => {
		gate.removeEventListener('script-dependent:ready', update);
		gate.removeEventListener('script-dependent:error', update);
	};
}
