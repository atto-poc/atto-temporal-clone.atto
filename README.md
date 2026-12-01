# atto-temporal-clone.atto

Durable direct-style workflows with persisted execution history, timers, retries, signals and compensation.

## Proof of concept

Restart a worker midway through a workflow and verify completion without a duplicate side effect.

## Related proposals

This project covers the scope proposed under `atto-workflow-engine.atto`.

## Status

This repository currently documents the proposed scope.

<!-- atto-poc-roadmap-v1 -->
## Implementation roadmap

This is proposed work, not new verification evidence. Preserve existing holds and acceptance gates.

**First executable demonstration:** Replay interrupted workflow with recorded activity results.

### Architecture
- workflow history
- deterministic interpreter
- activity queue
- timers

Keep state in explicit owners; use typed operations and bounded queues, with deterministic fixtures before real I/O.

### Milestones
1. Define state, operations, errors and a reference oracle; create an Atto package and runnable entry point if absent.
2. Implement the listed components and compare the demo with the oracle.
3. Add applicable actor isolation, cancellation, resource limits, and negative cases for invalid input, overload and duplicates.
4. Add applicable persistence and transport; test interruption, recovery, and deterministic replay.
5. Check the invariant below via property tests and bounded model checking/SMT where practical; document assumptions and counterexamples.
6. Qualify real guest execution and benchmark fixed workloads (throughput, p50/p95/p99 latency, peak memory, allocations).

### Acceptance criteria
- Replay agrees with decisions; explicit idempotency.
- Distinguish planned, implemented, and executed behavior; do not claim production readiness.
- Qualify applicable Java, Rust, LLVM, Forge, Cranelift, .NET, WASM and JS separately; AOT and zero-guest-GC where supported. Record source/compiler SHA, command, runner and outcome; zero-step CI is NOT_EXECUTED and host-only tests do not certify guests.
- Keep negative tests, formal assumptions and reproducible fixtures. Report compiler/runtime/library gaps upstream.

Suggested layout: `src/` domain and adapters; `tests/` fixtures; `formal/` models; `bench/` workloads; `docs/` evidence. See [Atto specification](https://github.com/atto-lang/atto-spec) and [POC conformance](https://github.com/atto-poc/atto-poc-conformance).
<!-- /atto-poc-roadmap-v1 -->

<!-- atto-poc-implementation-v2 -->
## Detailed implementation design (proposed)

### Components and ownership
Workflow history, deterministic interpreter, activity adapter, durable timer queue. Use typed messages, bounded queues and explicit state owners.

### Algorithm and implementation order
Append commands/results to history; replay deterministic workflow code without reissuing completed side effects; activities use idempotency keys and explicit retry policy; advance virtual clock for timers.

### Executable acceptance workload
Run order workflow, crash after activity result persisted, restart, replay, continue timer; detect changed command order as nondeterminism.

### Formal obligations
Check replay equivalence, history prefix integrity and no duplicate accepted activity result; external exactly-once requires adapter guarantees. Record assumptions, model bounds and counterexamples; model evidence alone is not guest evidence.

### Benchmark
History bytes, replay time and timer wake latency. Pin workload, source/compiler SHA, actual runner, allocations and peak memory.

### Delivery gates
- Implement deterministic Atto reference fixture and negative tests.
- Execute real guest integration and failure-injection tests with bounded resources.
- Run formal checks and qualify applicable backends independently; AOT and zero-guest-GC need measured evidence. Host-only and zero-step CI are not executed guest results.
<!-- /atto-poc-implementation-v2 -->
