const fs = require('fs');
let content = fs.readFileSync('src/components/views/StudentPortalView.jsx', 'utf8');

// Replace the dashboard tab content entirely
const oldDashboardStart = `{activeTab === 'dashboard' && (`;
const dashboardRegex = /\{activeTab === 'dashboard' && \(\s*<div className="space-y-6 sm:space-y-8">[\s\S]*?(?=\{activeTab === 'profile' && \()/;

const newDashboard = `{activeTab === 'dashboard' && (
          <div className="flex flex-col items-center justify-center py-12 px-4 space-y-6">
            <div className="w-32 h-32 rounded-full border-4 border-[#12305A] shadow-xl overflow-hidden bg-[#12305A]/60 flex items-center justify-center text-blue-300">
              {eleve?.photo ? (
                <img src={eleve.photo} alt={eleve.nom} className="w-full h-full object-cover" />
              ) : (
                <User className="w-16 h-16 opacity-50" />
              )}
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Bienvenue, {eleve?.prenom} {eleve?.nom}
              </h2>
              <p className="text-blue-300/70 text-sm max-w-md mx-auto">
                Accédez à toutes vos informations scolaires via les onglets ci-dessus.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 w-full max-w-lg mt-8">
              <button 
                onClick={() => setActiveTab('online_classes')}
                className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 transition-all flex flex-col items-center justify-center gap-3 group"
              >
                <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                  <Video className="w-6 h-6" />
                </div>
                <span className="text-sm font-semibold text-indigo-100">Cours en Direct</span>
              </button>
              
              <button 
                onClick={() => setActiveTab('notes')}
                className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all flex flex-col items-center justify-center gap-3 group"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                  <Award className="w-6 h-6" />
                </div>
                <span className="text-sm font-semibold text-emerald-100">Mes Notes</span>
              </button>
            </div>
          </div>
        )}
        
        `;

content = content.replace(dashboardRegex, newDashboard);

fs.writeFileSync('src/components/views/StudentPortalView.jsx', content);
