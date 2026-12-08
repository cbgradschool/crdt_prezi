# Your Turn

*Speaker script · About 45 seconds, followed by Q&A.*

**[Let the server-shutdown question sit for a moment.]**

“If every server behind your app shut down tomorrow, would the app still work?”

“That's a useful test of whether we really control our own work.”

**[Point to the project suggestion and library links.]**

“Start small: a shared grocery list or a class-notes app. Try Automerge or Yjs. Make it work offline first, then add synchronization.”

“If you want a deeper project, look at growing edit histories, changing data formats across offline devices, or helping users understand what's synced and what hasn't.”

**[Pause before the closing statement.]**

“By changing how we represent data, we can change how distributed computers need to communicate—and who owns the result.”

**[Open Q&A.]**

“What would change if our shared structure were a to-do list, a spreadsheet, or a filesystem?”

## Presenter notes

- The shutdown test paraphrases the [Ink & Switch local-first essay](https://www.inkandswitch.com/essay/local-first/); it is not a direct quotation.
- Starting points: [Automerge](https://automerge.org/) and [Yjs](https://yjs.dev/).
- Libraries reduce merge implementation work, but the app still needs persistence, transport, security, and a coherent user experience.
