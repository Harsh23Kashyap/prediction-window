export function select(data, key) {
  const row = data.cases.find((x) => x.key === key);
  if (!row) throw new Error("Unknown fixture");
  return row;
}
export function completions(row) {
  return row.fixture.jobs.map((j) => {
    const n = row.native.completions.find((x) => x.job === j.id).completion;
    const p = row.reference.completions.find((x) => x.job === j.id).completion;
    const c = row.control.completions.find((x) => x.job === j.id).completion;
    return {
      job: j.id,
      arrival: j.arrival,
      native: n,
      reference: p,
      control: c,
      difference: n - p,
    };
  });
}
export function active(row, time) {
  return ["reference", "control"].map((model) => ({
    model,
    segment:
      row[model].segments.find((s) => s.start <= time && time < s.end) ?? null,
  }));
}
export function events(row) {
  return [
    ...new Set([
      0,
      ...row.fixture.jobs.map((x) => x.arrival),
      ...row.reference.segments.flatMap((x) => [x.start, x.end]),
      ...row.control.segments.flatMap((x) => [x.start, x.end]),
    ]),
  ].sort((a, b) => a - b);
}
