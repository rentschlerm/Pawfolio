// Some third-party Expo modules ship an "android.publication" block without a "version",
// which newer Expo autolinking rejects. Remove those incomplete blocks after install.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'node_modules');
const dirs = [];
for (const name of fs.existsSync(root) ? fs.readdirSync(root) : []) {
  if (name.startsWith('@')) {
    for (const sub of fs.readdirSync(path.join(root, name))) dirs.push(path.join(root, name, sub));
  } else dirs.push(path.join(root, name));
}

for (const dir of dirs) {
  const file = path.join(dir, 'expo-module.config.json');
  if (!fs.existsSync(file)) continue;
  try {
    const cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
    const fix = (o) => {
      if (!o || typeof o !== 'object') return false;
      let changed = false;
      if (o.publication && !o.publication.version) {
        delete o.publication;
        changed = true;
      }
      if (Array.isArray(o.projects)) o.projects.forEach((p) => (changed = fix(p) || changed));
      return changed;
    };
    if (fix(cfg.android)) {
      fs.writeFileSync(file, JSON.stringify(cfg, null, 2));
      console.log('[fix-expo-modules] patched', path.relative(root, file));
    }
  } catch (e) {
    console.warn('[fix-expo-modules] skipped', file, e.message);
  }
}
