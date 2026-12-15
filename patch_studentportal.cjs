const fs = require('fs');
let content = fs.readFileSync('src/components/views/StudentPortalView.jsx', 'utf8');

// Remove results mock fallback
content = content.replace(/const moy = coeff > 0 \? \(pts \/ coeff\)\.toFixed\(1\) : '15\.4';/, `const moy = coeff > 0 ? (pts / coeff).toFixed(1) : '0.0';`);
content = content.replace(/const pct = coeff > 0 \? \(\(pts \/ \(coeff \* 20\)\) \* 100\)\.toFixed\(1\) : '77\.0';/, `const pct = coeff > 0 ? ((pts / (coeff * 20)) * 100).toFixed(1) : '0.0';`);
content = content.replace(/totalCoeff: coeff || 12/, `totalCoeff: coeff || 0`);

// Remove attendance mock fallback
content = content.replace(/const total = pointages\.length > 0 \? pointages\.length : 90;/, `const total = pointages.length;`);
content = content.replace(/const pres = pointages\.filter\(\(p\) => p\.statut === 'present'\)\.length \|\| 81;/, `const pres = pointages.filter((p) => p.statut === 'present').length;`);
content = content.replace(/const abs = total - pres;/, `const abs = total - pres;`);
content = content.replace(/const rate = total > 0 \? \(\(pres \/ total\) \* 100\)\.toFixed\(0\) : '90';/, `const rate = total > 0 ? ((pres / total) * 100).toFixed(0) : '0';`);

// Remove onlineClasses mock
content = content.replace(/const onlineClasses = useMemo\(\(\) => \{[\s\S]*?\];\n  \}, \[classe\?\.nom\]\);/, `const onlineClasses = useMemo(() => {
    // Return real meetings
    const meetings = data?.activeMeetings || [];
    return meetings.map(m => ({
      id: m.id,
      titre: m.title || m.id,
      matiere: 'En ligne',
      professeur: 'Professeur',
      classe_nom: classe?.nom || '',
      statut: 'live'
    }));
  }, [data?.activeMeetings, classe?.nom]);`);

// Remove studentNotifications mock
content = content.replace(/const studentNotifications = useMemo\(\(\) => \{[\s\S]*?\];\n    \}\n    return list;\n  \}, \[data\?\.notifications\]\);/, `const studentNotifications = useMemo(() => {
    return data?.notifications || [];
  }, [data?.notifications]);`);

fs.writeFileSync('src/components/views/StudentPortalView.jsx', content);
console.log("Patched StudentPortalView.jsx");
