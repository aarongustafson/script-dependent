export function mount(root) {
	const gate = root.querySelector('#failure');
	const status = root.querySelector('#failure-status');
	const retry = root.querySelector('#retry');
	const recovery = root.querySelector('a[href="#existing-text"]');
	const update = () => {
		if (gate.state === 'error') {
			status.textContent =
				'The enhancement could not start. The ordinary text field is still available.';
			retry.hidden = false;
		}
	};
	const tryAgain = () => gate.retry();
	const showField = () => {
		const field = (root.ownerDocument || root).getElementById(
			'existing-text',
		);
		const tabs = field?.closest('tabbed-interface[data-demo-tabs]');
		if (tabs?.layout === 'tabs') tabs.activeIndex = 1;
	};
	gate.addEventListener('script-dependent:error', update);
	retry.addEventListener('click', tryAgain);
	recovery.addEventListener('click', showField);
	update();
	return () => {
		gate.removeEventListener('script-dependent:error', update);
		retry.removeEventListener('click', tryAgain);
		recovery.removeEventListener('click', showField);
	};
}
