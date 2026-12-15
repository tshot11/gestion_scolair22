const fs = require('fs');
let content = fs.readFileSync('src/components/views/StudentPortalView.jsx', 'utf8');
if (content.startsWith('totalCoeff: coeff || 0')) {
  content = content.replace('totalCoeff: coeff || 0', '');
}
// I also need to properly replace totalCoeff: coeff || 12
content = content.replace(/totalCoeff: coeff \|\| 12/, 'totalCoeff: coeff || 0');
fs.writeFileSync('src/components/views/StudentPortalView.jsx', content);
console.log("Fixed.");
