import fs from 'fs';
import path from 'path';

function walkDir(dir: string, callback: (filePath: string) => void) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      walkDir(dirPath, callback);
    } else {
      callback(dirPath);
    }
  });
}

function processFiles() {
  walkDir('./src', (filePath) => {
    if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;
    
    let content = fs.readFileSync(filePath, 'utf-8');
    let original = content;

    // Remove harsh borders and unify to glassmorphic UI
    content = content.replace(/bg-slate-900 border border-slate-800/g, 'bg-slate-900/40 backdrop-blur-xl border border-slate-800/60 shadow-xl');
    content = content.replace(/bg-slate-900\/50 p-4 rounded-2xl border border-slate-800/g, 'bg-slate-900/40 backdrop-blur-xl border border-slate-800/60 shadow-xl rounded-2xl p-4');
    
    // Unify bottom nav padding/margins
    content = content.replace(/bg-slate-950\/80 backdrop-blur-md border-t border-slate-800\/80/g, 'bg-slate-950/80 backdrop-blur-xl border-t border-slate-800/50 shadow-[0_-10px_40px_rgba(0,0,0,0.3)]');
    
    // Tab bars inside views (like CardDeck)
    content = content.replace(/bg-slate-900 rounded-xl border border-slate-800/g, 'bg-slate-900/50 backdrop-blur-md rounded-2xl border border-slate-800/50 p-1.5 shadow-inner');
    
    // Replace old indigo buttons
    content = content.replace(/bg-indigo-600/g, 'bg-indigo-500');
    content = content.replace(/hover:bg-indigo-700/g, 'hover:bg-indigo-400');
    
    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log(`Updated ${filePath}`);
    }
  });
}

processFiles();
