# Live Demo

*First-pass speaker script · About 75 seconds. Skip scenario two if running behind.*

## Before the talk

- Open https://madebyevan.com/algos/crdt-text-buffer/ and scroll to the interactive demo.
- Check that editing and the network pause control work on the presentation machine.
- Keep this presentation open in another tab. The slide's launch link opens a new tab.
- Prepare a short recording as a fallback. If the external page fails, the two-peer demo on the problem slide is another option. No recording is included in the project yet.

## Script

**[Open the demo. Point to the four peers.]**

“We've seen the rules. Now let's try edits we haven't rehearsed.”

“These are four simulated peers inside one browser. Each has its own copy of the document.”

**[Let the peers synchronize, then pause the network.]**

“Give me two short words.”

**[Type one word in each of two peers, at the same position in their shared starting text.]**

“Both edits happened locally. Before I reconnect: what do you think all four copies will show?”

**[Take a prediction. Resume the network and wait for delivery.]**

“They agree. The edits have identities and a consistent ordering rule, so every peer can reconstruct the same text.”

### Optional second scenario

**[Start from synchronized text containing a word everyone can see. Pause again.]**

“Now I'll delete this word here—and type new characters inside that same word over here.”

**[Delete the original word in one peer. Insert inside it in another.]**

“Will those new characters disappear too?”

**[Pause for predictions, then resume the network.]**

“No. The delete names the original characters. It doesn't name the new ones. The deleted identities remain as parents, so the new characters still have a place.”

### Transition

**[Return to the presentation's Live Demo slide, then advance.]**

“We got agreement without asking permission before each edit. But those identities and deleted records take space. What does that cost?”
