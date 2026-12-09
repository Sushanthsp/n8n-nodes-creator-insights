const fs = require('node:fs');
const path = require('node:path');

const pairs = [
  ['nodes/CreatorInsights/creatorInsights.svg', 'dist/nodes/CreatorInsights/creatorInsights.svg'],
  ['nodes/CreatorInsights/creatorInsights.png', 'dist/nodes/CreatorInsights/creatorInsights.png'],
  ['credentials/creatorInsights.svg', 'dist/credentials/creatorInsights.svg'],
];

for (const [srcRel, destRel] of pairs) {
  const src = path.join(__dirname, '..', srcRel);
  const dest = path.join(__dirname, '..', destRel);
  if (fs.existsSync(src)) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}
