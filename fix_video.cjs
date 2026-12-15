const fs = require('fs');
let content = fs.readFileSync('src/components/views/VideoConferenceView.jsx', 'utf8');
content = content.replace(
  `{true && (
          <div className="bg-[#12305A]/45 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 border border-[#94C5FF]/15 shadow-2xl relative overflow-hidden group hover:border-[#94C5FF]/30 transition-all">`,
  `{canCreate && (
          <div className="bg-[#12305A]/45 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 border border-[#94C5FF]/15 shadow-2xl relative overflow-hidden group hover:border-[#94C5FF]/30 transition-all">`
);

content = content.replace(
  `        )}
        )}
        {/* Join Card (Active Meetings) */}`,
  `        )}
        {/* Join Card (Active Meetings) */}`
);

// I might have injected {canCreate && (` twice? Let's just use string replace carefully.
