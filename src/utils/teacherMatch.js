export function findTeacherForUser(enseignants = [], currentUser) {
  if (!currentUser || !Array.isArray(enseignants)) return null;
  const userId = currentUser.id;
  const userEmail = String(currentUser.email || "").trim().toLowerCase();
  const fullName = `${currentUser.first_name || currentUser.nom || ""} ${
    currentUser.last_name || currentUser.prenom || ""
  }`
    .trim()
    .toLowerCase();

  return (
    enseignants.find((t) => {
      if (
        t.user_id !== undefined &&
        t.user_id !== null &&
        userId !== undefined &&
        userId !== null &&
        String(t.user_id) === String(userId)
      ) {
        return true;
      }
      if (
        userEmail &&
        t.email &&
        String(t.email).trim().toLowerCase() === userEmail
      ) {
        return true;
      }
      const tName = `${t.nom || ""} ${t.prenom || ""}`.trim().toLowerCase();
      if (fullName && tName && tName === fullName) {
        return true;
      }
      return false;
    }) || null
  );
}

export function resolveClassSectionInfo(
  classeId,
  classes = [],
  niveaux = [],
  cycles = [],
  options = []
) {
  if (!classeId) {
    return {
      cls: null,
      niveau: null,
      cycle: null,
      option: null,
      cycle_id: null,
      niveau_id: null,
      option_id: null,
      sectionLabel: "",
    };
  }

  const cls = classes.find((c) => Number(c.id) === Number(classeId)) || null;
  if (!cls) {
    return {
      cls: null,
      niveau: null,
      cycle: null,
      option: null,
      cycle_id: null,
      niveau_id: null,
      option_id: null,
      sectionLabel: "",
    };
  }

  const niveau =
    niveaux.find((n) => Number(n.id) === Number(cls.niveau_id)) || null;
  let cycle =
    cycles.find(
      (cy) => Number(cy.id) === Number(cls.cycle_id || niveau?.cycle_id)
    ) || null;

  // Smart fallback if class name indicates cycle (e.g., "7ème", "Primaire", "Maternelle")
  if (!cycle && cycles.length > 0) {
    const nameLow = `${cls.nom || ""} ${cls.cycle || ""} ${cls.annee_etude || ""}`.toLowerCase();
    if (nameLow.includes("matern")) {
      cycle = cycles.find((cy) => cy.code === "MAT" || cy.id === 1) || null;
    } else if (nameLow.includes("prim")) {
      cycle = cycles.find((cy) => cy.code === "PRI" || cy.id === 2) || null;
    } else if (
      nameLow.includes("7e") ||
      nameLow.includes("7ème") ||
      nameLow.includes("8e") ||
      nameLow.includes("8ème") ||
      nameLow.includes("eb") ||
      nameLow.includes("base")
    ) {
      cycle = cycles.find((cy) => cy.code === "EB" || cy.id === 3) || null;
    } else if (
      nameLow.includes("humanit") ||
      nameLow.includes("second") ||
      nameLow.includes("scien") ||
      nameLow.includes("comm") ||
      nameLow.includes("pédag") ||
      nameLow.includes("pedag")
    ) {
      cycle = cycles.find((cy) => cy.code === "HUM" || cy.id === 4) || null;
    }
  }

  const option =
    options.find((o) => Number(o.id) === Number(cls.option_id)) || null;

  const sectionLabel =
    cycle?.nom ||
    cls.cycle ||
    niveau?.cycle_nom ||
    cls.section ||
    "Section générale";

  return {
    cls,
    niveau,
    cycle,
    option,
    cycle_id: cycle?.id ? Number(cycle.id) : cls.cycle_id ? Number(cls.cycle_id) : null,
    niveau_id: niveau?.id ? Number(niveau.id) : cls.niveau_id ? Number(cls.niveau_id) : null,
    option_id: option?.id ? Number(option.id) : cls.option_id ? Number(cls.option_id) : null,
    sectionLabel,
  };
}
