import { select, completions, active, events } from "./engine.js";
const $ = (id) => document.getElementById(id);
let data,
  row,
  time = 0,
  timer = null;
function stop() {
  if (timer) clearInterval(timer);
  timer = null;
  $("play").textContent = "Play once";
}
function node(tag, attrs, text) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
}
function updateChoices() {
  stop();
  const cohort = $("cohort").value;
  const options = data.cases.filter((x) => x.cohort === cohort);
  $("fixture").replaceChildren(
    ...options.map(
      (x) =>
        new Option(
          `${x.fixture.id + 1} · ${x.fixture.pattern.replaceAll("_", " ")} · costs ${x.fixture.c1}/${x.fixture.c2}${x.native_paper_conforms ? " · agrees" : " · differs"}`,
          x.key,
        ),
    ),
  );
  loadRow();
}
function loadRow() {
  stop();
  row = select(data, $("fixture").value);
  time = 0;
  const f = row.fixture;
  $("fixture-label").textContent =
    `${row.cohort} fixture ${f.id + 1} · ${f.jobs.length} jobs`;
  $("costs").textContent =
    `Cheap prediction ${f.c1} · expensive ${f.c2} · threshold ${f.threshold}`;
  const values = completions(row),
    differ = values.filter((x) => Math.abs(x.difference) > 1e-9);
  $("finding").textContent = differ.length
    ? `${differ.length} job completion${differ.length === 1 ? "" : "s"} differ from the paper-aligned reference. The nonpreemptive-expensive control matches every native completion in this fixture. Inspect the arrival during prediction; this is a finite conformance result, not a general speedup.`
    : "All native completions agree with both executions on this fixture. This does not establish agreement on every workload.";
  $("completions").replaceChildren(
    ...values.map((v) => {
      const tr = document.createElement("tr");
      for (const [i, value] of [
        v.job + 1,
        v.arrival,
        v.native,
        v.reference,
        v.control,
        v.difference,
      ].entries()) {
        const td = document.createElement("td");
        td.textContent = i ? Number(value).toFixed(4) : String(value);
        if (i === 5 && Math.abs(v.difference) > 1e-9)
          td.className = "different";
        tr.append(td);
      }
      return tr;
    }),
  );
  $("inputs").textContent = f.jobs
    .map(
      (j) =>
        `Job ${j.id + 1}: arrival ${j.arrival}, service ${j.size}, both predictions ${j.cheap_prediction}`,
    )
    .join(" · ");
  $("source-events").replaceChildren(
    ...row.native.events.map((e) => {
      const p = document.createElement("p");
      p.textContent = `${e.time.toFixed(4)} | ${e.event} | source job ${e.job_id}`;
      return p;
    }),
  );
  $("time").max = String(
    Math.max(...values.flatMap((v) => [v.native, v.reference, v.control])),
  );
  $("time").value = "0";
  renderTime();
}
function draw() {
  const svg = $("timeline");
  svg.replaceChildren(
    node(
      "title",
      { id: "timeline-title" },
      `${row.cohort} fixture ${row.fixture.id + 1} scheduling timelines`,
    ),
    node(
      "desc",
      { id: "timeline-desc" },
      "Top lane: paper-aligned reference execution. Middle lane: nonpreemptive-expensive control execution. Bottom dots: observed native completion times. All numerical completions follow in the table.",
    ),
  );
  const max = Number($("time").max),
    left = 190,
    right = 970,
    x = (t) => left + (t / max) * (right - left),
    colors = {
      cheap: "#2555c4",
      expensive: "#a85b00",
      short: "#49655c",
      long: "#49655c",
    };
  for (let i = 0; i <= 5; i++) {
    const t = (max * i) / 5;
    svg.append(
      node("line", {
        x1: x(t),
        x2: x(t),
        y1: 35,
        y2: 285,
        stroke: "#b1bad2",
        "stroke-width": 0.7,
      }),
      node("text", { x: x(t), y: 315, "text-anchor": "middle" }, t.toFixed(2)),
    );
  }
  for (const [model, y, title] of [
    ["reference", 80, "Paper reference"],
    ["control", 165, "Control execution"],
  ]) {
    svg.append(node("text", { x: 0, y: y + 4 }, title));
    for (const s of row[model].segments) {
      const rect = node("rect", {
        x: x(s.start),
        y: y - 20,
        width: Math.max(0.5, x(s.end) - x(s.start)),
        height: 40,
        fill: colors[s.phase],
        opacity: 1,
      });
      rect.append(
        node(
          "title",
          {},
          `Job ${s.job + 1}, ${s.phase}, ${s.start.toFixed(4)} to ${s.end.toFixed(4)}`,
        ),
      );
      svg.append(rect);
      if (x(s.end) - x(s.start) > 25)
        svg.append(
          node(
            "text",
            {
              x: (x(s.start) + x(s.end)) / 2,
              y: y + 5,
              "text-anchor": "middle",
              style: "fill:#f5f6f2;font-size:13px",
            },
            "J" + (s.job + 1),
          ),
        );
    }
  }
  svg.append(node("text", { x: 0, y: 254 }, "Native observed"));
  for (const c of row.native.completions) {
    svg.append(
      node("circle", { cx: x(c.completion), cy: 250, r: 5, fill: "#17338b" }),
      node(
        "text",
        {
          x: x(c.completion),
          y: 273,
          "text-anchor": "middle",
          style: "font-size:12px",
        },
        "J" + (c.job + 1),
      ),
    );
  }
  svg.append(
    node("line", {
      x1: x(time),
      x2: x(time),
      y1: 30,
      y2: 285,
      stroke: "#9e3c10",
      "stroke-width": 2,
    }),
    node(
      "text",
      { x: 580, y: 338, "text-anchor": "middle" },
      "Time · simulation units",
    ),
  );
}
function renderTime() {
  const max = Number($("time").max);
  time = Math.min(max, Math.max(0, time));
  $("clock").textContent = time.toFixed(3);
  $("time").value = String(time);
  $("previous").disabled = time === 0;
  $("next").disabled = time === max;
  $("active").textContent = active(row, time)
    .map(
      (x) =>
        `${x.model === "reference" ? "Paper reference" : "Control"}: ${x.segment ? "job " + (x.segment.job + 1) + " · " + x.segment.phase : "idle / complete"}`,
    )
    .join(" | ");
  draw();
}
function shortcut(agrees) {
  const matches = data.cases.filter(
    (x) => x.cohort === $("cohort").value && x.native_paper_conforms === agrees,
  );
  const current = matches.findIndex((x) => x.key === row.key);
  $("fixture").value = matches[(current + 1) % matches.length].key;
  loadRow();
}
function download(name, body, type) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function load() {
  stop();
  $("retry").hidden = true;
  $("loading").textContent = "Loading saved evidence…";
  try {
    const r = await fetch("./data.json");
    if (!r.ok) throw new Error("HTTP " + r.status);
    const v = await r.json();
    if (v.cases.length !== 80) throw new Error("Unexpected evidence shape");
    data = v;
    for (const id of [
      "cohort",
      "fixture",
      "difference",
      "agreement",
      "play",
      "time",
      "export",
      "csv",
    ])
      $(id).disabled = false;
    updateChoices();
    const first = data.cases.find(
      (x) => x.cohort === $("cohort").value && !x.native_paper_conforms,
    );
    $("fixture").value = first.key;
    loadRow();
    $("loading").textContent =
      "80 checked fixtures loaded. All timelines replay saved executions; native dots are observed completions.";
  } catch (e) {
    data = null;
    for (const id of [
      "cohort",
      "fixture",
      "difference",
      "agreement",
      "previous",
      "next",
      "play",
      "time",
      "export",
      "csv",
    ])
      $(id).disabled = true;
    $("loading").textContent =
      "Evidence could not load. " +
      e.message +
      ". Retry to restore the inspector.";
    $("retry").hidden = false;
  }
}
$("cohort").addEventListener("change", updateChoices);
$("fixture").addEventListener("change", loadRow);
$("difference").addEventListener("click", () => shortcut(false));
$("agreement").addEventListener("click", () => shortcut(true));
$("retry").addEventListener("click", load);
$("time").addEventListener("input", () => {
  stop();
  time = Number($("time").value);
  renderTime();
});
$("previous").addEventListener("click", () => {
  stop();
  time =
    events(row)
      .filter((t) => t < time - 1e-9)
      .at(-1) ?? 0;
  renderTime();
});
$("next").addEventListener("click", () => {
  stop();
  time = events(row).find((t) => t > time + 1e-9) ?? Number($("time").max);
  renderTime();
});
$("play").addEventListener("click", () => {
  if (timer) {
    stop();
    return;
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    time = Number($("time").max);
    renderTime();
    return;
  }
  const max = Number($("time").max);
  if (time >= max) time = 0;
  const step = max / 50;
  $("play").textContent = "Pause";
  timer = setInterval(() => {
    time += step;
    renderTime();
    if (time >= max) stop();
  }, 80);
});
new IntersectionObserver((es) => {
  if (es.some((e) => !e.isIntersecting)) stop();
}).observe(document.querySelector(".inspector"));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
try {
  $("notes").value = localStorage.getItem("prediction-window-notes") || "";
} catch {
  $("note-status").textContent = "Browser storage unavailable.";
}
$("notes").addEventListener("input", () => {
  try {
    localStorage.setItem("prediction-window-notes", $("notes").value);
    $("note-status").textContent = "Notes saved locally.";
  } catch {
    $("note-status").textContent =
      "Storage unavailable; export to retain notes.";
  }
});
$("clear").addEventListener("click", () => {
  $("notes").value = "";
  try {
    localStorage.removeItem("prediction-window-notes");
  } catch {}
  $("note-status").textContent = "Notes cleared.";
});
$("export").addEventListener("click", () => {
  if (data)
    download(
      "prediction-window-review.json",
      JSON.stringify(
        {
          selected: row,
          time,
          completion_comparison: completions(row),
          notes: $("notes").value,
          scope:
            "Reference/control intervals are separate executions, not observed native service intervals. Finite traces do not establish steady-state performance.",
        },
        null,
        2,
      ) + "\n",
      "application/json",
    );
});
$("csv").addEventListener("click", () => {
  if (data)
    download(
      "prediction-window-completions.csv",
      "job,arrival,native,reference,control,native_minus_reference\n" +
        completions(row)
          .map((v) =>
            [
              v.job,
              v.arrival,
              v.native,
              v.reference,
              v.control,
              v.difference,
            ].join(","),
          )
          .join("\n") +
        "\n",
      "text/csv",
    );
});
load();
