import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { GraduationCap } from "lucide-react";
import { PageHeader, Card, CardHeader, Select, Badge } from "../ui";

export function TimetableView() {
  const { data, currentUser } = useApp();

  let displayedClasses = data?.classes || [];
  if (currentUser?.role === "ENSEIGNANT") {
    const teacherRecord = (data?.enseignants || []).find(
      (t) => t.email === currentUser.email
    );
    if (teacherRecord) {
      displayedClasses = (data?.classes || []).filter(
        (c) =>
          c.prof_id === teacherRecord.id ||
          (data?.cours || []).some(
            (cours) =>
              cours.enseignant_id === teacherRecord.id &&
              (cours.classe_id === c.id || !cours.classe_id)
          )
      );
    } else {
      displayedClasses = [];
    }
  }

  const [selectedClassId, setSelectedClassId] = useState(
    displayedClasses.find((c) => c.id === 6)?.id || displayedClasses[0]?.id || 6
  );

  const classSchedules = (data?.horaires || []).filter(
    (h) => h.classe_id === selectedClassId
  );
  const days = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Emploi du temps hebdomadaire"
        subtitle="Planning des cours et occupation des salles par classe."
        action={
          <Select
            aria-label="Sélectionner une classe"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(Number(e.target.value))}
            options={displayedClasses.map((c) => ({
              value: String(c.id),
              label: c.nom,
            }))}
            containerClassName="w-full sm:w-64"
          />
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {days.map((day) => {
          const dayItems = classSchedules.filter(
            (h) => (h.jour || "").toLowerCase() === day.toLowerCase()
          );

          return (
            <Card key={day} className="flex flex-col">
              <CardHeader
                title={day}
                action={
                  <Badge variant={dayItems.length > 0 ? "info" : "neutral"}>
                    {dayItems.length} cours
                  </Badge>
                }
                className="pb-3 border-b border-[#E5E7EB]"
              />

              {dayItems.length === 0 ? (
                <div className="py-8 text-center text-[13px] text-[#6B7280]">
                  Aucun cours programmé
                </div>
              ) : (
                <div className="space-y-2.5">
                  {dayItems.map((item) => {
                    const course = (data?.cours || []).find((c) => c.id === item.cours_id);
                    const teacher = (data?.enseignants || []).find(
                      (t) => t.id === item.enseignant_id
                    );
                    const room = (data?.salles || []).find((s) => s.id === item.salle_id);

                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-[6px] bg-[#F9FAFB] border border-[#E5E7EB] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-mono font-medium text-[#1D4ED8] tabular-nums">
                            {item.heure_debut} – {item.heure_fin}
                          </span>
                          <Badge variant="neutral">{room ? room.code : "Salle"}</Badge>
                        </div>
                        <div className="text-[14px] font-medium text-[#111827]">
                          {course ? course.nom : "Matière"}
                        </div>
                        <div className="flex items-center gap-1.5 text-[12px] text-[#6B7280]">
                          <GraduationCap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {teacher ? `${teacher.nom} ${teacher.prenom}` : "Enseignant"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
