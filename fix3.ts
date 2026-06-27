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

    // 1. Change slate to neutral/zinc (darker, less blue)
    content = content.replace(/slate-/g, 'zinc-');
    
    // 2. Change indigo to purple (matching the bright violet accent in the image)
    content = content.replace(/indigo-/g, 'purple-');
    
    // 3. Remove glassmorphism, use solid dark neumorphic-like cards
    content = content.replace(/bg-zinc-900\/40 backdrop-blur-xl border border-zinc-800\/60 shadow-xl rounded-2xl/g, 'bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none');
    content = content.replace(/bg-zinc-900\/40 backdrop-blur-xl border border-zinc-800\/60 shadow-xl/g, 'bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none');
    
    // 4. Update the main background
    content = content.replace(/bg-zinc-950/g, 'bg-[#0f0f0f]');
    
    // 5. Update bottom nav and headers
    content = content.replace(/bg-\[\#0f0f0f\]\/80 backdrop-blur-xl border-t border-zinc-800\/50 shadow-\[0_-10px_40px_rgba\(0,0,0,0\.3\)\]/g, 'bg-[#1a1a1a] shadow-[0_-4px_20px_rgba(0,0,0,0.5)] border-none');
    
    // 6. Update inputs and inner elements
    content = content.replace(/bg-zinc-950\/50 border border-zinc-800\/60 rounded-xl/g, 'bg-[#0f0f0f] rounded-2xl border-none shadow-inner');
    content = content.replace(/bg-\[\#0f0f0f\]\/50/g, 'bg-[#0f0f0f]');
    
    // 7. Make buttons more rounded
    content = content.replace(/rounded-xl/g, 'rounded-2xl');
    content = content.replace(/rounded-lg/g, 'rounded-xl');

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log(`Updated ${filePath}`);
    }
  });
}

processFiles();
