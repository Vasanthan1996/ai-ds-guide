import { EditorView, basicSetup } from 'codemirror'
import { python } from '@codemirror/lang-python'
import { sql } from '@codemirror/lang-sql'
import { oneDark } from '@codemirror/theme-one-dark'
export function mount(parent, doc, isSQL, onChange) {
  const view = new EditorView({
    parent,
    doc,
    extensions: [
      basicSetup,
      oneDark,
      isSQL ? sql() : python(),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({
        'aria-label': (isSQL ? 'SQL' : 'Python') + ' code',
        spellcheck: 'false',
      }),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) onChange(u.state.doc.toString())
      }),
    ],
  })
  return {
    set(value) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } })
    },
    destroy() {
      view.destroy()
    },
  }
}
