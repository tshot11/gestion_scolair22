const fs = require('fs');
let content = fs.readFileSync('src/components/views/VideoConferenceView.jsx', 'utf8');
content = content.replace(
  `        )}
        )}
        {/* Join Card (Active Meetings) */}`,
  `        )}
        {/* Join Card (Active Meetings) */}`
);
fs.writeFileSync('src/components/views/VideoConferenceView.jsx', content);
