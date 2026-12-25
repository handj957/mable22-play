const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

/* 경제 화면 「상관관계 표」: 줄 이름과 표의 줄 수가 같아야 한다.
   원자재(커피)를 나중에 더하면서 이름이 빠져 「undefined」가 보이던 문제를 막는다. */
for (const f of ['level3', 'level4', 'beginning-level3', 'beginning-level4']) {
  const html = fs.readFileSync(`${f}.html`, 'utf8');
  const line = re => { const m = html.match(re); assert(m, `${f}: ${re} 를 찾지 못함`); return m[0]; };
  const start = html.indexOf("if(!COM.includes('coffee')){"), end = html.indexOf('\n}', start) + 2;
  assert(start > 0 && end > start);
  const code = [
    line(/^const COM=.*$/m), line(/^const TAG=.*$/m), line(/^const C=.*$/m), line(/^const SC=.*$/m),
    'const CEMO={},INFW={};', html.slice(start, end),
    line(/^ *const lab=.*$/m), line(/^ *const M=COM\.map.*$/m), '({lab,M})',
  ].join('\n');
  const { lab, M } = vm.runInNewContext(code);
  assert.equal(lab.length, M.length, `${f}: 이름 ${lab.length}개, 줄 ${M.length}개`);
  for (const row of M) assert.equal(row.length, lab.length, `${f}: 칸 수가 다름`);
  assert(lab.every(x => typeof x === 'string' && x), `${f}: 빈 이름`);
  assert.equal(lab[8], '커피');
  console.log(`${f} PASS`);
}
console.log('econ table PASS');
