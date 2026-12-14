# Explore compensation recovery with lost receipts and reverse-order dependency

Two already durable successful workflow effects, each with independent remote compensation deduplication and durable coordinator receipt. Cancellation has been durably selected. Remote effect and dedup record are atomic by assumption. Retry and receipt loss, coordinator crash and restart. Reverse-order requirement includes durable receipt before starting the preceding compensation. No arbitrary external exactly-once or filesystem claim.

Run `node formal/lifecycle.mjs`. Baseline must pass with nonzero coverage, and deliberately weakened guards must yield the named invariant violations. Bounded host model only.
