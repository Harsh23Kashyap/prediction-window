# Which work may preempt a prediction?

This study examines a finite server-cost execution path from the official SkipPredict supplement. The full39-page NeurIPS2024 paper was read. It explicitly assigns cheap prediction higher priority than expensive prediction in a preemptive-resume four-class system. The paper already discusses load-based prediction as future work; that idea is not claimed as ours.

## Observed discrepancy

The original16-fixture conformance audit, frozen at22dbaae before execution, found3fixtures whose completion times differed from an independently implemented paper-aligned scheduler. Both cost pairs and all four jobs per fixture were retained. All three differences involved newly arriving jobs waiting through an already running expensive prediction.

A separately registered control(5e3fb20) changed only expensive prediction to be nonpreemptible. It matched native completion times on all16fixtures. This was explanatory analysis on observed fixtures, not held-out validation.

A fresh64-fixture/six-job cohort was then frozen at5bd6d6d. Two runs initially failed in our timestamp-identity callback, because0.41000000000000003did not equal0.41as a dictionary key. Those are adapter failures, not author-code failures. The original records are preserved. The correction was registered atba35d73before repeating: map timestamps to the corpus’s exact integer-millisecond identities, leaving source scheduler functions, workloads and costs unchanged.

The corrected fresh run had zero exceptions. Native completion times match the paper-aligned reference on39/64fixtures and differ on25/64. The nonpreemptive-expensive control matches native on64/64. This supports the priority-semantics explanation within this released code path and authored cohort. It does not refute the paper’s queueing formulas or establish general bug prevalence, stability, or a production speed improvement.

## Verification

A separately written integer-tick scheduler matches all64initial and384fresh paper-reference completion times. Every duration and arrival is an exact multiple of a millisecond, so this oracle does not introduce time discretization error for these fixtures. Initial reference service/prediction-work conservation, arrivals, nonoverlapping server intervals, completions and isolated closed forms were separately checked. Fresh executions reproduced the initial and corrected64-fixture result files byte for byte. The original frozen source/input/runner hashes remain unchanged.

## Practical addition

An executable priority contract and review desk can expose the difference between reserving a server for an expensive prediction and preempting that prediction to classify a newly arrived job. Saved source events, reference service intervals, exact fixtures and per-job completions make that distinction inspectable. No new scheduling algorithm is claimed. A paper-aligned reference is not itself a validated production repair of every source code path.

## Scope and source limitations

Only unchanged selected functions from mg1_serverCost.py were executed through an AST adapter; deterministic fixture arrival, prediction and event-observation callbacks replace random/real-data acquisition. The default script imports a missing real-data parser and a graphical backend. The source includes no explicit license, so it remains a local downloaded cache; no source copy is included in this repository. Real TwoSigma/Google/Trinity datasets, steady-state million-time-unit experiments, other policy scripts, non-perfect predictors and analytical integrals have not been reproduced. Raw supplement Git/editor metadata is not used or published.
