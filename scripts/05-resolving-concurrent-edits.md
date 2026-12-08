# Resolving Concurrent Edits

*First-pass speaker script · About 75–90 seconds.*

**[Show the sibling-order panel. Leave the results hidden.]**

“H and O both name C as their parent. How do the replicas decide which comes first?”

“Every character has an ordering counter. This is separate from the clock in its ID.”

“H and O were each inserted ahead of the original A. Both get counter one; the original A has counter zero.”

“We sort higher counters first. If they tie, we use a fixed order of site IDs. Here, site A comes before site B, so H comes before O.”

**[Advance once: reveal CHOAT.]**

“Visit C, then H, then O, then the original A and its child T. Both copies read CHOAT, whichever edit arrives first.”

“It isn't good spelling. Convergence guarantees agreement, not that the result matches everyone's intentions.”

**[Advance again: reveal the delete example and tree.]**

“Now remember our question about removing something from a grow-only set.”

“Start with ABC. One person deletes B while another inserts X after B. If we throw B's identity away, what happens to X's parent?”

**[Point to the crossed-out B.]**

“Instead, we remember that B was deleted. Its character is hidden, but its identity stays in the tree. That's a tombstone.”

“What text should we read now?”

**[Pause for a prediction. Advance: reveal AXC.]**

“AXC. We skip B's character, but still visit its children. X survives.”

“The delete set only grows, and copies merge it by union. We represent a removal by adding information—not by forgetting it.”

**[Advance.]**

“We can preserve independent edits and reach agreement. But keeping those identities and deleted records has a cost. What are we paying for?”

## Presenter notes

- Reveal order: CHOAT → deletion scenario → AXC.
- This particular pair of concurrent inserts has equal ordering counters; concurrency alone does not imply equal counters in every scenario.
- The supplied implementation uses ascending site IDs to break ties (`before.id.site < after.id.site`), despite comments that say “greater sites.” Describe the executable rule.
- The original A remains C's child, and T remains A's child. Do not describe H, O, A, and T as a newly rewritten chain.
- In the deletion example, X and C are children of B. X sorts before C using the same higher-counter rule for insertion before an existing sibling.
- The conceptual delete set stores character IDs. Evan Wallace's implementation compresses deletes into ranges and tracks versions for patch delivery.
