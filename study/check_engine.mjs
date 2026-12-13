import fs from "node:fs";
import assert from "node:assert/strict";
import { select, completions, active, events } from "../website/engine.js";
const data = JSON.parse(
  fs.readFileSync(new URL("../website/data.json", import.meta.url)),
);
let jobs = 0,
  intervals = 0;
for (const record of data.cases) {
  const row = select(data, record.key);
  const values = completions(row);
  jobs += values.length;
  assert.equal(values.length, row.fixture.jobs.length);
  for (const v of values) {
    assert.ok(Math.abs(v.native - v.control) < 1e-9);
    assert.equal(v.difference, v.native - v.reference);
  }
  assert.equal(
    values.every((v) => Math.abs(v.difference) <= 1e-9),
    row.native_paper_conforms,
  );
  for (const model of ["reference", "control"])
    for (const s of row[model].segments) {
      const found = active(row, (s.start + s.end) / 2).find(
        (x) => x.model === model,
      ).segment;
      assert.deepEqual(found, s);
      intervals++;
    }
  const e = events(row);
  assert.equal(e[0], 0);
  assert.ok(e.every((t, i) => !i || t > e[i - 1]));
}
assert.equal(jobs, 448);
assert.throws(() => select(data, "missing"));
console.log(
  `PASS:80fixture comparisons,${jobs}completion rows,${intervals}execution intervals`,
);
