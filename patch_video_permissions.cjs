const fs = require('fs');
let content = fs.readFileSync('src/components/views/VideoConferenceView.jsx', 'utf8');

// Define isStudent and isTeacher/isAdmin
content = content.replace(
  `const isParent = currentUser?.role_id === "parent" || currentUser?.role_id === "TUTEUR" || currentUser?.role === "TUTEUR" || currentUser?.role === "PARENT" || currentUser?.role_id === "eleve";`,
  `const isParent = currentUser?.role_id === "parent" || currentUser?.role_id === "TUTEUR" || currentUser?.role === "TUTEUR" || currentUser?.role === "PARENT";
  const isStudent = currentUser?.role === "ELEVE" || currentUser?.role_id === "eleve";
  const canCreate = !isParent && !isStudent;`
);

// Wrap the creation form
content = content.replace(
  `{/* Create Card */}`,
  `{/* Create Card */}
        {canCreate && (`
);

content = content.replace(
  `{/* Join Card (Active Meetings) */}`,
  `)}
        {/* Join Card (Active Meetings) */}`
);

// Wait, let's make sure there isn't a mismatched brace. The previous code was:
//         {/* Create Card */}
//         <div className="bg-[#12305A]/45 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 border border-[#94C5FF]/15 shadow-2xl relative overflow-hidden group hover:border-[#94C5FF]/30 transition-all flex flex-col h-full">
//           ...
//         </div>
//
//         {/* Join Card (Active Meetings) */}
// Let's replace exactly around this.

fs.writeFileSync('src/components/views/VideoConferenceView.jsx', content);
