// Run each submission in a disposable worker. Only load packages used by this course.
const root = '/studio/runtime/'
importScripts(root + 'pyodide.js')
self.onmessage = async ({ data: { code, stdin } }) => {
  try {
    const py = await loadPyodide({ indexURL: root })
    const packages = ['numpy', 'pandas', 'sklearn', 'scipy']
      .filter((p) => new RegExp('\\b(?:import|from)\\s+' + p + '\\b').test(code))
      .map((p) => (p === 'sklearn' ? 'scikit-learn' : p))
    if (packages.length) {
      self.postMessage({ status: 'Loading ' + packages.join(', ') + '…' })
      await py.loadPackage(packages)
    }
    self.postMessage({ status: 'Running Python…', ready: true })
    py.globals.set('sample', code)
    py.globals.set('inputs', stdin)
    const result = py.runPython(`
import io, sys, contextlib
sys.stdin = io.StringIO(inputs + '\\n')
class Output(io.StringIO):
    def write(self, s):
        if self.tell()+len(s)>24000:
            raise ValueError("Too much output. Print fewer rows.")
        return super().write(s)
out = Output()
with contextlib.redirect_stdout(out):
    exec(compile(sample,'lesson.py','exec'),{'__name__':'__main__'})
out.getvalue()
`)
    self.postMessage({ result })
  } catch (e) {
    self.postMessage({ error: String(e.message).slice(-1500) })
  }
}
