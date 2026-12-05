// This is the source code for https://madebyevan.com/algos/crdt-text-buffer/

// While it's possible to implement this algorithm very efficiently with lots
// of clever tricks such as B-trees and/or gap buffers, the code below instead
// optimizes for readability and minimalism, so for example it often computes
// data that could be cached instead. I created it to help me understand the
// algorithm and design something that can be fast, even if it isn't fast now.

// This file uses JSDoc for type checking: https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html
// @ts-check

/**
 * Each character is assigned a unique identifier. Identifiers are unique
 * because a) each site only generates identifiers using its own site and
 * b) each new clock is greater than the previous one. Note that inserting
 * N characters increments the clock by N (i.e. each character gets its own
 * unique identifier).
 *
 * For simplicity, a "character" here means a character in UCS-2 (i.e. the
 * number that a string "length" returns in JavaScript), also known as UTF-16
 * code units. This gets more complicated if you need to interoperate between
 * UTF-8 and UTF-16 systems.
 *
 * @typedef {object} Identifier
 * @property {string} site The identifier of the creator
 * @property {number} clock A site-specific non-negative integer that is incremented after every operation
 */

/**
 * Maps from site identifier to the latest known clock value for that site.
 * This is called the "state vector" because it's a concise representation of
 * the document state at a given site. If two sites have the same state vector
 * then we know they have the same document state. Otherwise, we can use the
 * state vector to compute the minimal information necessary to bring each site
 * up to date with the other's changes.
 *
 * @typedef {Record<string, number>} StateVector
 */

/**
 * The document is represented as an array of inserts sorted in the order that
 * they appear in the document.
 *
 * @typedef {object} Insert
 * @property {Identifier} id The id of the first character
 * @property {Identifier | null} parent The id of the character that we come after
 * @property {number} counter Used to determine the order of inserts with the same parent
 * @property {string} content // Text that has multiple characters represents multiple clocks
 */

/**
 * Each delete marks a range of clocks from the same site as deleted. The run
 * of clocks starts with "start" and goes up to "end" exclusive. So the delete
 * of a single clock will still have "end" greater than the clock value from
 * "start". The "id" is used to determine whether the delete needs to be sent
 * to another site in a patch.
 *
 * @typedef {object} Delete
 * @property {StateVector} version All sites that deleted something in this range
 * @property {string} site The site to delete inserts from
 * @property {number} start The clock for the start of the deleted range
 * @property {number} end The clock for the end of the deleted range
 */

class Doc {
  /** @type {string} */ _site
  /** @type {Insert[]} */ _inserts = []
  /** @type {Delete[]} */ _deletes = []
  /** @type {StateVector} */ _version = {}

  /**
   * Construct an empty document with the given site identifier, which must be
   * unique for each site in the system.
   *
   * @param {string} site
   */
  constructor(site) {
    this._site = site
  }

  /**
   * Returns the current string of text that this document represents.
   *
   * @returns {string}
   */
  get text() {
    let text = ''
    for (const insert of this._inserts) if (!this._isDeleted(insert.id)) text += insert.content
    return text
  }

  /**
   * @param {number} textIndex This index uses UTF-16 code units
   * @param {string} content The characters to insert
   */
  insert(textIndex, content) {
    if (!content) return // Do nothing for an empty string
    const { insertIndex, offset } = this._textIndexToInsertIndex(textIndex)
    const clock = (this._version[this._site] ?? -1) + 1
    const newInsert = /** @type {Insert} */ ({ id: { site: this._site, clock }, parent: null, counter: 0, content })
    if (offset > 0) {
      // Increment the counter of the split insert so we come before the tail of the split
      const insertToSplit = this._inserts[insertIndex]
      newInsert.parent = { site: insertToSplit.id.site, clock: insertToSplit.id.clock + offset - 1 }
      newInsert.counter = insertToSplit.counter + 1
    } else {
      if (insertIndex > 0) {
        // Copy the counter before us to allow us to merge with it
        const insertBefore = this._inserts[insertIndex - 1]
        newInsert.parent = { site: insertBefore.id.site, clock: lastClock(insertBefore) }
        newInsert.counter = insertBefore.counter
      }
      if (insertIndex < this._inserts.length) {
        // Make sure we come before the insert after us if it conflicts with us
        const insertAfter = this._inserts[insertIndex]
        if (isSameIdentifier(newInsert.parent, insertAfter.parent) && !childrenWithSameParentAreInOrder(newInsert, insertAfter)) {
          newInsert.counter = insertAfter.counter + 1
        }
      }
    }
    this._integrateInsert(newInsert)
  }

  /**
   * @param {number} textStart This index uses UTF-16 code units
   * @param {number} textLength This number of UTF-16 code units to delete
   */
  delete(textStart, textLength) {
    if (textLength < 1) return // Do nothing for an empty delete
    let { insertIndex, offset } = this._textIndexToInsertIndex(textStart)
    let clock = (this._version[this._site] ?? -1) + 1
    const deletes = /** @type {Delete[]} */ ([])
    for (const textEnd = textStart + textLength; textStart < textEnd; insertIndex++, offset = 0) {
      const insert = this._inserts[insertIndex]
      if (this._isDeleted(insert.id)) continue
      const end = Math.min(insert.id.clock + offset + textEnd - textStart, lastClock(insert) + 1)
      deletes.push({ version: { [this._site]: clock++ }, site: insert.id.site, start: insert.id.clock + offset, end })
      textStart += insert.content.length - offset
    }
    for (const del of deletes) this._integrateDelete(del)
  }

  /**
   * Given the version of another site, this generates a patch that includes
   * all changes that we have but that the other site is missing. This version
   * is updated in place to represent the other site's state after this patch
   * is applied, which avoids re-sending information we've already sent.
   *
   * @param {StateVector} version The latest known state vector for the target site
   * @returns {string | null}
   */
  generatePatch(version) {
    const { inserts, deletes } = filterChanges(version, this._inserts, this._deletes)
    for (const insert of inserts) includeInVersion(version, insert.id.site, lastClock(insert))
    for (const del of deletes) for (const site in del.version) includeInVersion(version, site, del.version[site])
    return inserts.length || deletes.length ? JSON.stringify({ inserts, deletes }) : null
  }

  /**
   * Applies a patch from another site. The given version is updated in place
   * to represent the other site's state after this patch is applied, which
   * avoids re-sending information we've already sent.
   *
   * @param {string} patch The patch to apply, sent to us by another site
   * @param {StateVector} version The latest known version for that other site
   */
  applyPatch(patch, version) {
    const json = /** @type {{ inserts: Insert[], deletes: Delete[] }} */ (JSON.parse(patch))
    const { inserts, deletes } = filterChanges(this._version, json.inserts, json.deletes)

    // We need to apply incoming inserts in a certain order for correctness. To
    // maintain our tree invariants, parents must be applied before children.
    // And to be able to split inserts that we already have part of, inserts
    // from the same site must be applied in increasing clock order. Instead of
    // sorting the inserts so that parents come before children, we instead
    // apply incoming inserts using multiple passes.
    //
    // Deletes must be applied after inserts so that they don't affect the
    // clock values used for partially-applied insert checks and because
    // splitting existing inserts when integrating a delete is implemented but
    // splitting an integrated insert by existing deletes is not implemented.

    // Apply new inserts in increasing clock order
    inserts.sort((a, b) => a.id.clock - b.id.clock)

    // Apply new inserts such that parents come before children
    while (inserts.length) {
      let lengthAfterFilter = 0
      for (const insert of inserts) {
        if (insert.parent !== null && (this._version[insert.parent.site] ?? -1) < insert.parent.clock) {
          inserts[lengthAfterFilter++] = insert // Integrate this insert later if its parent hasn't been integrated yet
        } else {
          includeInVersion(version, insert.id.site, lastClock(insert))
          this._integrateInsert(insert) // Otherwise, integrate this insert now
        }
      }
      if (lengthAfterFilter === inserts.length) throw 'Detected an infinite loop'
      inserts.length = lengthAfterFilter
    }

    // Apply new deletes in an arbitrary order
    for (const del of deletes) {
      for (const site in del.version) includeInVersion(version, site, del.version[site])
      this._integrateDelete(del)
    }
  }

  /**
   * Maps from an index of a character in the string this document currently
   * represents into an index of an insert in this document's internal store.
   * Since each insert may represent multiple characters, the returned offset
   * will be non-zero if the index points inside of an insert (which means the
   * insert needs to be split).
   *
   * @param {number} textIndex
   * @returns {{ insertIndex: number, offset: number }}
   */
  _textIndexToInsertIndex(textIndex) {
    for (let i = 0; i < this._inserts.length; i++) {
      const insert = this._inserts[i]
      if (this._isDeleted(insert.id)) continue
      else if (textIndex < insert.content.length) return { insertIndex: i, offset: textIndex }
      else textIndex -= insert.content.length
    }
    return { insertIndex: this._inserts.length, offset: 0 }
  }

  /**
   * Integrate a new insert into this document's insert storage. Makes sure to
   * put it in the correct place and to also uphold any relevant invariants.
   * Note that the given object may be mutated during the integration.
   *
   * @param {Insert} newInsert
   */
  _integrateInsert(newInsert) {
    includeInVersion(this._version, newInsert.id.site, lastClock(newInsert))

    // Potentially split the parent insert if our parent is in the middle
    let indexOfFirstChild = 0
    if (newInsert.parent !== null) {
      const id = newInsert.parent, insertIndex = this._inserts.findIndex(insert =>
        insert.id.site === id.site && id.clock >= insert.id.clock && id.clock <= lastClock(insert))
      this._splitInsertIfNecessary(insertIndex, id.clock - this._inserts[insertIndex].id.clock + 1)
      indexOfFirstChild = insertIndex + 1
    }

    // Splice at the correct index within this parent's children
    const spliceIndex = this._findSpliceIndex(indexOfFirstChild, newInsert)
    this._inserts.splice(spliceIndex, 0, newInsert)
    this._tryToMergeInsertWithPrevious(spliceIndex)
  }

  /**
   * If the given offset lies in the middle of the referenced insert, split
   * that insert at the given offset.
   *
   * @param {number} insertIndex
   * @param {number} offset
   * @returns {boolean}
   */
  _splitInsertIfNecessary(insertIndex, offset) {
    if (offset <= 0) return false
    const insert = this._inserts[insertIndex]
    if (insert.id.clock + offset > lastClock(insert)) return false
    this._inserts.splice(insertIndex + 1, 0, remainingInsertAfterClock(insert, insert.id.clock + offset - 1))
    insert.content = insert.content.slice(0, offset)
    return true
  }

  /**
   * If the given insert can be merged with the insert before it, merge the
   * insert. This is only done if the merged insert would be equivalent to the
   * original two unmerged inserts.
   *
   * @param {number} i
   * @returns {boolean}
   */
  _tryToMergeInsertWithPrevious(i) {
    if (i > 0) {
      // Validate the insert
      const insert = this._inserts[i]
      if (insert.parent !== null && insert.id.site === insert.parent.site && insert.id.clock === insert.parent.clock + 1) {
        // Validate the insert before
        const insertBefore = this._inserts[i - 1]
        if (
          insert.id.site === insertBefore.id.site && insert.id.clock === lastClock(insertBefore) + 1 &&
          insert.counter === insertBefore.counter && this._isDeleted(insert.id) === this._isDeleted(insertBefore.id)
        ) {
          // Validate the insert after
          const insertAfter = i + 1 < this._inserts.length ? this._inserts[i + 1] : null
          if (insertAfter === null || !isSameIdentifier(insert.parent, insertAfter.parent) || !childrenWithSameParentAreInOrder(insert, insertAfter)) {
            insertBefore.content += insert.content
            this._inserts.splice(i, 1)
            return true
          }
        }
      }
    }
    return false
  }

  /**
   * This determines the index to insert the new insert at that maintains the
   * following invariants:
   *
   *   1. Children are always sorted after parents
   *   2. Children with greater counters come first
   *   3. Children with equal counters but greater sites come first
   *
   * @param {number} index The index immediately after the new insert's parent
   * @param {Insert} newInsert The new insert to be inserted
   * @returns {number}
   */
  _findSpliceIndex(index, newInsert) {
    const haveSeen = /** @type {Set<string>} */ (new Set)
    const newParentKey = newInsert.parent && `${newInsert.parent.site} ${newInsert.parent.clock}`
    for (; index < this._inserts.length; index++) {
      const insert = this._inserts[index]
      const parentKey = insert.parent && `${insert.parent.site} ${insert.parent.clock}`
      if (parentKey === newParentKey) {
        if (childrenWithSameParentAreInOrder(newInsert, insert)) break // Stop if we come before this sibling
      } else {
        if (parentKey === null || !haveSeen.has(parentKey)) break // Stop if we left our parent's subtree
      }
      haveSeen.add(`${insert.id.site} ${lastClock(insert)}`) // Add the clock for the end of this insert
    }
    return index
  }

  /**
   * Returns true if the given identifier has been marked as deleted. Deletes
   * are permanent but are kept around (called "tombstones") so that we are
   * still able to determine the order of incoming changes from other sites
   * that may have used those deleted inserts as parents.
   *
   * @param {Identifier} id
   * @returns {boolean}
   */
  _isDeleted(id) {
    return this._deletes.some(({ site, start, end }) => id.site === site && id.clock >= start && id.clock < end)
  }

  /**
   * Integreate the changes represented by the given delete into the internal
   * ranged delete set representation. Note that the given object may be
   * mutated during the integration.
   *
   * @param {Delete} newDelete
   */
  _integrateDelete(newDelete) {
    for (const site in newDelete.version) includeInVersion(this._version, site, newDelete.version[site])

    // Merge deletes from the same site together if they touch and/or overlap
    let lengthAfterFilter = 0
    for (const oldDelete of this._deletes) {
      if (oldDelete.site === newDelete.site && oldDelete.end >= newDelete.start && newDelete.end >= oldDelete.start) {
        for (const site in oldDelete.version) newDelete.version[site] = Math.max(newDelete.version[site] ?? -1, oldDelete.version[site])
        newDelete.start = Math.min(newDelete.start, oldDelete.start)
        newDelete.end = Math.max(newDelete.end, oldDelete.end)
      } else {
        this._deletes[lengthAfterFilter++] = oldDelete
      }
    }
    this._deletes.length = lengthAfterFilter
    this._deletes.push(newDelete)

    // Split overlapping inserts as necessary
    for (let i = 0; i < this._inserts.length; i++) {
      const insert = this._inserts[i]
      if (insert.id.site !== newDelete.site) continue // Skip inserts from other sites
      let start = insert.id.clock
      const end = lastClock(insert) + 1
      if (end <= newDelete.start || start >= newDelete.end) continue // Skip if it doesn't overlap
      if (this._splitInsertIfNecessary(i, newDelete.start - start)) i++ // Split at the start
      if (this._splitInsertIfNecessary(i, newDelete.end - this._inserts[i].id.clock)) i++ // Split at the end
    }

    // Merge touching inserts as necessary
    for (let i = 0; i < this._inserts.length; i++) {
      const insert = this._inserts[i]
      if (insert.id.site !== newDelete.site) continue // Skip inserts from other sites
      let start = insert.id.clock
      const end = lastClock(insert) + 1
      if (end < newDelete.start || start > newDelete.end) continue // Skip if it doesn't touch
      if (this._tryToMergeInsertWithPrevious(i)) i--
    }
  }
}

/**
 * When two inserts have the same parent, the one with the greatest counter
 * comes first. If they have the same counter, the one with the greatest site
 * comes first. This order is unique because no single site will generate the
 * same counter twice for the same parent.
 *
 * We must order the greater counter first because we increment the counter to
 * insert before a conflicting character. The site ordering is arbitrary as
 * long as it's consistent. Site ordering only matters for concurrent inserts
 * in the same location.
 *
 * @param {Insert} before
 * @param {Insert} after
 * @returns {boolean}
 */
function childrenWithSameParentAreInOrder(before, after) {
  return before.counter > after.counter || (before.counter === after.counter && before.id.site < after.id.site)
}

/**
 * An insert always represents at least one clock value, but may represent
 * multiple clock values if multiple inserts have been merged together.
 *
 * @param {Insert} insert
 * @returns {number}
 */
function lastClock(insert) {
  return insert.id.clock + insert.content.length - 1
}

/**
 * Invariant: The state vector always has the latest known clock value for each
 * given site.
 *
 * @param {StateVector} version
 * @param {string} site
 * @param {number} clock
 */
function includeInVersion(version, site, clock) {
  version[site] = Math.max(version[site] ?? -1, clock)
}

/**
 * @param {Identifier | null} a
 * @param {Identifier | null} b
 * @returns {boolean}
 */
function isSameIdentifier(a, b) {
  return (a === null && b === null) || (a !== null && b !== null && a.site === b.site && a.clock === b.clock)
}

/**
 * In certain editing scenarios, we can be set a change that we already have a
 * part of. Consider the following:
 *
 *   1. Site A inserts "x" and sends a patch with "x" to sites B and C
 *   2. Site A inserts "y" and sends a patch with "y" to site B
 *   3. Site B sends a patch with "xy" to site C
 *
 * Site B doesn't know that site C has "x" already because site C hasn't sent
 * anything to site B yet (possibly due to network lag), so site B sends both
 * "x" and "y". But site C already has "x" so it has to apply the remainder of
 * the change "xy" that it doesn't have, which is "y".
 *
 * @param {Insert} insert
 * @param {number} clock
 * @returns {Insert}
 */
function remainingInsertAfterClock(insert, clock) {
  return {
    id: { site: insert.id.site, clock: clock + 1 },
    parent: { site: insert.id.site, clock },
    counter: insert.counter,
    content: insert.content.slice(clock + 1 - insert.id.clock),
  }
}

/**
 * Returns all inserts and deletes that are not part of the given version. This
 * may involve removing the leading part of an insert if the given version
 * already has the leading part.
 *
 * @param {StateVector} version
 * @param {readonly Insert[]} allInserts
 * @param {readonly Delete[]} allDeletes
 * @returns {{ inserts: Insert[], deletes: Delete[] }}
 */
function filterChanges(version, allInserts, allDeletes) {
  const inserts = /** @type {Insert[]} */ ([])
  const deletes = /** @type {Delete[]} */ ([])

  // Filter inserts
  for (let insert of allInserts) {
    const clock = version[insert.id.site] ?? -1
    if (clock >= lastClock(insert)) continue // Already have all of it
    if (clock >= insert.id.clock) insert = remainingInsertAfterClock(insert, clock) // Already have part of it
    inserts.push(insert)
  }

  // Filter deletes
  for (const del of allDeletes) {
    for (const site in del.version) {
      if ((version[site] ?? -1) >= del.version[site]) continue // Already have it
      deletes.push(del)
      break
    }
  }

  return { inserts, deletes }
}

// Expose the reference implementation to the presentation demo.
window.CRDTDoc = Doc;
