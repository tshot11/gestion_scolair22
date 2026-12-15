const fs = require('fs');
let content = fs.readFileSync('src/components/views/StudentPortalView.jsx', 'utf8');

const oldTableBadges = `                        <span className={\`px-2.5 py-1 rounded-md text-xs font-semibold border \${
                          pt.statut === 'present' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          pt.statut === 'retard' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          'bg-rose-50 text-rose-700 border-rose-200'
                        }\`}>`;

const newTableBadges = `                        <span className={\`px-2.5 py-1 rounded-md text-xs font-semibold border \${
                          pt.statut === 'present' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          pt.statut === 'retard' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                          'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }\`}>`;

content = content.replace(oldTableBadges, newTableBadges);
fs.writeFileSync('src/components/views/StudentPortalView.jsx', content);
