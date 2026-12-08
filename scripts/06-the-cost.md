# What Does It Cost?

*Speaker script · About 45 seconds.*

**[Point to the comparison table.]**

“We've gained independent editing. What have we paid for it?”

“In an array, inserting in the middle means shifting characters. An optimized sequence CRDT can use a balanced tree to find and edit positions in logarithmic time, and a hash map to find characters by ID.”

“But those are properties of the implementation—not magic that comes with the name CRDT. Our readable demo uses array scans.”

**[Point to the storage row.]**

“The bigger trade-off is retained history. Lowercase n is the visible text. Capital N includes characters whose identities we still remember after deletion.”

“One practical saving is to store consecutive characters as a block, with their IDs implied.”

“Keeping that history manageable is still an engineering challenge. So why take on the cost? Because of the software it lets us build.”

## Presenter notes

- Bounds refer to a single-character local operation, not arbitrary bulk edits, synchronization, or full rendering.
- O(log N) assumes a balanced indexed/order-statistics tree; average O(1) ID lookup assumes a hash map. The vendored minimal implementation does not have those structures.
- Tombstones retain identity and ordering information. Deleted character values need not be retained forever.
- Safe garbage collection requires additional knowledge or protocol constraints. Compression reduces overhead without automatically bounding history.
