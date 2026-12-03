const {app, BrowserWindow, session} = require('electron');
const path = require('node:path');
const {fileURLToPath} = require('node:url');

const gameDirectory = path.join(__dirname, 'game');

function isGamePage(url) {
  try {
    const relative = path.relative(gameDirectory, fileURLToPath(url));
    return relative !== '' && !path.isAbsolute(relative) && !relative.startsWith('..' + path.sep) && relative !== '..';
  } catch {
    return false;
  }
}

function openGame() {
  const window = new BrowserWindow({
    title: 'PokéSurvivor Offline',
    width: 1280,
    height: 800,
    minWidth: 680,
    minHeight: 450,
    backgroundColor: '#171625',
    autoHideMenuBar: true,
    icon: path.join(gameDirectory, 'assets', 'icons', 'icon-512.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  window.webContents.setWindowOpenHandler(({url}) => (
    isGamePage(url) ? {action: 'allow'} : {action: 'deny'}
  ));
  window.webContents.on('will-navigate', (event, url) => {
    if (!isGamePage(url)) event.preventDefault();
  });
  window.loadFile(path.join(gameDirectory, 'index.html'));
}

app.whenReady().then(() => {
  session.defaultSession.webRequest.onBeforeRequest(
    {urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*']},
    (_details, callback) => callback({cancel: true})
  );
  openGame();
});

app.on('window-all-closed', () => app.quit());
