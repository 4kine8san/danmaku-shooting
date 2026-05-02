'use strict';
const { contextBridge } = require('electron');
const fs = require('fs');
const path = require('path');

contextBridge.exposeInMainWorld('electronAPI', {
  readConfig: () => {
    const configPath = path.join(__dirname, 'config.json');
    try {
      const raw = fs.readFileSync(configPath, 'utf-8');
      return JSON.parse(raw);
    } catch (e) {
      console.warn('config.json の読み込みに失敗しました。デフォルト設定を使用します。', e);
      return null;
    }
  },
});
