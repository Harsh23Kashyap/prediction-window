import { select, completions, active, events } from "./engine.js";
const $ = (id) => document.getElementById(id);
let data,
  row,
  time = 0,
  timer = null,
  ready = false,
  loadEpoch = 0,
  clearedNotes = null;
const evidenceHash =
  "e25e9299a39dec571f8d7ef515ec99addd54111531970f9304552161f61f5021";
function stop() {
  if (timer) clearInterval(timer);
  timer = null;
  $("active").setAttribute("aria-live", "polite");
  $("play").textContent = matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "Show final time"
    : "Play once";
}
function node(tag, attrs, text) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
}
function updateChoices(preferredKey, preferredTime = 0) {
  if (!ready || !data) return;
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
  if (options.some((x) => x.key === preferredKey))
    $("fixture").value = preferredKey;
  loadRow(preferredTime);
}
function loadRow(preferredTime = 0) {
  if (!ready || !data) return;
  stop();
  row = select(data, $("fixture").value);
  time = Number.isFinite(preferredTime) ? preferredTime : 0;
  const f = row.fixture;
  $("fixture-label").textContent =
    `${row.cohort} fixture ${f.id + 1} · ${f.jobs.length} jobs`;
  $("costs").textContent =
    `Cheap prediction ${f.c1} · expensive ${f.c2} · threshold ${f.threshold}`;
  const values = completions(row),
    differ = values.filter((x) => Math.abs(x.difference) > 1e-9);
  $("finding").textContent = differ.length
    ? `${differ.length} job completion${differ.length === 1 ? " differs" : "s differ"} from the paper-aligned reference. The nonpreemptive-expensive control matches every native completion in this fixture. Inspect the arrival during prediction; this is a finite conformance result, not a general speedup.`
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
  $("event").replaceChildren(
    new Option("Custom time", "custom"),
    ...events(row).map(
      (t, i) => new Option(`Event ${i + 1} · ${t.toPrecision(8)}`, String(t)),
    ),
  );
  $("interval-rows").replaceChildren(
    ...["reference", "control"].flatMap((model) =>
      row[model].segments.map((segment) => {
        const tr = document.createElement("tr");
        for (const value of [
          model === "reference" ? "Paper reference" : "Control",
          segment.job + 1,
          segment.phase,
          segment.start,
          segment.end,
        ]) {
          const td = document.createElement("td");
          td.textContent = String(value);
          tr.append(td);
        }
        return tr;
      }),
    ),
  );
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
  const width = $("timeline").clientWidth,
    max = Number($("time").max),
    left = 170,
    right = width - 35,
    x = (t) => left + (t / max) * (right - left),
    colors = {
      cheap: "#2555c4",
      expensive: "#a85b00",
      short: "#49655c",
      long: "#49655c",
    };
  const labelEnds = [],
    nativeLabels = row.native.completions
      .slice()
      .sort((a, b) => a.completion - b.completion)
      .map((c) => {
        const px = x(c.completion),
          half = 12;
        let lane = labelEnds.findIndex((end) => end + 6 < px - half);
        if (lane < 0) lane = labelEnds.length;
        labelEnds[lane] = px + half;
        return { ...c, lane };
      });
  const axisY = 300 + Math.max(0, labelEnds.length - 1) * 22,
    height = axisY + 45;
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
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
      node(
        "text",
        { x: x(t), y: axisY, "text-anchor": "middle" },
        t.toFixed(2),
      ),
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
        width: x(s.end) - x(s.start),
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
              style: "fill:#f5f6f2;font-size:14px",
            },
            "J" + (s.job + 1),
          ),
        );
    }
  }
  svg.append(node("text", { x: 0, y: 254 }, "Native observed"));
  for (const c of nativeLabels) {
    if (c.lane)
      svg.append(
        node("line", {
          x1: x(c.completion),
          x2: x(c.completion),
          y1: 256,
          y2: 260 + c.lane * 22,
          stroke: "#17338b",
          "stroke-width": 0.7,
        }),
      );
    svg.append(
      node("circle", {
        cx: x(c.completion),
        cy: 250,
        r: 5,
        fill: "#17338b",
        "data-native-job": c.job,
      }),
      node(
        "text",
        {
          x: x(c.completion),
          y: 273 + c.lane * 22,
          "text-anchor": "middle",
          "data-native-label": c.job,
          style: "font-size:14px",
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
      { x: (left + right) / 2, y: height - 7, "text-anchor": "middle" },
      "Time · simulation units",
    ),
  );
}
function renderTime() {
  if (!ready || !row) return;
  const max = Number($("time").max);
  time = Math.min(max, Math.max(0, time));
  $("clock").textContent = time.toFixed(3);
  $("event").value = [...$("event").options].some(
    (o) => o.value === String(time),
  )
    ? String(time)
    : "custom";
  $("time").setAttribute(
    "aria-valuetext",
    `${time.toFixed(4)} simulation time units`,
  );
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
  syncLink();
}
function shortcut(agrees) {
  if (!ready || !data || !row) return;
  const matches = data.cases.filter(
    (x) => x.cohort === $("cohort").value && x.native_paper_conforms === agrees,
  );
  if (!matches.length) return;
  const current = matches.findIndex((x) => x.key === row.key);
  $("fixture").value = matches[(current + 1) % matches.length].key;
  loadRow();
}
function download(name, body, type) {
  if (!ready || !row) return;
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function lock(yes) {
  for (const id of [
    "cohort",
    "fixture",
    "difference",
    "agreement",
    "previous",
    "next",
    "play",
    "time",
    "event",
    "export",
    "csv",
    "interval-csv",
  ])
    $(id).disabled = yes;
}
function syncLink() {
  if (!ready || !row) return;
  const q = new URLSearchParams({ fixture: row.key, time: String(time) });
  history.replaceState(null, "", location.pathname + "?" + q + location.hash);
}
async function load() {
  const token = ++loadEpoch,
    previous = ready && row ? { key: row.key, time } : null;
  ready = false;
  row = null;
  stop();
  lock(true);
  $("saved-review").hidden = true;
  $("retry").hidden = true;
  $("loading").textContent = "Loading and verifying saved evidence…";
  try {
    const response = await fetch("./data.json", { cache: "no-cache" });
    if (!response.ok) throw Error("HTTP " + response.status);
    const bytes = await response.arrayBuffer();
    const actual = [
      ...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    ]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("");
    if (actual !== evidenceHash)
      throw Error("Saved evidence hash does not match");
    const incoming = JSON.parse(new TextDecoder().decode(bytes));
    if (incoming.cases.length !== 80) throw Error("Unexpected evidence shape");
    if (token !== loadEpoch) return;
    data = incoming;
    const q = new URLSearchParams(location.search),
      key = previous?.key || q.get("fixture"),
      selected = data.cases.find((x) => x.key === key);
    if (selected) $("cohort").value = selected.cohort;
    ready = true;
    lock(false);
    $("saved-review").hidden = false;
    const selectedTime =
      previous?.time ?? (q.has("time") ? Number(q.get("time")) : 0);
    const first =
      selected ||
      data.cases.find(
        (x) => x.cohort === $("cohort").value && !x.native_paper_conforms,
      );
    updateChoices(first?.key, Number.isFinite(selectedTime) ? selectedTime : 0);
    $("loading").textContent =
      "80 saved fixtures verified. Timelines show reference/control executions; native dots are observed completions.";
  } catch (error) {
    if (token !== loadEpoch) return;
    data = null;
    row = null;
    ready = false;
    stop();
    lock(true);
    $("saved-review").hidden = true;
    $("loading").textContent =
      "Evidence could not load. " +
      error.message +
      ". Retry to restore the inspector.";
    $("retry").hidden = false;
  }
}
$("cohort").addEventListener("change", () => updateChoices());
$("fixture").addEventListener("change", () => loadRow());
$("difference").addEventListener("click", () => shortcut(false));
$("agreement").addEventListener("click", () => shortcut(true));
$("retry").addEventListener("click", async () => {
  await load();
  if (ready) $("fixture-label").focus();
});
$("event").addEventListener("change", () => {
  if (!ready || !row || $("event").value === "custom") return;
  stop();
  time = Number($("event").value);
  renderTime();
});
matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", stop);
$("notes").addEventListener("focus", stop);
$("time").addEventListener("focus", stop);
$("time").addEventListener("input", () => {
  if (!ready || !row) return;
  stop();
  time = Number($("time").value);
  renderTime();
});
$("previous").addEventListener("click", () => {
  if (!ready || !row) return;
  stop();
  time =
    events(row)
      .filter((t) => t < time - 1e-9)
      .at(-1) ?? 0;
  renderTime();
});
$("next").addEventListener("click", () => {
  if (!ready || !row) return;
  stop();
  time = events(row).find((t) => t > time + 1e-9) ?? Number($("time").max);
  renderTime();
});
$("play").addEventListener("click", () => {
  if (!ready || !row) return;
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
  const start = time;
  let frame = 0;
  $("active").setAttribute("aria-live", "off");
  $("play").textContent = "Pause";
  timer = setInterval(() => {
    time = start + (max - start) * (++frame / 50);
    renderTime();
    if (frame >= 50) stop();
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
function saveNotes() {
  try {
    localStorage.setItem("prediction-window-notes", $("notes").value);
    $("note-status").textContent = "Notes saved locally.";
  } catch {
    $("note-status").textContent =
      "Storage unavailable; export to retain notes.";
  }
}
$("notes").addEventListener("input", saveNotes);
$("clear").addEventListener("click", () => {
  clearedNotes = $("notes").value;
  $("notes").value = "";
  $("undo").disabled = false;
  saveNotes();
  $("notes").focus();
});
$("undo").addEventListener("click", () => {
  if (clearedNotes === null) return;
  $("notes").value = clearedNotes;
  clearedNotes = null;
  $("undo").disabled = true;
  saveNotes();
  $("notes").focus();
});
$("interval-csv").addEventListener("click", () => {
  if (!ready || !row) return;
  download(
    "prediction-window-reference-control-intervals.csv",
    "execution,job,phase,start,end\n" +
      ["reference", "control"]
        .flatMap((model) =>
          row[model].segments.map((s) =>
            [model, s.job, s.phase, s.start, s.end].join(","),
          ),
        )
        .join("\n") +
      "\n",
    "text/csv",
  );
});
$("export").addEventListener("click", () => {
  if (ready && row)
    download(
      "prediction-window-review.json",
      JSON.stringify(
        {
          selected: row,
          time,
          review_url: location.href,
          job_numbering:
            "Table and timeline labels are one-based; CSV job fields use zero-based fixture IDs.",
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
  if (ready && row)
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

window.addEventListener("resize", () => {
  if (ready && row) draw();
});
