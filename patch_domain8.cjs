const fs = require('fs');

// 1. MobileHeader.jsx
let mobileContent = fs.readFileSync('src/components/layout/MobileHeader.jsx', 'utf8');
mobileContent = mobileContent.replace(
  /<span className="w-4 h-4 rounded-full bg-blue-500\/20 border border-blue-500\/30 text-blue-300 flex items-center justify-center font-bold text-\[8px\] uppercase shrink-0">\s*\{currentUser\.nom\?\.\[0\] \|\| 'U'\}\s*<\/span>/,
  `<div className="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0 overflow-hidden text-blue-300">
        {currentUser?.photo ? <img src={currentUser.photo} className="w-full h-full object-cover" alt="Profile" /> : <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>}
      </div>`
);
fs.writeFileSync('src/components/layout/MobileHeader.jsx', mobileContent);

// 2. DesktopNavbar.jsx
let desktopContent = fs.readFileSync('src/components/layout/DesktopNavbar.jsx', 'utf8');
desktopContent = desktopContent.replace(
  /<span className="w-5 h-5 rounded-full bg-blue-500\/20 border border-blue-500\/30 text-blue-300 flex items-center justify-center font-bold text-\[10px\] uppercase shrink-0">\s*\{currentUser\.nom\?\.\[0\] \|\| 'U'\}\s*<\/span>/,
  `<div className="w-6 h-6 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0 overflow-hidden text-blue-300">
                    {currentUser?.photo ? <img src={currentUser.photo} className="w-full h-full object-cover" alt="Profile" /> : <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>}
                  </div>`
);
fs.writeFileSync('src/components/layout/DesktopNavbar.jsx', desktopContent);

