let state = null;

async function init() {
  state = await window.api.getState();
  render();

  window.api.onStateUpdated((newState) => {
    state = newState;
    render();
  });
}

function render() {
  const { settings, today } = state;
  const percent = Math.min((today.total / settings.dailyGoal) * 100, 100);
  const position = settings.position;

  const app = document.getElementById('app');
  app.className = position;

  if (position === 'left' || position === 'right') {
    renderVertical(settings, today, percent);
  } else {
    renderHorizontal(settings, today, percent);
  }
}

function renderVertical(settings, today, percent) {
  const buttonsEl = document.getElementById('buttons');
  buttonsEl.innerHTML = settings.presets.map(amount =>
    `<button class="btn-water" onclick="addWater(${amount})">+${amount}</button>`
  ).join('');

  document.getElementById('current').textContent = today.total;
  document.getElementById('goal').textContent = settings.dailyGoal;

  const fill = document.getElementById('water-fill');
  fill.style.height = percent + '%';
  fill.classList.toggle('complete', percent >= 100);

  // ペースライン
  renderPaceLine(settings, percent);
}

function renderPaceLine(settings, currentPercent) {
  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  const start = settings.startHour || 8;
  const end = settings.endHour || 20;

  let pacePercent = 0;
  if (currentHour >= end) {
    pacePercent = 100;
  } else if (currentHour > start) {
    pacePercent = ((currentHour - start) / (end - start)) * 100;
  }

  let paceLine = document.getElementById('pace-line');
  if (!paceLine) {
    paceLine = document.createElement('div');
    paceLine.id = 'pace-line';
    paceLine.className = 'pace-line';
    document.querySelector('.water-bar-vertical').appendChild(paceLine);
  }

  paceLine.style.bottom = pacePercent + '%';
  // 順調かどうかで色を変える
  if (currentPercent >= pacePercent) {
    paceLine.classList.remove('behind');
    paceLine.classList.add('on-track');
  } else {
    paceLine.classList.remove('on-track');
    paceLine.classList.add('behind');
  }
}

function renderHorizontal(settings, today, percent) {
  const buttonsEl = document.getElementById('buttons-h');
  buttonsEl.innerHTML = settings.presets.map(amount =>
    `<button class="btn-water" onclick="addWater(${amount})">+${amount}mL</button>`
  ).join('');

  document.getElementById('current-h').textContent = today.total;
  document.getElementById('goal-h').textContent = settings.dailyGoal;

  const fill = document.getElementById('water-fill-h');
  fill.style.width = percent + '%';
  fill.classList.toggle('complete', percent >= 100);
}

async function addWater(amount) {
  state = await window.api.addWater(amount);
  render();
}

window.addWater = addWater;
init();
