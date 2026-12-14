# Verify durable workflow effect intent and idempotent retry after lost receipts

One logical workflow effect, durable intent and receipt at coordinator, independently durable effect-deduplication record at remote authority. Loss of a response or coordinator crash may trigger retry; external effect is atomic with the remote deduplication record by assumption. No exactly-once guarantee for arbitrary external services, real I/O, or native workflow runtime.

Run `node formal/async-transition.mjs`. Baseline must pass, non-vacuity counters must be nonzero, and each deliberately unsafe mutation must produce its expected violation. This is an executable finite host model; native runtime refinement is separate.
