# Author examples once

Edit these files, run `npm run examples:build`, and commit the generated demos,
assets, and `catalog.json` too. `npm run examples:check` reports stale output
without writing it. Read [the demo guide](../demo/README.md) for shared-shell
ownership and presentation.

## Markup, initializers, and feedback

`index.json` selects ordered examples and pages. The example JSON files live
here so they can reference the same authored `word-count.js` initializer without
duplicating it. Each example directory owns its markup and explanation.
Keep the editable text field outside the hidden gate.

The compiler displays the selected markup and initializer sources; it does not
execute displayed snippets. `mount(root)` behavior modules provide status and
retry feedback, query inside their root, and remove listeners on cleanup.
They synchronize the current gate state when mounting, so fast registration
cannot hide a readiness or failure result. The recovery example deliberately
fails on every attempt. Its ordinary-field link depends on the existing-markup
example and opens that live panel before native fragment navigation.

The compiler stages the shared initializers under `examples/assets/`.
Authored `script` URLs resolve relative to the generated demo document, not the
metadata file. Keep asset declarations, displayed code, and package files aligned.
The word counter uses the textarea immediately before its gate, so copied
examples work together without demo-only wrappers. Feedback modules select
their authored gate and status IDs, including when mounting from `document`.

The recovery example is excluded from standalone Storybook use because it
references another example’s field. CDN examples are excluded because they own
registration. Other examples keep their catalog metadata available to adapters;
adapters must resolve document-relative initializer URLs before mounting.

## Builds and publishing

The canonical compiler and Pages builder come from the starter; don’t fork
them. Shared full-demo presentation remains in the managed demo shell.
`styles.css` here is only for component examples.
Its display rule applies only after `hidden` is removed, so standalone catalog
consumers retain native hiding without the demo shell.

The package exports `./examples/catalog.json` and publishes its initializer
assets and feedback behavior modules. The index’s `publicFiles` is a separate
allowlist of runtime files for `npm run pages:build`.

The existing version hook updates the authored esm.sh registration and rebuilds
and stages every generated output. The postversion push remains unchanged.
Ordinary builds don’t bump versions or publish anything.
