const fs = require('fs');
let content = fs.readFileSync('src/components/views/StudentPortalView.jsx', 'utf8');

const oldHeader = `        {/* ========================================================================= */}
        {/* HEADER / PROFIL ELEVE                                                     */}
        {/* ========================================================================= */}
        <div className="bg-[#12305A]/45 border border-[#94C5FF]/15 p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col lg:flex-row items-center lg:items-start justify-between gap-6 relative">
          
          {/* Left: Avatar + Info */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 text-center sm:text-left z-10 w-full lg:w-auto">
            <div className="relative group shrink-0">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#12305A]/60 border border-[#94C5FF]/15 flex items-center justify-center shadow-sm overflow-hidden text-blue-300/50">
                {eleve?.photo ? (
                  <img src={eleve.photo} alt={eleve.nom} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl sm:text-4xl font-bold text-blue-300/70">
                    {eleve?.nom?.[0] || 'E'}{eleve?.prenom?.[0] || ''}
                  </span>
                )}
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {eleve?.nom} {eleve?.postnom || ''} {eleve?.prenom}
                </h1>
                <div className="text-sm font-medium text-blue-300/70 mt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span>{classe?.nom || 'Classe non assignée'}</span>
                  {opt && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                      <span>Option {opt.nom}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-blue-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  Matricule : {eleve?.matricule || 'En attente'}
                </span>
                <span className="bg-[#12305A]/60 text-blue-200 px-3 py-1 rounded-lg text-xs font-semibold border border-[#94C5FF]/15">
                  Année : {data?.ecoleConfig?.annee_courante || '2026-2027'}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Quick Actions */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 w-full sm:w-auto shrink-0 z-10">
            <button
              onClick={() => {
                if (eleve?.id) setSelectedEleveId(eleve.id);
                setCurrentView('bulletin');
              }}
              className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <Award className="w-4 h-4" /> Bulletin Officiel
            </button>
            <button
              onClick={() => setActiveTab('online_classes')}
              className="w-full sm:w-auto px-5 py-2.5 bg-[#12305A]/45 hover:bg-[#0B1736] text-blue-100 border border-[#94C5FF]/15 rounded-xl text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <Video className="w-4 h-4 text-emerald-600" /> Cours en Direct
            </button>
          </div>
        </div>`;

const newHeader = `        {/* ========================================================================= */}
        {/* SMALL HEADER / PROFIL ELEVE                                               */}
        {/* ========================================================================= */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#12305A]/30 p-4 rounded-2xl border border-[#94C5FF]/15">
          <div>
             <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Mon Espace Élève</h1>
             <p className="text-xs text-blue-300/70">{classe?.nom || 'Classe non assignée'} • Matricule: {eleve?.matricule || 'En attente'}</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => {
                if (eleve?.id) setSelectedEleveId(eleve.id);
                setCurrentView('bulletin');
              }}
              className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <Award className="w-4 h-4" /> Bulletin
            </button>
            <button
              onClick={() => setActiveTab('online_classes')}
              className="flex-1 sm:flex-none px-4 py-2 bg-[#12305A]/45 hover:bg-[#0B1736] text-blue-100 border border-[#94C5FF]/15 rounded-xl text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <Video className="w-4 h-4 text-emerald-600" /> Cours en Direct
            </button>
          </div>
        </div>`;

content = content.replace(oldHeader, newHeader);

// Fixing Attendance boxes (cases blanches)
const oldAttendance = `            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-[#0B1736] border border-[#94C5FF]/10 flex flex-col justify-between">
                <span className="text-blue-300/70 text-xs font-medium block mb-2">Séances Totales</span>
                <span className="text-2xl font-bold text-white">{attendanceStats.total}</span>
              </div>
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100 flex flex-col justify-between">
                <span className="text-emerald-700 text-xs font-medium block mb-2">Présences</span>
                <span className="text-2xl font-bold text-emerald-700">{attendanceStats.presents}</span>
              </div>
              <div className="p-5 rounded-2xl bg-rose-50 border border-rose-100 flex flex-col justify-between">
                <span className="text-rose-700 text-xs font-medium block mb-2">Absences</span>
                <span className="text-2xl font-bold text-rose-700">{attendanceStats.absences}</span>
              </div>
              <div className="p-5 rounded-2xl bg-amber-50 border border-amber-100 flex flex-col justify-between">
                <span className="text-amber-700 text-xs font-medium block mb-2">Retards</span>
                <span className="text-2xl font-bold text-amber-700">{attendanceStats.retards}</span>
              </div>
            </div>`;

const newAttendance = `            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-[#0B1736] border border-[#94C5FF]/15 flex flex-col justify-between shadow-sm">
                <span className="text-blue-300/70 text-[11px] font-semibold block mb-1">Séances Totales</span>
                <span className="text-xl font-bold text-white">{attendanceStats.total}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col justify-between shadow-sm">
                <span className="text-emerald-400 text-[11px] font-semibold block mb-1">Présences</span>
                <span className="text-xl font-bold text-emerald-300">{attendanceStats.presents}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 flex flex-col justify-between shadow-sm">
                <span className="text-rose-400 text-[11px] font-semibold block mb-1">Absences</span>
                <span className="text-xl font-bold text-rose-300">{attendanceStats.absences}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex flex-col justify-between shadow-sm">
                <span className="text-amber-400 text-[11px] font-semibold block mb-1">Retards</span>
                <span className="text-xl font-bold text-amber-300">{attendanceStats.retards}</span>
              </div>
            </div>`;

content = content.replace(oldAttendance, newAttendance);

fs.writeFileSync('src/components/views/StudentPortalView.jsx', content);
