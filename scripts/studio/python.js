// Each run has a fresh interpreter. Only fetch optional packages when imported.
const root = '/studio/runtime/'
importScripts(root + 'pyodide.js')
self.onmessage = async ({ data: { code, stdin } }) => {
  try {
    const py = await loadPyodide({ indexURL: root })
    const packages = ['numpy', 'pandas', 'sklearn', 'scipy', 'matplotlib', 'seaborn']
      .filter((p) => new RegExp('\\b(?:import|from)\\s+' + p + '\\b').test(code))
      .map((p) => (p === 'sklearn' ? 'scikit-learn' : p))
    if (packages.length) {
      self.postMessage({ status: 'Loading ' + packages.join(', ') + '…' })
      await py.loadPackage(packages)
      // Importing pandas or SciPy in WebAssembly can take longer than the
      // learner's entire execution budget on a slow device. Warm only the
      // requested libraries during setup without defining any learner names.
      const imports = packages.flatMap((name) =>
        name === 'scikit-learn'
          ? ['sklearn', 'sklearn.preprocessing', 'sklearn.linear_model', 'sklearn.metrics']
          : [name],
      )
      self.postMessage({ status: 'Preparing ' + packages.join(', ') + '…' })
      for (const name of imports) py.runPython("__import__('" + name + "'); None")
    }
    const chart = packages.includes('matplotlib') || packages.includes('seaborn')
    if (chart) {
      self.postMessage({ status: 'Preparing chart tools…' })
      py.runPython(`
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize":(6,3.8), "figure.dpi":110, "figure.autolayout":True})
plt.show=lambda *args,**kwargs:None
`)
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
    const figures = chart
      ? JSON.parse(
          py.runPython(`
import base64, json
images=[]
if len(plt.get_fignums())>4:
    raise ValueError("Show up to four figures in a single run.")
for number in plt.get_fignums():
    fig=plt.figure(number)
    if max(fig.get_size_inches())>18:
        raise ValueError("Choose a figure size of 18 inches or smaller.")
    buffer=io.BytesIO()
    fig.savefig(buffer,format="png",dpi=110,facecolor="white")
    images.append(base64.b64encode(buffer.getvalue()).decode())
json.dumps(images)
`),
        )
      : []
    self.postMessage({ result, figures })
  } catch (e) {
    self.postMessage({ error: String(e.message).slice(-1500) })
  }
}
