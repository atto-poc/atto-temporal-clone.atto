# Distributed safety obligations

Three attempts, serialized workflow, effect identity = attempt generation. Compensation stack modeled by top and predecessor; no external effect exactly-once guarantee, storage or liveness.

Run `z3 formal/distributed-safety.smt2`. Expected results: unsat, unsat, unsat, sat, sat. UNSAT checks exclude invariant violations under the stated assumptions; SAT checks are positive or weakened-rule witnesses, not production test receipts. Integer arithmetic is mathematical, with explicit bounds where modeled. These are abstract safety obligations, not a compiler refinement proof.
