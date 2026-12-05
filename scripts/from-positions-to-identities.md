# From Positions to Identities

*First-pass speaker script · About 90 seconds.*

**[Show both copies of CAT and the initial parent tree.]**

“Positions change when we edit. So instead of identifying a character by its position, we give it a permanent ID.”

“Each ID has two parts: which replica created it, and that replica's operation counter. Here, A created CAT, so the IDs are A-zero, A-one, and A-two.”

“Replica B received those same characters with those same IDs. It doesn't rename them.”

**[Advance once: reveal H in Replica A → CHAT.]**

“A inserts H after C. H gets a new ID: A-three.”

“What happens to the IDs of A and T?”

**[Pause briefly.]**

“Nothing. Their positions shifted, but their identities stayed the same.”

**[Advance again: reveal O in Replica B → COAT.]**

“Meanwhile, B inserts O after C. That gets B-zero—the first operation created by B.”

**[Advance again: reveal H and O in the middle tree.]**

“Each new character also remembers its parent: the ID of the character it was inserted after.”

“Both H and O name A-zero—the same C—as their parent. That relationship survives even when the copies disagree about positions.”

“The middle diagram brings both edits together so we can inspect their relationships. The offline replicas haven't exchanged them yet.”

**[Point to H, O, and the original A below C.]**

“These characters are siblings. The lines tell us who their parent is, but we still need a rule for which sibling comes first.”

“A hash map can find a character by ID. Parent links form a tree. Once siblings have a consistent order, we read the document by visiting each character before its children.”

**[Advance to the next slide.]**

“So how do both replicas choose the same sibling order?”

## Presenter notes

- The diagram shows parent relationships, not left-to-right reading order. Do not reveal the merged word yet.
- IDs start at zero to match the demo. The clock counts local operations, not elapsed time. Receiving A's edits does not advance B's own counter.
- A hash map is a conceptual lookup option with average O(1) lookup. Evan Wallace's minimal implementation instead stores compressed blocks in a sorted array and scans for lookups.
- The reference implementation identifies UTF-16 code units; the single-letter example avoids that distinction.
