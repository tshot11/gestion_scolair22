const fs = require('fs');
let content = fs.readFileSync('src/components/views/BulletinView.jsx', 'utf8');

// Replace Evaluation Comportementale block
const evalOld = `<strong className="text-blue-400 print:text-black font-bold">Très Bonne (TB)</strong>
              </div>
              <div className="flex justify-between">
                <span>Conduite :</span>
                <strong className="text-blue-400 print:text-black font-bold">Exemplaire (A)</strong>
              </div>
              <div className="flex justify-between">
                <span>Assiduité :</span>
                <strong className="text-white print:text-black font-bold">98% de présence</strong>`;

const evalNew = `<strong className="text-blue-400 print:text-black font-bold"> - </strong>
              </div>
              <div className="flex justify-between">
                <span>Conduite :</span>
                <strong className="text-blue-400 print:text-black font-bold"> - </strong>
              </div>
              <div className="flex justify-between">
                <span>Assiduité :</span>
                <strong className="text-white print:text-black font-bold"> - </strong>`;

content = content.replace(evalOld, evalNew);

// What if the student has no results? The table body would be empty. Let's add a "Pas de résultats" message.
const tableBody = `<tbody>
              {(eleve.resultats || []).map((res) => {`;

const tableBodyNew = `<tbody>
              {(eleve.resultats || []).length === 0 && (
                 <tr><td colSpan="10" className="text-center py-6 text-blue-300/50 italic">Pas de résultats.</td></tr>
              )}
              {(eleve.resultats || []).map((res) => {`;

content = content.replace(tableBody, tableBodyNew);

fs.writeFileSync('src/components/views/BulletinView.jsx', content);
console.log("Patched BulletinView");
