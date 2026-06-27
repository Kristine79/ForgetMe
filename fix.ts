import fs from 'fs';
import path from 'path';

function walkDir(dir: string, callback: (filePath: string) => void) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? 
      walkDir(dirPath, callback) : 
      callback(path.join(dir, f));
  });
}

function processFiles() {
  walkDir('./src/components', (filePath) => {
    if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;
    
    let content = fs.readFileSync(filePath, 'utf-8');
    let original = content;

    // Remove invalid slate-850 and slate-750
    content = content.replace(/bg-slate-850/g, 'bg-slate-800/80');
    content = content.replace(/border-slate-850/g, 'border-slate-800');
    content = content.replace(/bg-slate-750/g, 'bg-slate-700/80');
    content = content.replace(/border-slate-750/g, 'border-slate-700');
    
    // Unify cards: bg-slate-900 border border-slate-800 rounded-2xl
    // Replace with: bg-slate-900/40 backdrop-blur-xl border border-slate-800/60 shadow-2xl rounded-3xl
    // Actually rounded-3xl might be too big, let's use rounded-2xl or rounded-[1.25rem] (standard 2xl is 1rem)
    content = content.replace(/bg-slate-900 border border-slate-800 rounded-2xl p-([0-9]+)/g, 'bg-slate-900/40 backdrop-blur-xl border border-slate-800/60 shadow-xl rounded-2xl p-$1');
    content = content.replace(/bg-slate-900 border border-slate-800 rounded-2xl/g, 'bg-slate-900/40 backdrop-blur-xl border border-slate-800/60 shadow-xl rounded-2xl');

    // Make main inputs nicer
    content = content.replace(/bg-slate-800\/80 border border-slate-800 rounded-lg text-white/g, 'bg-slate-950/50 border border-slate-800/60 rounded-xl text-slate-200 transition-colors');
    content = content.replace(/bg-slate-800\/80 border border-slate-800 rounded-lg focus:outline-none focus:border-(indigo|emerald)-500/g, 'bg-slate-950/50 border border-slate-800/60 rounded-xl focus:outline-none focus:border-$1-500/50 focus:bg-slate-900/80 transition-colors');

    // Buttons UI unification
    // For primary buttons:
    content = content.replace(/px-([0-9]+) py-([0-9]+) bg-(indigo|emerald|blue)-500 hover:bg-\2-600/g, 'px-$1 py-$2 bg-$2-500 hover:bg-$2-400 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-$2-500/20');
    
    // Smaller tweaks for UI 2026:
    // A bit of spacing
    content = content.replace(/text-lg font-bold/g, 'text-xl font-bold tracking-tight');

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log(`Updated ${filePath}`);
    }
  });

  // App.tsx
  let appPath = './src/App.tsx';
  if (fs.existsSync(appPath)) {
    let content = fs.readFileSync(appPath, 'utf-8');
    let original = content;
    content = content.replace(/bg-slate-900 z-\[100\] border-r border-slate-800\/80 shadow-2xl/g, 'bg-slate-900/80 backdrop-blur-2xl z-[100] border-r border-slate-800/60 shadow-2xl');
    if (content !== original) {
      fs.writeFileSync(appPath, content, 'utf-8');
      console.log(`Updated App.tsx`);
    }
  }
}

processFiles();
