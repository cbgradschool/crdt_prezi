(() => {
  const demo = document.querySelector('[data-crdt-demo]')
  if (!demo) return

  const editors = [...demo.querySelectorAll('[data-peer-editor]')]
  const status = demo.querySelector('[data-network-status]')
  const toggle = demo.querySelector('[data-network-toggle]')
  const activity = demo.querySelector('[data-network-activity]')
  const guessInput = demo.querySelector('[data-guess-input]')
  const checkGuess = demo.querySelector('[data-check-guess]')
  const guessResult = demo.querySelector('[data-guess-result]')
  const docs = [new CRDTDoc('A'), new CRDTDoc('B')]
  const outbound = [[{}, {}], [{}, {}]]
  const inbound = [[{}, {}], [{}, {}]]
  const lastText = ['', '']
  let networkOn = true
  let pending = []

  const render = (index) => {
    const text = docs[index].text
    editors[index].value = text
    lastText[index] = text
  }

  const updateStatus = () => {
    status.textContent = networkOn ? 'NETWORK ON' : 'NETWORK OFFLINE'
    status.dataset.online = networkOn
    toggle.textContent = networkOn ? 'Pause network' : 'Reconnect peers'
    activity.textContent = networkOn
      ? 'Updates travel between peers with simulated delay.'
      : 'Updates stay local until the network returns.'
  }

  const deliver = (from, to) => {
    const patch = docs[from].generatePatch(outbound[from][to])
    if (!patch) return
    const packet = { from, to, patch }
    if (!networkOn) {
      pending.push(packet)
      return
    }
    window.setTimeout(() => {
      docs[to].applyPatch(packet.patch, inbound[to][from])
      render(to)
    }, 280)
  }

  const sync = () => {
    deliver(0, 1)
    deliver(1, 0)
  }

  const mergedPreview = () => {
    const merged = new CRDTDoc('preview')
    merged.applyPatch(docs[0].generatePatch({}) || JSON.stringify({ inserts: [], deletes: [] }), {})
    merged.applyPatch(docs[1].generatePatch({}) || JSON.stringify({ inserts: [], deletes: [] }), {})
    return merged.text
  }

  const applyTextChange = (index, nextText) => {
    const previous = lastText[index]
    let start = 0
    while (start < previous.length && start < nextText.length && previous[start] === nextText[start]) start++

    let previousEnd = previous.length
    let nextEnd = nextText.length
    while (previousEnd > start && nextEnd > start && previous[previousEnd - 1] === nextText[nextEnd - 1]) {
      previousEnd--
      nextEnd--
    }

    if (previousEnd > start) docs[index].delete(start, previousEnd - start)
    if (nextEnd > start) docs[index].insert(start, nextText.slice(start, nextEnd))
    render(index)
    sync()
  }

  editors.forEach((editor, index) => {
    editor.addEventListener('input', () => applyTextChange(index, editor.value))
    editor.addEventListener('focus', () => editor.closest('.crdt-peer').classList.add('is-active'))
    editor.addEventListener('blur', () => editor.closest('.crdt-peer').classList.remove('is-active'))
  })

  checkGuess.addEventListener('click', () => {
    const guess = guessInput.value.trim()
    if (!guess) {
      guessResult.textContent = 'Enter a guess first.'
      return
    }
    guessResult.textContent = guess === mergedPreview()
      ? 'Correct. Reconnect when you are ready.'
      : 'Not quite. Try another guess.'
  })

  toggle.addEventListener('click', () => {
    networkOn = !networkOn
    if (networkOn) {
      const queued = pending
      pending = []
      queued.forEach(packet => {
        window.setTimeout(() => {
          docs[packet.to].applyPatch(packet.patch, inbound[packet.to][packet.from])
          render(packet.to)
        }, 280)
      })
      sync()
      window.setTimeout(() => {
        guessResult.textContent = `Merged value: ${docs[0].text}`
      }, 420)
    }
    updateStatus()
  })

  updateStatus()
  render(0)
  render(1)
})()
