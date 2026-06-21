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
