const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getState: () => ipcRenderer.invoke('get-state'),
  addWater: (amount) => ipcRenderer.invoke('add-water', amount),
  updateSettings: (settings) => ipcRenderer.invoke('update-settings', settings),
  onStateUpdated: (callback) => ipcRenderer.on('state-updated', (_, state) => callback(state))
});
