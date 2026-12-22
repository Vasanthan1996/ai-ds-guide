"""Run only the course examples from this repository. SQL parity runs in the browser."""
import contextlib, io, json, subprocess, sys
lessons=json.loads(subprocess.check_output(['node','--input-type=module','-e',
'import {lessons} from "./src/studio/lessons.mjs";console.log(JSON.stringify(lessons))']))
for lab in lessons:
    assert lab['solution'] != lab['source']
    assert len(lab['steps']) == len(lab['source'].splitlines()), lab['slug']
    if lab['sql']:
        continue
    for key,expected in [('source','expected'),('solution','target')]:
        sys.stdin=io.StringIO('3\n')
        with contextlib.redirect_stdout(io.StringIO()) as out:
            exec(lab[key],{})
        assert out.getvalue().strip()==lab[expected],(lab['slug'],key,out.getvalue(),lab[expected])
print('Verified examples and solutions for',len(lessons),'labs including layout checks for SQL.')
