/* ---- Things you're likely to change ---- */
const CONTACT_EMAIL = ''; // Add the company address at launch.

const BARS = [ // Source: dream-machines.eu/blog/pi05-fine-tuning
  { label: '21 ordinary hours of recordings', v: 76 },
  { label: 'The same, plus 1 careful hour', v: 90, top: true },
];

// Sample report. Made-up numbers, labeled that way on the page.
const RESULTS = [
  { name: 'Placed correctly', lab: 'placed correctly', at: null, note: 'The part sat flat in its pocket and the gripper let go cleanly.' },
  { name: 'Tilted in the pocket', lab: 'tilted in the pocket', at: [12, 13, 47, 48, 81], note: 'Four of the five came in back-to-back pairs, so the tray had probably shifted. Clamping it may help as much as more training.' },
  { name: 'Dropped', lab: 'dropped', at: [29, 66, 67], note: 'All three were oily parts. Worth testing a different fingertip before recording more.' },
  { name: 'Picked up two', lab: 'picked up two parts', at: [90], note: 'Two parts were touching in the bin. Rare here, but it would need a check before the next step.' },
];

// Our own simulation results. Scores: company/engineering/robot-learning.
const SIMS = [
  { tab: 'Pack a new kit', file: 'sim-kit', n: 101, of: 'of 112 items placed', was: 'Before new training: 37 of 112', alt: 'Simulated robot arm packing four items into a divided box.',
    note: 'Four new items, each into its own slot. It learned from 17 minutes of recordings, then 192 corrected picks. All four landed in 23 of 28 kits.' },
  { tab: 'Load a tray', file: 'sim-tray', n: 92, of: 'of 112 parts placed', was: 'Before new training: 0 of 112', alt: 'Simulated robot arm setting small parts into fitted pockets.',
    note: 'Small parts into fitted pockets. It learned from 19 minutes of recordings, then 161 corrected parts. Only 14 of 28 trays came out fully right, so this one needs more work.' },
  { tab: 'Add a skill', file: 'sim-skill', n: 86, of: 'of 104 steps done', was: 'Before new training: 0 of 104', alt: 'Simulated robot arm closing the lid of a small machine and pressing its start button.',
    note: 'Close a lid, then press start, from 7 minutes of recordings. The machine moved up to 5 cm between runs. When it moved 2 cm or less, an ordinary fixed program did nearly as well, and we would tell you to use that. Loading the part is scripted.' },
];

// ok: good sign. warn: needs a closer look. stop: not yet.
const QUESTIONS = [
  { id: 'job', q: 'What do you have in mind?', o: [
    ['New work for an arm we own', 'ok', 'Using an arm you own avoids the biggest purchase.'],
    ['Loading parts into trays', 'ok', 'Tray loading has a clear pass or fail, so it is easy to score.'],
    ['Packing kits', 'ok', 'Changing kits are hard to handle with a fixed machine.'],
    ['Something else', 'warn', 'We would need to see the task before saying more.']] },
  { id: 'weight', q: 'How heavy is the heaviest item?', o: [
    ['Under 2 lb', 'ok', 'Light items suit small arms.'],
    ['2 to 7 lb', 'warn', 'Heavier items need a bigger arm, which changes the cost.'],
    ['Over 7 lb', 'stop', 'Heavy items need more safety work than we take on first.']] },
  { id: 'shape', q: 'What are most items like?', o: [
    ['Rigid', 'ok', 'Rigid items are the easiest to grip the same way twice.'],
    ['Soft', 'warn', 'Soft items shift in the gripper and need more recordings.'],
    ['Tangled or stuck together', 'stop', 'Tangled items are still hard for robots to separate.']] },
  { id: 'shifts', q: 'How many shifts do this work?', o: [
    ['One', 'warn', 'On one shift, the robot has to be fast to pay for itself.'],
    ['Two', 'ok', 'Two shifts give a slower robot time to pay for itself.'],
    ['Three', 'ok', 'Three shifts give the robot the most time to pay for itself.']] },
  { id: 'check', q: 'Would a mistake be caught before it matters?', o: [
    ['Yes, always', 'ok', 'Your check catches misses while the robot is learning.'],
    ['Sometimes', 'warn', 'We would want a check on every piece.'],
    ['No', 'warn', 'You would need a check in place before a robot does this.']] },
];
const START = { job: 0, weight: 0, shape: 0, shifts: 1, check: 0 };

/* ---- Page code ---- */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

const film = $('#film'), pause = $('#pause');
$('#film source').addEventListener('error', () => pause.hidden = true);
const label = () => pause.textContent = film.paused ? 'Play film' : 'Pause film';
film.addEventListener('play', label); film.addEventListener('pause', label);
pause.addEventListener('click', () => film.paused ? film.play() : film.pause());
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { film.autoplay = false; film.pause(); label(); }

const watchHero = new IntersectionObserver(([e]) => $('#nav').classList.toggle('on', !e.isIntersecting), { rootMargin: '-68px 0px 0px' });
watchHero.observe($('.hero'));
$$('#sheet a').forEach(a => a.addEventListener('click', () => $('#sheet').hidePopover()));

$('#bars').innerHTML = BARS.map(b => `<div role="listitem" class="bar${b.top ? ' top-bar' : ''}"><span>${b.label}</span><b>${b.v}%</b><i style="--v:${b.v}%"></i></div>`).join('');

const missed = new Map(RESULTS.flatMap((r, k) => (r.at || []).map(n => [n, k])));
$('#grid').innerHTML = Array.from({ length: 100 }, (_, i) => `<i data-k="${missed.get(i) || 0}"${missed.has(i) ? ' class="m"' : ''}></i>`).join('');
const count = k => RESULTS[k].at ? RESULTS[k].at.length : 100 - missed.size;
$('#keys').innerHTML = RESULTS.map((r, k) => `<button id="key-${k}" aria-pressed="false"><span>${r.name}</span><span>${count(k)}</span></button>`).join('');
let picked = 0;
function show(k, on) {
  picked = on ? k : 0; const g = $('#grid'); g.classList.toggle('pick', on && k > 0);
  g.querySelectorAll('i').forEach(i => i.classList.toggle('hit', +i.dataset.k === k));
  $$('#keys button').forEach((b, i) => b.setAttribute('aria-pressed', i === picked));
  $('#big').textContent = count(picked); $('#biglab').textContent = RESULTS[picked].lab; $('#note').textContent = RESULTS[picked].note;
}
$$('#keys button').forEach((b, k) => b.addEventListener('click', () => show(k, k !== picked)));
show(0, true);

$('#simkeys').innerHTML = SIMS.map((m, k) => `<button id="sim-${k}" aria-pressed="false">${m.tab}</button>`).join('');
const simFilm = $('#simfilm'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let simSeen = false;
const simPlay = () => { if (simSeen && !calm) simFilm.play().catch(() => {}); };
function pickSim(k) {
  const m = SIMS[k];
  $$('#simkeys button').forEach((b, i) => b.setAttribute('aria-pressed', i === k));
  $('#simn').textContent = m.n; $('#simof').textContent = m.of; $('#simwas').textContent = m.was; $('#simnote').textContent = m.note;
  simFilm.poster = `img/${m.file}.jpg`; simFilm.src = `img/${m.file}.mp4`; simFilm.setAttribute('aria-label', m.alt); simPlay();
}
$$('#simkeys button').forEach((b, k) => b.addEventListener('click', () => pickSim(k)));
pickSim(0);
new IntersectionObserver(([e]) => { simSeen = e.isIntersecting; if (simSeen) simPlay(); else simFilm.pause(); }, { threshold: .35 }).observe(simFilm);

$('#form').innerHTML = QUESTIONS.map(q => `<fieldset><legend>${q.q}</legend><div class="opts">${q.o.map((o, i) => `<label><input type="radio" id="${q.id}-${i}" name="${q.id}" value="${i}"${START[q.id] === i ? ' checked' : ''}><span>${o[0]}</span></label>`).join('')}</div></fieldset>`).join('');
let summary = '';
function judge() {
  const a = QUESTIONS.map(q => ({ q, o: q.o[+$(`input[name=${q.id}]:checked`).value] })), n = k => a.filter(x => x.o[1] === k).length;
  const [title, why] = n('stop') ? ['Probably not yet', "Part of this is still hard for today's robots. A simpler task may be a better start."]
    : n('warn') > 1 ? ['Worth a talk', 'It could work, but a few points need an answer before anyone records anything.']
    : ['Good candidate', 'This looks like the kind of task a task check is made for.'];
  $('#res').textContent = title; $('#why').textContent = why;
  $('#reasons').innerHTML = [...a].sort((x, y) => ['stop', 'warn', 'ok'].indexOf(x.o[1]) - ['stop', 'warn', 'ok'].indexOf(y.o[1])).map(({ o }) => `<li>${o[1] === 'ok' ? '' : `<b>${o[1] === 'stop' ? 'Blocker' : 'Look closer'}</b>`}${o[2]}</li>`).join('');
  summary = `Robot task summary\n${a.map(({ q, o }) => `${q.q} ${o[0]}`).join('\n')}\nRough guide: ${title}`;
}
$('#form').addEventListener('change', judge); $('#form').addEventListener('submit', e => e.preventDefault()); judge();
$('#contact').textContent = CONTACT_EMAIL ? `A rough guide. Paste it into an email to ${CONTACT_EMAIL}.` : 'A rough guide. Your answers stay on this page. Our contact address goes here at launch.';
$('#copy').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(summary); b.textContent = 'Copied'; } catch { b.textContent = "Couldn't copy"; }
  setTimeout(() => b.textContent = 'Copy my summary', 1800);
});
}
