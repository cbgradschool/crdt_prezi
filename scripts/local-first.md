# Why This Matters: Local-First Software

*Speaker script · About 75 seconds.*

**[Point to the two laptops.]**

“Back to the opening: why should losing Wi-Fi stop us from editing our own work?”

“Local-first software treats the copy on your device as a real, usable document—not just a temporary cache of something a server owns.”

“The researchers at Ink & Switch described seven ideals for this kind of software. Let's connect three of them to what we just built.”

**[Point to No spinners.]**

“First, immediate response. Your edit happens locally; it doesn't wait for a server round trip.”

**[Point to Network optional.]**

“Second, the network is optional for local work. We paused delivery, but both people could keep typing.”

**[Point to Collaboration.]**

“Third, collaboration. When the connection returned, the copies could merge their independent edits.”

“Servers can still help with backup and relaying updates. They just don't need to approve every keystroke.”

**[Point to the remaining ideals.]**

“The bigger ambition is software that respects privacy, moves across devices, and keeps your work usable after a vendor disappears.”

“CRDTs don't guarantee those things. We still need secure storage, encryption, backups, and usable ways to keep and export our data.”

“But they give us a foundation: collaboration without giving up a working local copy.”

**[Advance.]**

“What would you build with that?”

## Presenter notes

- Source: Martin Kleppmann, Adam Wiggins, Peter van Hardenberg, and Mark McGranaghan, [Local-first software](https://www.inkandswitch.com/essay/local-first/), Ink & Switch, 2019.
- The seven slide labels paraphrase the essay. Do not read them all aloud.
- CRDTs handle merge semantics, not transport, permissions, encryption, persistence, or vendor-independent software availability.
- Ownership here means practical agency and control, not a claim about intellectual-property rights.
