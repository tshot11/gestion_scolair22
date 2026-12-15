const fs = require('fs');

// 1. MobileHeader.jsx
let mobileContent = fs.readFileSync('src/components/layout/MobileHeader.jsx', 'utf8');
mobileContent = mobileContent.replace(
  /<span className="text-emerald-400 font-semibold truncate text-\[11px\]">\s*\{currentUser\?\.role \|\| "Préfet des Études"\}\s*<\/span>/,
  `{currentUser ? (
    <span className="flex items-center gap-1.5 truncate">
      <span className="w-4 h-4 rounded-full bg-blue-500/20 border border-blue-500/30 text-blue-300 flex items-center justify-center font-bold text-[8px] uppercase shrink-0">
        {currentUser.nom?.[0] || 'U'}
      </span>
      <span className="text-white font-bold truncate text-[11px]">
        {currentUser.nom}
      </span>
      <span className="text-emerald-400 font-semibold truncate text-[10px]">
        ({currentUser.role})
      </span>
    </span>
  ) : (
    <span className="text-emerald-400 font-semibold truncate text-[11px]">Préfet des Études</span>
  )}`
);
fs.writeFileSync('src/components/layout/MobileHeader.jsx', mobileContent);

// 2. DesktopNavbar.jsx
let desktopContent = fs.readFileSync('src/components/layout/DesktopNavbar.jsx', 'utf8');
desktopContent = desktopContent.replace(
  /<span className="text-emerald-400 font-semibold">\s*\{currentUser\.role\}\s*<\/span>/,
  `<span className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-500/30 text-blue-300 flex items-center justify-center font-bold text-[10px] uppercase shrink-0">
                    {currentUser.nom?.[0] || 'U'}
                  </span>
                  <span className="text-white font-bold text-xs">{currentUser.nom}</span>
                  <span className="text-emerald-400 font-semibold text-xs">({currentUser.role})</span>
                </span>`
);
fs.writeFileSync('src/components/layout/DesktopNavbar.jsx', desktopContent);

// 3. StudentPortalView.jsx - Fix attendanceStats
let portalContent = fs.readFileSync('src/components/views/StudentPortalView.jsx', 'utf8');
portalContent = portalContent.replace(
  `    const total = pointages.length;
    const presents = pointages.filter((p) => p.statut === 'present').length || (total - 3);
    const absences = pointages.filter((p) => p.statut === 'absent').length || 2;
    const retards = pointages.filter((p) => p.statut === 'retard').length || 1;
    const excuses = pointages.filter((p) => p.statut === 'absent' && p.motif).length || 1;
    const nonExcuses = absences - excuses > 0 ? absences - excuses : 1;
    const rate = Math.round((presents / total) * 100);`,
  `    const total = pointages.length;
    const presents = pointages.filter((p) => p.statut === 'present').length;
    const absences = pointages.filter((p) => p.statut === 'absent').length;
    const retards = pointages.filter((p) => p.statut === 'retard').length;
    const excuses = pointages.filter((p) => p.statut === 'absent' && p.motif).length;
    const nonExcuses = Math.max(0, absences - excuses);
    const rate = total > 0 ? Math.round((presents / total) * 100) : 0;`
);

// 4. StudentPortalView.jsx - Replace header block
// Let's use string replace for the whole header block to be precise.
// Wait, I can just find the start and end of the block.
