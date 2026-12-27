import {btn, disabled, esc, icon, options, showSheet} from './ui.mjs'
import {schedule} from './signal.mjs'
import {same, isReserved} from './physics.mjs'
import {paths, recordWitness} from './witness.mjs'

export function witnessButton(w, d) {
  if (w.level !== 7) return ''
  return btn('witness', icon('compass') + 'Send a tracer', 'secondary full',
    disabled(d.events.at(-1)?.kind === 'seal'))
}

const ports = ['left', 'far', 'right', 'near']
const location = p => [146 + 20 * p[0], 90 + 20 * p[2]]

// A fixed local plan, after the launch only. The trail is reconstructed from
// actual contact points. The hidden surface and the measuring tool are absent.
function diagram({points, port}) {
  const trail = points.map(location)
  const [[x, y]] = trail
  const [u, v] = trail.at(-1)
  const [a, b] = trail[1]
  const turn = points.length === 3
  return `<svg width="100%" height="166" viewBox="0 0 292 184" aria-hidden="true">
    <rect x="86" y="30" width="120" height="120" rx="4" fill="var(--night)" stroke="var(--border)"/>
    <path d="M86 90h120M146 30v120" stroke="var(--border)" stroke-dasharray="3 4"/>
    <g fill="var(--grey)" font-size="14" text-anchor="middle">
      <text x="146" y="17">Far</text><text x="146" y="174">Near</text>
      <text x="55" y="95">Left</text><text x="242" y="95">Right</text>
    </g>
    <polyline points="${trail.map(p => p.join(',')).join(' ')}" stroke="var(--mint)" stroke-width="2" fill="none"/>
    <circle cx="${x}" cy="${y}" r="5" fill="var(--night)" stroke="var(--mint)" stroke-width="2"/>
    ${turn ? `<circle cx="${a}" cy="${b}" r="3.5" fill="var(--paper)"/>` : ''}
    <path d="M${u} ${v-7}l7 7-7 7-7-7z" fill="var(--gold)"/>
  </svg>
  <p><strong>Reached the ${esc(port)} side</strong> · ${turn ? 'One turn' : 'Straight through'}</p>`
}

export function openWitness(w, d, {audio, mask = false, save} = {}) {
  if (w.level !== 7 || d.events.at(-1)?.kind === 'seal') return
  const events = d.events.flatMap((e, i) =>
    e.outcome && !isReserved(w, e.v) ? [{i, v: e.v}] : [])
  if (!events.length) return
  const current = events.find(e => same(e.v, d.v)) ?? events.at(-1)
  let masked = Boolean(mask && w.sense !== 'sight' && audio?.ready())
  showSheet('After the tool leaves', `
    <p>Send a tracer across a recorded site. Try the same path on an untouched copy and a measured one. Can you change where the tracer lands?</p>
    <label class="stack">Recording<select id="tracer-event"></select></label>
    <label class="stack">Launch path<select id="tracer-path">
      ${options(Object.entries(paths).map(([id, p]) => [id, p.title]), 'left')}
    </select></label>
    <div id="tracer-sound">
      <div class="two">
        <button type="button" class="compact" id="tracer-listen">Hear setup</button>
        <button type="button" class="compact" id="tracer-raw">Show paths</button>
      </div>
      <p class="hint">Count the arrival clicks. One means left, two far, three right and four near.</p>
    </div>
    <button type="button" id="tracer-launch" class="primary full">Send tracer ${icon('arrow')}</button>
    <div id="tracer-report" aria-live="polite"></div>
    <div id="tracer-log" class="tape"></div>
    ${btn('close', 'Return to investigation', 'secondary full')}`)
  const sheet = document.getElementById('sheet')
  const find = key => sheet.querySelector('#tracer-' + key)
  const event = find('event'), path = find('path'), log = find('log'), report = find('report')
  let last, frame, listening = false

  function choices(selected) {
    event.innerHTML = options(events.map(({i, v}) => {
      if (masked && w.sense === 'sound') return [i, 'Recording ' + (i + 1)]
      const place = '#' + (i + 1) + ' · X ' + v[0] + ' Y ' + v[1] + ' Z ' + v[2]
      return [i, masked ? place : place + ' · ' + (v[3] === 0 ? 'Untouched' : 'H ' + v[3])]
    }), selected)
    find('sound').hidden = !masked
  }
  function history() {
    log.innerHTML = (d.witnesses ?? []).map((shot, index) =>
      `<button type="button" class="replay" data-shot="${index}">
        <span><small>Recording ${shot.event + 1} · ${esc(paths[shot.path].title)}</small>
        <strong>${masked ? 'Listen again' : 'Reached the ' + esc(shot.port) + ' side'}</strong></span>
        ${icon('loop', 16)}</button>`).reverse().join('')
  }
  function stop() {
    cancelAnimationFrame(frame)
    if (listening) audio.cancel()
    listening = false
  }
  function showTrace() {
    stop()
    masked = false
    choices(event.value)
    history()
    report.innerHTML = last ? diagram(last) : '<p class="hint">The recording now shows its measurements.</p>'
  }
  function play(hits) {
    stop()
    const clock = audio?.ready() && audio.start(hits, 0, 1)
    if (!clock) return showTrace()
    listening = true
    function check() {
      if (!sheet.open || !sheet.contains(report)) return stop()
      const t = clock()
      if (t == null) return showTrace()
      if (t < hits.at(-1).at + .03) frame = requestAnimationFrame(check)
    }
    frame = requestAnimationFrame(check)
  }
  function send() {
    stop()
    try {
      const count = d.witnesses?.length ?? 0
      last = recordWitness(w, d, +event.value, path.value)
      if (d.witnesses.length !== count) save?.()
      if (masked) {
        report.innerHTML = '<p class="hint">Listen for the arrival.</p>'
        play(Array.from({length: ports.indexOf(last.port) + 1}, (_, i) =>
          ({at: .08 + .063 * i, channel: 7, rough: false, pan: 0})))
      } else report.innerHTML = diagram(last)
      history()
    } catch (error) {
      report.textContent = error.message
    }
  }
  event.onchange = path.onchange = () => {
    stop()
    last = null
    report.textContent = ''
  }
  find('launch').onclick = send
  find('listen').onclick = () => play(schedule(w, d.events[+event.value].v, null))
  find('raw').onclick = () => {
    showTrace()
    find('launch').focus({preventScroll: true})
  }
  log.onclick = e => {
    const button = e.target.closest('[data-shot]')
    if (!button) return
    const shot = d.witnesses[+button.dataset.shot]
    event.value = shot.event
    path.value = shot.path
    send()
    find('launch').focus()
  }
  sheet.addEventListener('close', stop, {once: true})
  choices(current.i)
  history()
}
