# Prospective SkipPredict server-cost conformance audit

## Purpose

Before evaluating a proposed scheduling extension, test whether the released server-cost scheduler implements the paper’s four-priority preemptive-resume semantics on small finite traces. The paper,39pages/2342layoutlines including appendices/checklist, has been read to EOF. No steady-state, real-trace or general performance conclusion follows from this audit.

## Sources and scope

The official NeurIPS2024 supplemental ZIP is acquired and hashed. Its mg1_serverCost.py core functions lines1–535 and wrapper538–645 are read; plotting/other policies are not fully reviewed. The default script imports missing real_dataset.parse_datasets and TkAgg. We will extract only unchanged remaining_time/check_schedule/serve_job/serve_long_job functions by AST; no default plotting, data-loader or100-run main is executed. No explicit license member is present; source files remain a local cache rather than being redistributed. The public adapter will identify the original download/hash.

## Frozen inputs

Sixteen authored finite fixtures: eight arrival/service patterns crossed with cheap/expensive costs(.05,.20) and(.20,.50). Four short/long input records per fixture; cheap and expensive predictions equal true service size, threshold1. Patterns cover isolated jobs, cheap arrivals during expensive prediction, arrivals during long service, short bursts, mixed arrivals and exact boundary-adjacent values. The finite generator injects jobs at saved arrival times. A deterministic service/prediction callback supplies saved values by the active source job ID rather than consuming random draws. These callbacks are test inputs, not patches to native scheduling functions.

## Comparator and output

Compare native per-job completion times with an independent event-driven implementation of the paper’s priorities: short service first/nonpreemptive, cheap prediction second/FCFS, expensive prediction third/FCFS, predicted remaining long service fourth. Predictions consume the same server. Higher priority preempts and resumes lower-priority work. Equal-priority ties preserve FCFS entry order; long ties use original arrival order. Full finite drain, no warm-up. Retain all source events, completions, exceptions and missing completions. Native exceptions fail the fixture; do not repair them during the audit.

Primary conformance criterion: every saved job completes exactly once and every completion time agrees within1e-9 absolute. No percentage improvement or stochastic inference. Reference validation must independently check conservation of actual service plus paid prediction work, no overlapping server intervals, arrival/release constraints, and exact state-transition costs. Selected simple serialized fixtures must match closed-form cumulative workloads.

Freeze this protocol, source hashes, fixture inputs, adapter, reference and checker before running either scheduler. Preserve the first result. If native conformance fails, stop performance claims and document the discrepancy before registering any repaired implementation or new policy. A failed fixture is evidence about this released code path and adapter, not a refutation of the paper’s formulas.
