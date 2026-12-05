# Visual language

## Core idea

The presentation should make one idea visible:

> Independent replicas can make local changes and still converge.

Every visual should reinforce the movement from **separate** to **shared**.

## Tone

- Technical, calm, and curious
- More like a carefully instrumented lab than a futuristic dashboard
- Friendly enough for an undergraduate audience
- Precise without looking formal or academic
- Editorial and confident, inspired by the sparse presentation style of [TypeSafe](https://typesafe.ai/)

## Reference influence: TypeSafe

Use the reference for visual grammar, not content:

- Near-black canvas with large, high-contrast type
- Sparse slides with one strong claim at a time
- Oversized metrics and short declarative phrases
- Monospace/code texture as a supporting layer
- Bright color used rarely, to signal an important state change
- Visual rhythm created by scale and whitespace rather than many components

For this presentation, the equivalent of TypeSafe's bold metric is the convergence moment: `CAT → CHAT`, `CAT → COAT`, then a shared deterministic result. The deck should feel more like an editorial product launch than a conventional classroom slideshow, while retaining enough labels and structure to teach the data structure clearly.

## Palette

| Role | Color | Use |
| --- | --- | --- |
| Canvas | `#101820` | Main background |
| Surface | `#17252D` | Cards, code panels, diagram surfaces |
| Text | `#F3F6F4` | Primary text |
| Muted | `#9AA9A7` | Supporting text and annotations |
| Line | `#304148` | Connections, borders, axes |
| Replica A | `#67D5C5` | Local edits from replica A |
| Replica B | `#FFB86B` | Local edits from replica B |
| Convergence | `#F3F6F4` | Shared or merged state |
| Tombstone | `#687875` | Deleted metadata; use opacity, not red |

Teal and orange are reserved for the two replicas. Do not use them as generic decoration.

## Typography

- **Headings:** Inter, semibold; sentence case; no all-caps titles
- **Body:** Inter, regular; short lines and generous line height
- **Data and code:** system monospace (`SFMono-Regular`, Consolas, monospace)
- **Labels:** small uppercase text with tracking, used sparingly

Use large type for the one idea on a slide. Use monospace only when showing IDs, operations, states, or code.

## Layout

The deck follows the four CRAP principles of graphic design:

- **Contrast:** one dominant claim per slide; large headlines contrast with quiet metadata and muted annotations.
- **Repetition:** reuse the same spacing rhythm, replica colors, monospace labels, border treatments, and diagram vocabulary.
- **Alignment:** title, subtitle, diagrams, and supporting text should share intentional edges or baselines.
- **Proximity:** related text stays grouped; unrelated context, source notes, and metadata get visible separation.

Practical rules:

- 16:9 canvas with generous margins
- Left-align explanatory content
- Use a strong top-left eyebrow for section context
- Keep one dominant visual or claim per slide
- Prefer two meaningful columns over dense grids
- Use cards only when they represent separate replicas, states, or stages
- Keep diagrams on a shared baseline so movement is easy to follow

## Diagram language

Use a small vocabulary of shapes:

- **Rounded rectangle:** replica, document, or state
- **Circle:** operation or event
- **Solid line:** parent or causal relationship
- **Dotted line:** delayed network delivery
- **Monospace chip:** stable ID or operation label
- **Faded element:** tombstone or hidden metadata
- **Merge marker:** a simple `+`, arrow, or joining line; avoid complex cloud icons

Diagrams should be built from a few large shapes, not illustrative clip art. If a diagram cannot be understood from its labels and connections, simplify it.

## Motion

Motion should explain delivery and convergence:

1. Local edit appears immediately in the replica's color.
2. Update travels along a line or pauses as a delayed fragment.
3. The merged result settles into the shared color.

Use short fades and horizontal movement. Avoid spins, bouncing, decorative particles, and continuous animation. Motion must still make sense in a static screenshot.

## Reusable visual motifs

- **Two replica cards:** teal A on the left, orange B on the right
- **Shared result:** centered, neutral, brighter than either input
- **Stable identity:** `site:clock` labels attached to characters
- **Tree / parent links:** thin lines with visible IDs at the nodes
- **Tombstone:** muted character remains in the structure but is crossed out or hidden from rendered text
- **Network gap:** a narrow dark channel between replicas with a dotted path

Reuse the two-replica motif at the opening, concurrent-edit explanation, demo, and local-first callback.

## Content rules

- One sentence or question should dominate each slide.
- Ask the audience to predict before showing the result.
- Prefer `CAT`, `CHAT`, `COAT`, and `ABC` over invented examples.
- Put implementation detail in speaker notes or backup slides.
- Never use color alone to communicate meaning; pair it with position, labels, or shape.

## Accessibility

- Maintain strong text/background contrast.
- Label Replica A and Replica B in addition to using color.
- Keep diagrams understandable when printed in grayscale.
- Avoid body text below 16pt.
- Keep animations optional and non-essential to understanding.
