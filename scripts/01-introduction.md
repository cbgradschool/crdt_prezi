# Introduction

*Speaker script · About 45 seconds.*

**[Show the title slide. Ask for a quick show of hands.]**

“Who has watched a cloud app spin because the Wi-Fi dropped?”

“And who has lost access to something because an app shut down or changed its terms?”

**[Pause briefly.]**

“Cloud apps give us collaboration. Files on our own devices give us control. Local-first software aims for both.”

“Today we'll look at a data structure that helps make that possible: a conflict-free replicated data type, or CRDT.”

“Our example is a shared text buffer. How can two computers independently edit the same document, then agree without coordinating every keystroke?”

**[Advance to The Problem.]**

“Let's start with two copies and one word.”

## Presenter notes

- The local-first framing comes from [Ink & Switch's 2019 essay](https://www.inkandswitch.com/essay/local-first/).
- Avoid listing the seven ideals here; return to them near the end.
- The goal is not to eliminate communication. It is to avoid needing coordination for every local edit.
