# CRDTs: Data Structures That Don't Need Coordination

## Presentation brief

- **Audience:** Undergraduate data structures and algorithms class.
- **Duration:** About 10 minutes, including one short live demo. Q&A follows separately.
- **Central example:** A collaborative text buffer.
- **Primary inspirations:**
  - [Evan Wallace — CRDT: Text Buffer](https://madebyevan.com/algos/crdt-text-buffer/): the algorithm and the live demo.
  - [Ink & Switch — Local-first software](https://www.inkandswitch.com/essay/local-first/): why it matters.
- **Central question:** How can multiple computers independently modify the same data structure and eventually arrive at the same result without coordinating every update?
- **Second goal:** Leave students wanting to build local-first software: apps that respond instantly, work offline, sync across devices, support collaboration, and keep working even if the company behind them disappears.
- **Arc:** *Why care* (local-first hook) → *How it works* (build a text CRDT) → *Go build it* (local-first ideals and a challenge).
- **Teaching approach:** Compressed progressive discovery. Pose the problem, take one or two guesses, then reveal.

## Learning objectives

By the end, students should be able to:

1. Explain why index-based text edits diverge when replicas edit concurrently.
2. Define a CRDT and explain why a merge that is commutative, associative, and idempotent leads to convergence.
3. Describe how stable IDs, a hash map, a tree, and a delete set combine into a text CRDT, and predict the result of a concurrent edit.
4. Explain what local-first software is, and why CRDTs make it possible.

## Narrative and timing

| # | Section | Time | Purpose |
| ---: | --- | ---: | --- |
| 1 | Hook: software you own | 0:45 | Local-first motivation and the central question |
| 2 | The problem | 1:15 | Show concurrent index edits diverging |
| 3 | What is a CRDT? | 1:15 | Convergence via set union |
| 4 | From positions to identities | 1:30 | Stable IDs, hash map, tree |
| 5 | Resolving concurrent edits | 1:15 | Sibling ordering and tombstones |
| 6 | Live demo | 1:15 | Watch replicas diverge and converge |
| 7 | What does it cost? | 0:45 | Complexity and metadata overhead |
| 8 | Why this matters: local-first | 1:15 | Connect the data structure to the ideals |
| 9 | Your turn | 0:45 | Challenge, starting points, closing line |
| | **Total** | **10:00** | |

The demo is the flex slot. If you're running behind, skip its second scenario.

## Slide-by-slide outline

### Slide 1: CRDTs: Data Structures That Don't Need Coordination (0:45)

- Subtitle: *Building a collaborative text buffer, and software you actually own.*
- Open with two quick shows of hands:
  - "Who has watched a cloud app spin because the Wi-Fi dropped?"
  - "Who has lost access to something because an app shut down or changed its terms?"
- Frame the trade-off: cloud apps like Google Docs give us collaboration; files on our own disk give us ownership. Local-first software aims for both.
- Pose the central question.
- Visual: Two laptops editing the same document, one of them offline on a plane.
- Speaker note: This framing comes from Ink & Switch's 2019 essay *Local-first software* (Kleppmann, Wiggins, van Hardenberg, McGranaghan). Don't list the ideals yet; promise to come back to them at the end. The goal isn't to eliminate communication but to avoid needing coordination for every edit.

### Slide 2: Two people, one word, no network (1:15)

- Both replicas start with `CAT`. While offline:
  - Replica A inserts `H` after `C`, producing `CHAT`.
  - Replica B inserts `O` after `C`, producing `COAT`.
- **Audience prompt:** When they reconnect, what should the document say? Take one or two guesses, then move on without revealing the answer.
- Show the naive approach: each replica sends "insert at index 1."
  - A applies B's operation to `CHAT` and gets `COHAT`.
  - B applies A's operation to `COAT` and gets `CHOAT`.
  - The replicas now disagree, permanently.
- Key line: *An index is a position, not an identity.* Once anyone edits, "index 1" means different things on different replicas.
- Visual: Animate both arrays shifting.
- Speaker note: Arrays aren't the problem; index-based operations are. Backup example if asked: start with `ABC`; A inserts `X` at index 1 while B deletes index 1. When A applies B's delete, it removes `X` instead of `B`, so A ends with `ABC` and B ends with `AXC`.

### Slide 3: What is a CRDT? (1:15)

- **Conflict-free Replicated Data Type:** every replica applies its own edits immediately, replicas exchange updates whenever they can, and any replicas that have received the same updates end up in the same state.
- Simplest example, the grow-only set:
  - A: `{1, 2, 3}`, B: `{2, 3, 4}`
  - `merge(a, b) = a ∪ b` gives `{1, 2, 3, 4}`
- Why union always agrees:
  - The order of merging doesn't matter (commutative).
  - The grouping doesn't matter (associative).
  - Receiving the same thing twice doesn't matter (idempotent).
- **Quick prompt:** Why can't plain union support removing an element? (Slide 5 answers this with tombstones.)
- Speaker note: Convergence means agreement, not necessarily the result a user intended; this matters on slide 5. Lattices and operation-based CRDTs are in the appendix for Q&A.

### Slide 4: From positions to identities (1:30)

- Give every character a permanent ID, `(site, clock)`: which replica typed it, and that replica's operation count.
  - Example: `H[A:1] E[A:2] L[A:3] L[A:4] O[A:5]`
- Each character also stores its **parent**: the ID of the character immediately before it when it was typed.
- Parent pointers form a **tree**. To read the document, do a pre-order (depth-first) traversal.
- A **hash map** from ID to character record gives O(1) average lookup.
- Visual: Insert a character and show that no existing ID changes; place the tree next to the rendered text.
- Speaker note: This is Evan Wallace's representation, so the slides will match the live demo. Course connection: a hash map for lookup, a tree for order, a set for deletions, and a counter for unique IDs, all structures students already know. The full data model is in the appendix.

### Slide 5: Resolving concurrent edits (1:15)

- Back to `CAT`: `H` and `O` both have `C` as their parent, so they are siblings. Every replica needs to order them the same way.
- **Rule (Evan's):** siblings sort by a counter, highest first, and ties are broken by site ID in a fixed order.
  - `H` and `O` were inserted concurrently, so their counters tie. If site A sorts first, every replica shows **`CHOAT`**, in either delivery order. This reveals the answer to slide 2's prompt.
  - `COHAT` would have been just as valid. Convergence guarantees agreement, not good spelling.
- **Deletes:** add the character's ID to a delete set, which only grows and merges by union. A deleted character becomes a **tombstone**: hidden from the text but kept in the tree.
  - Example: start with `ABC`. A deletes `B` while B types `X` after `B`. The result is **`AXC`**: `X`'s parent still exists in the tree, so `X` still has a place.
- Visual: The tree with `H` and `O` as siblings, then a grayed-out `B` with child `X`.
- Speaker note: How the counter works: a character inserted in front of an existing sibling gets that sibling's counter + 1, so it sorts ahead. Truly concurrent inserts at the same spot tie and fall back to site order. This also answers slide 3's question: a tombstone is how a grow-only set represents removal.

### Slide 6: Live demo (1:15)

- Open [Evan Wallace's demo](https://madebyevan.com/algos/crdt-text-buffer/): four simulated peers, with network delay and a pause button.
- **Scenario 1:** Pause the network. Ask the room for two short words and type them at the same spot in two different peers. Ask: will all four peers agree, and what will they show? Unpause and watch them converge.
- **Scenario 2** (skip if behind): Pause. Delete a word in one peer while typing inside that same word in another. Ask for predictions, then unpause: the new text survives the delete.
- Speaker note: Describe it as "four simulated peers in one browser," not four computers. Load the page before the talk and keep a 30-second screen recording as a fallback.

### Slide 7: What does it cost? (0:45)

| Operation | Dynamic array | Optimized sequence CRDT* |
| --- | --- | --- |
| Insert or delete at a position | O(n) | O(log N) |
| Look up a character by stable ID | Not built in | O(1) average |
| Storage | O(n) visible characters | O(N) characters ever inserted |

- The real cost is memory and metadata: every character ever typed stays, along with its ID.
- A practical trick from Evan's implementation: consecutive characters typed by one site are stored as a single block with implied IDs, which is a large constant-factor saving.
- Bridge: "This growing history is one of the open problems people building local-first software are still working on. Hold that thought."
- \*Speaker note: `n` is the number of visible characters; `N` counts all retained records, including tombstones. The logarithmic bounds assume a balanced order-statistics tree alongside the hash map; a simple tree walk is O(N). These bounds are not automatic properties of CRDTs.

### Slide 8: Why this matters: local-first software (1:15)

- Back to the opening: with a CRDT, the copy on your device is the real one. Servers become optional helpers for backup and relay, not the source of truth.
- Ink & Switch's seven ideals, shown as seven icons:
  1. No spinners
  2. Not trapped on one device
  3. The network is optional
  4. Seamless collaboration
  5. The Long Now (your work outlives the vendor)
  6. Security and privacy by default
  7. Ownership and control
- Tie them to the data structure students just built: edits apply locally right away (no spinners), replicas merge after being offline (network optional), and updates can sync over any channel, whether a server, peer-to-peer, or even a USB stick.
- Visual: The same two laptops from slide 1, now syncing directly with no cloud in between.
- Speaker note: Don't read all seven ideals; connect two or three of them to slides 3–6. The essay's prototypes were built on Automerge, a CRDT library from the same research community.

### Slide 9: Your turn (0:45)

- **Litmus test** (paraphrasing the essay): if every server behind your app shut down tomorrow, would the app keep working?
- **Start small:** build a shared grocery list or a class-notes app on Automerge or Yjs. Make it work offline first, then add sync.
- **Go deeper:** open problems include growing edit history, changing data formats without a central server, and showing sync state and version history in a UI. Any of these could be a capstone or research project.
- Closing line: **By changing how we represent data, we can change how distributed computers need to communicate, and who owns the result.**
- Discussion prompt for Q&A: What would change if the shared data structure were a to-do list, a spreadsheet, or a filesystem?

## Data structures covered

| Structure | Role |
| --- | --- |
| Array | Baseline text representation (and why index-based operations fail) |
| Set | Grow-only CRDT; delete set of tombstoned IDs |
| Hash map | Stable ID → character record |
| Tree | Parent links; pre-order traversal yields the text |
| Counter | Unique `(site, clock)` IDs; sibling ordering |
| Balanced indexed tree | Optional optimization for positional edits (slide 7 footnote) |

## Instructions for the presentation-building agent

- Build 9 slides for a 10-minute talk. Keep slide text minimal and put detail in speaker notes.
- Bookend the talk with local-first: slide 1 sets it up and slides 8–9 pay it off. Reuse the same two-laptop visual so the callback lands.
- Use Evan Wallace's ordering rule (counter, highest first, with site ID breaking ties) everywhere, so the slides match the live demo. Do not introduce Lamport clocks, vector clocks, CAP, operational transformation, or formal proofs.
- Use only two running examples: `CAT` (concurrent inserts) and `ABC` (insert versus delete).
- Use consistent colors for each replica, and visually distinguish visible characters from tombstones and metadata.
- Preserve the audience prediction prompts, and reveal answers only after the question has been posed.
- Speaker notes should flag simplifications: convergence versus user intent, and the assumptions behind the complexity bounds.
- Test Evan's demo on the presentation machine and prepare a screen-recording fallback.
- Paraphrase the Ink & Switch essay rather than quoting it at length, and check attributions against the source.

## Appendix: backup material for Q&A (untimed)

**A1. Merge math.** A state-based CRDT's states form a join-semilattice: merge is the join, and local updates only move a state "up." Operation-based CRDTs send operations instead of states and typically need causal delivery or buffering plus deduplication.

**A2. Fuller complexity.** Merging two states by hash-based union of their record maps and delete sets takes expected O(N + M + D_A + D_B) time, not counting re-rendering. Local edit cost, sync cost, and render cost are separate and worth distinguishing.

**A3. Delivery edge cases.**

| Case | Behavior | Concept |
| --- | --- | --- |
| Duplicate delivery | No additional effect | Idempotency |
| Child arrives before its parent | Hold it until the parent arrives, then place it | Dependency handling |
| Partition, multiple edits, reconnect | Replicas converge once they have the same updates | Eventual convergence |
| Both replicas delete the same character | `AC` on both | Idempotency |

**A4. Garbage collection.** A tombstone can only be removed safely once every replica is known to have seen the delete, which requires extra protocol knowledge. This is one reason history grows.

**A5. Ecosystem.** [Yjs](https://yjs.dev/), [Automerge](https://automerge.org/), [Loro](https://loro.dev/), [Diamond Types](https://github.com/josephg/diamond-types).

**A6. Minimal conceptual data model** (matches Evan Wallace's representation; a teaching model, not production code)

```text
CharacterID     = (site, clock)
CharacterRecord = { id, value, parent_id, counter }   // parent_id is null at document start
ReplicaState    = {
    characters: Map<CharacterID, CharacterRecord>,
    deleted:    Set<CharacterID>
}
```

```python
def merge(a, b):
    return State(
        characters=union_immutable_records(a.characters, b.characters),
        deleted=a.deleted | b.deleted,
    )
```

Rendering groups records by parent, sorts siblings by counter (highest first) and then by site, and traverses pre-order from the root. Deleted characters are not emitted, but their descendants are still traversed. Records whose parent hasn't arrived yet wait until it does. A shared starting document must use the same character IDs on every replica.

## References

- Evan Wallace, [CRDT: Text Buffer](https://madebyevan.com/algos/crdt-text-buffer/): algorithm, ordering rule, and live demo.
- Martin Kleppmann, Adam Wiggins, Peter van Hardenberg, and Mark McGranaghan, [Local-first software: You own your data, in spite of the cloud](https://www.inkandswitch.com/essay/local-first/), Ink & Switch, 2019 (also in Onward! 2019).
- Shapiro et al., [A Comprehensive Study of Convergent and Commutative Replicated Data Types](https://inria.hal.science/inria-00555588): foundational CRDT literature.
- Further reading: Evan Wallace, [CRDT: Fractional Indexing](https://madebyevan.com/algos/crdt-fractional-indexing/), an alternative approach to ordering.

