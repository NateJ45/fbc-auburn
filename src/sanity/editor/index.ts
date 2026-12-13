// Safe to edit by hand
// The two-column document editor as a plugin (FBC Auburn, 2026-12-12). It adds one form
// input that only changes the document root of the types mapped in ./layout.ts; every
// other input passes straight through. Docs: docs/agent/studio-editor-layout.md.
import { definePlugin } from 'sanity';
import { EditorLayoutInput } from './EditorLayout';

export const auburnEditorLayout = definePlugin({
  name: 'auburn-editor-layout',
  form: { components: { input: EditorLayoutInput } },
});
