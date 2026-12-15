const fs = require('fs');
let content = fs.readFileSync('src/components/views/StudentPortalView.jsx', 'utf8');

const oldTr = `                        <span className={\`font-semibold px-2.5 py-1 rounded-md text-xs border \${
                          Number(res.note) >= 14 ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                          Number(res.note) >= 10 ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-rose-50 text-rose-700 border-rose-100'
                        }\`}>`;

const newTr = `                        <span className={\`font-semibold px-2.5 py-1 rounded-md text-xs border \${
                          Number(res.note) >= 14 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          Number(res.note) >= 10 ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }\`}>`;

content = content.replace(oldTr, newTr);

content = content.replace(
  'Aucune note disponible pour le moment.',
  'Pas de résultats'
);

fs.writeFileSync('src/components/views/StudentPortalView.jsx', content);
