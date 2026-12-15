const fs = require('fs');
let content = fs.readFileSync('src/components/views/VideoConferenceView.jsx', 'utf8');
content = content.replace(
  `{true && (`,
  `{canCreate && (`
);
// Also let's check for multiple `)}` before Join Card
content = content.replace(
  `        )}
        )}
        {/* Join Card`,
  `        )}
        {/* Join Card`
);
fs.writeFileSync('src/components/views/VideoConferenceView.jsx', content);
