'use strict';
const { spawn } = require('child_process');
const path = require('path');

// ELECTRON_RUN_AS_NODE=1 causes electron to run as plain node without browser/GUI.
// Explicitly remove it so the game launches properly.
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

const electronBin = path.join(__dirname, 'node_modules', 'electron', 'dist', 'electron.exe');
const child = spawn(electronBin, [__dirname], {
  stdio: 'inherit',
  env,
  windowsHide: false,
});

child.on('close', (code) => process.exit(code ?? 0));
child.on('error', (err) => {
  console.error(err);
  process.exit(1);
});
