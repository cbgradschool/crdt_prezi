# The Idea

*First-pass speaker script · About 75 seconds.*

**[Point to “What is a CRDT?”]**

“The trick is to choose a representation whose updates can merge without disagreeing.”

“A **Conflict-free Replicated Data Type** lets each copy accept edits locally. Once two copies have received the same updates, they reach the same state.”

**[Point to the two sets.]**

“Text is complicated, so let’s start with something simpler: a set that only allows additions.”

“One copy has one, two, and three. Another has two, three, and four. How do we combine them?”

**[Pause for “union.” Point to the result.]**

“We keep every distinct element: one, two, three, four.”

“Union has three useful properties.”

**[Point to each property.]**

“**Commutative:** switching the inputs doesn’t change the result.”

“**Associative:** grouping the merges differently doesn’t change the result.”

“**Idempotent:** merging the same information twice doesn’t change the result.”

“So copies can merge in different orders, or receive duplicate information, and still agree.”

**[Pause.]**

“But what if we want to remove something? If I remove two and then merge with a copy that still contains it, union brings it back.”

“Keep that problem in mind. First, let’s see how we can give characters identities that survive edits.”
