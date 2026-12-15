const fs = require('fs');
let content = fs.readFileSync('src/components/views/VideoConferenceView.jsx', 'utf8');
content = content.replace(/\s*\)\}\s*\)\}\s*\{\/\* Join Card \(Active Meetings\) \*\/\}/g, `
        )}
        {/* Join Card (Active Meetings) */}`);
fs.writeFileSync('src/components/views/VideoConferenceView.jsx', content);
