# SkipPredict source review

The full39-page NeurIPS2024 paper was read to EOF, including SOAP analysis, both cost models, baseline/DelayPredict proofs, simulation details and checklist. Appendix Figure7 rendered and inspected. Fixed prediction costs allow a rank offset cancellation; variable costs require actual service-age correction, already discussed by the paper. Load-based prediction is explicitly future work and is not our invented idea.

The authors exclude real datasets from the supplement because of TwoSigma sharing restrictions. Those datasets are neither acquired nor claimed reproduced. Their stated simulation uses1,000,000timeunits,100,000warm-up and100repetitions; this finite conformance study does not reproduce that benchmark. The released server-cost source defaults to100,000units and imports a missing real-data loader/TkAgg; default entry points were not executed.

Selected unchanged native scheduling functions were extracted by AST from the official hashed supplement, with deterministic fixture input/event callbacks. No explicit license file exists in the archive. The downloaded source and embedded Git/editor metadata remain an ignored local cache; no author source is republished. A helper can retrieve just the named official source member and verify its hash for local reproduction.

Source priority behavior on finite fixtures matches a nonpreemptive-expensive control, not all paper-aligned reference completions. Keep this a code-path/adapter diagnostic rather than claiming a theoretical refutation or production speed gain. Preserve the first two timestamp-identity adapter failures and identify them as ours. The second independent exact-millisecond oracle agrees with all448reference completions across80fixtures.
