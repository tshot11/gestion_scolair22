const fs = require('fs');
let content = fs.readFileSync('src/components/views/StudentPortalView.jsx', 'utf8');

const oldMoy = `    const moy = coeff > 0 ? (pts / coeff).toFixed(1) : '0.0';
    const pct = coeff > 0 ? ((pts / (coeff * 20)) * 100).toFixed(1) : '0.0';
    let men = 'Distinction (Bien)';
    if (Number(pct) >= 80) men = 'Élite (Très Bien)';
    else if (Number(pct) >= 70) men = 'Distinction (Bien)';
    else if (Number(pct) >= 60) men = 'Satisfaction (Assez Bien)';
    else if (Number(pct) >= 50) men = 'Passable (Ajourné)';
    else men = 'Insuffisant';`;

const newMoy = `    const moy = coeff > 0 ? (pts / coeff).toFixed(1) : '0';
    const pct = coeff > 0 ? ((pts / (coeff * 20)) * 100).toFixed(1) : '0';
    let men = '-';
    if (coeff > 0) {
      if (Number(pct) >= 80) men = 'Élite (Très Bien)';
      else if (Number(pct) >= 70) men = 'Distinction (Bien)';
      else if (Number(pct) >= 60) men = 'Satisfaction (Assez Bien)';
      else if (Number(pct) >= 50) men = 'Passable (Ajourné)';
      else men = 'Insuffisant';
    }`;

content = content.replace(oldMoy, newMoy);

// Remove "Exemplaire" in the card if 0 incidents?
// In the card: {incidents.length === 0 ? 'Exemplaire' : \`\${incidents.length} Sanction(s)\`}
// The user doesn't mind "Exemplaire" if they actually have 0 sanctions (since incidents are real).
// But for attendanceStats.rate, it's now 0% if no data.

fs.writeFileSync('src/components/views/StudentPortalView.jsx', content);
