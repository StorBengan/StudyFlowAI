import fs from 'fs';
import path from 'path';

function checkMagicBytes(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(12);
    fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);
    const hex = buf.toString('hex');
    // Check for MP4 (ftyp), WebM/MKV (1a45dfa3), or MOV (moov)
    if (hex.includes('66747970') || hex.includes('1a45dfa3') || hex.includes('6d6f6f76')) {
      return true;
    }
  } catch(e) {}
  return false;
}

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  try {
    const list = fs.readdirSync(dir);
    for (const file of list) {
      const fullPath = path.join(dir, file);
      if (['node_modules', '.git', 'dist', 'proc', 'sys', 'dev', 'lib', 'lib64', 'bin', 'sbin', 'usr', 'var', 'etc', 'root', '.npm', '.cache'].includes(file)) continue;
      
      let stat;
      try {
        stat = fs.statSync(fullPath);
      } catch (e) {
        continue;
      }
      
      if (stat.isDirectory()) {
        walk(fullPath);
      } else {
        if (checkMagicBytes(fullPath)) {
          console.log('Found video file with magic bytes:', fullPath, stat.size);
        }
      }
    }
  } catch(e) {}
}

walk('/');
console.log('Scan complete.');
