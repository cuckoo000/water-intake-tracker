const { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const Store = require('electron-store');

const store = new Store({
  defaults: {
    settings: {
      position: 'left',
      dailyGoal: 2000,
      presets: [200, 350, 500],
      barThickness: 48,
      startHour: 8,
      endHour: 20
    },
    today: {
      date: new Date().toISOString().split('T')[0],
      total: 0,
      history: []
    }
  }
});

let mainWindow = null;
let tray = null;

function checkDayReset() {
  const today = new Date().toISOString().split('T')[0];
  const saved = store.get('today.date');
  if (saved !== today) {
    store.set('today', { date: today, total: 0, history: [] });
  }
}

function createWindow() {
  checkDayReset();

  const settings = store.get('settings');
  const primaryDisplay = screen.getPrimaryDisplay();
  const workArea = primaryDisplay.workArea;
  const thickness = settings.barThickness;

  let windowConfig = {
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    focusable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  };

  if (settings.position === 'left') {
    windowConfig.x = workArea.x;
    windowConfig.y = workArea.y;
    windowConfig.width = thickness + 60;
    windowConfig.height = workArea.height;
  } else if (settings.position === 'right') {
    windowConfig.x = workArea.x + workArea.width - thickness - 60;
    windowConfig.y = workArea.y;
    windowConfig.width = thickness + 60;
    windowConfig.height = workArea.height;
  } else {
    windowConfig.x = workArea.x;
    windowConfig.y = workArea.y + workArea.height - thickness - 50;
    windowConfig.width = workArea.width;
    windowConfig.height = thickness + 50;
  }

  mainWindow = new BrowserWindow(windowConfig);
  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  mainWindow.setIgnoreMouseEvents(false);

  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }
}

function createTray() {
  const icon = nativeImage.createFromBuffer(
    Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMklEQVQ4T2P8z8Dwn4EIwMjAwMBEjAamwQ2MoxuICAOikyHRXkAbL4xuIBwGRCdDWngBAOi0BAkfgjjzAAAAAElFTkSuQmCC', 'base64'),
    { width: 16, height: 16 }
  );

  tray = new Tray(icon);
  const contextMenu = Menu.buildFromTemplate([
    { label: '表示/非表示', click: () => {
      if (mainWindow.isVisible()) mainWindow.hide();
      else mainWindow.show();
    }},
    { type: 'separator' },
    { label: '位置: 左', type: 'radio', checked: store.get('settings.position') === 'left', click: () => changePosition('left') },
    { label: '位置: 右', type: 'radio', checked: store.get('settings.position') === 'right', click: () => changePosition('right') },
    { label: '位置: 下', type: 'radio', checked: store.get('settings.position') === 'bottom', click: () => changePosition('bottom') },
    { type: 'separator' },
    { label: 'リセット', click: () => {
      store.set('today', { date: new Date().toISOString().split('T')[0], total: 0, history: [] });
      mainWindow.webContents.send('state-updated', getState());
    }},
    { label: '終了', click: () => app.quit() }
  ]);
  tray.setToolTip('Water Intake Tracker');
  tray.setContextMenu(contextMenu);
}

function changePosition(pos) {
  store.set('settings.position', pos);
  mainWindow.close();
  createWindow();
}

function getState() {
  return {
    settings: store.get('settings'),
    today: store.get('today')
  };
}

ipcMain.handle('get-state', () => getState());

ipcMain.handle('add-water', (event, amount) => {
  checkDayReset();
  const today = store.get('today');
  today.total += amount;
  today.history.push({
    time: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
    amount
  });
  store.set('today', today);
  return getState();
});

ipcMain.handle('update-settings', (event, newSettings) => {
  store.set('settings', newSettings);
  mainWindow.close();
  createWindow();
  return getState();
});

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('window-all-closed', (e) => {
  e.preventDefault();
});
