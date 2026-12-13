# Prediction Window

An evidence review desk for costly predictions in scheduling, related to **SkipPredict** (Rana Shahout and Michael Mitzenmacher, NeurIPS2024).

Website: https://harsh23kashyap.github.io/prediction-window/

Choose any of80finite fixtures, compare a paper-aligned reference and nonpreemptive-expensive control, inspect separately observed native completion timestamps, step through time and export a source-bound review.

## Findings

The initial audit found3/16native/reference discrepancies. Fresh validation found25/64 after a registered adapter identity correction. A control changing only expensive prediction to be nonpreemptible matches native completion vectors on all80fixtures. An independently written exact-time oracle matches all448reference completions. This is a diagnostic of the released code path and adapter, not a refutation of the paper, a new algorithm, or a steady-state speedup.

Initial protocols, follow-up controls and failures are preserved. Two first validation runs failed in our floating timestamp lookup, not the author scheduler; the corrected lookup leaves workloads, native functions and costs unchanged. See FINDINGS.md, AUDIT_PROTOCOL.md, CONTROL_PROTOCOL.md, HOLDOUT_PROTOCOL.md and ADAPTER_CORRECTION.md.

## Verify and reproduce

```
python study/check_site.py
python study/check_audit.py
python study/check_exact_ticks.py
node study/check_engine.mjs
python -m http.server 4559 --directory website
```

The browser-engine checks cover80fixture comparisons,448completion rows and2,979reference/control execution intervals. Public website records exactly project the checked scientific files.

To repeat native execution locally, create a Python3.14environment, install requirements.lock and run `python study/fetch_source.py` to fetch just the named official supplemental source member with a frozen hash check. Then execute study/run_audit.py or study/run_holdout_corrected.py. These commands rewrite derived artifacts: compare with EVIDENCE_SEAL.json after execution. Preserve the first holdout records; do not overwrite them with the corrected run. Full paper-scale benchmarks are not reproduced.

## Source and attribution

Paper: https://proceedings.neurips.cc/paper_files/paper/2024/file/becd02b89259774da2ede23116a80648-Paper-Conference.pdf

Official supplement: https://proceedings.neurips.cc/paper_files/paper/2024/file/becd02b89259774da2ede23116a80648-Supplemental-Conference.zip

The supplement has no explicit source license. Its unchanged selected functions execute from a local downloaded cache and are not republished here. Embedded Git/editor metadata is unused and excluded. The default script's missing real-data parser and graphical backend are bypassed by our explicit AST test adapter, not repaired or misrepresented as a full native entry-point reproduction. No restricted real datasets were obtained. No endorsement or collaboration is implied.
