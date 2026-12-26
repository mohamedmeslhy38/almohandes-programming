import fs from 'node:fs';
const need=['student.js','examplus.js','adminplus.js','ai-strict.js','theme.css','student.css'];
for(const f of need){if(!fs.existsSync(f))throw new Error('missing '+f)}
const idx=fs.readFileSync('index.html','utf8');
for(const f of need)if(!idx.includes(f))throw new Error('index missing '+f);
const ai=fs.readFileSync('ai-strict.js','utf8');
if(!ai.includes('خارج'))throw new Error('strict refusal missing');
console.log('developments checks ok');
