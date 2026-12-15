export const FEE_TYPES = [
  "Frais de l'État",
  "Frais scolaire",
  "Achat / Équipement",
  "Autre",
];

export const DEFAULT_EQUIPEMENTS = [
  { id: 1, nom: "Uniforme scolaire complet", categorie: "Habillement", prix_unitaire: 35, devise: "USD" },
  { id: 2, nom: "Tenue d'éducation physique", categorie: "Habillement", prix_unitaire: 18, devise: "USD" },
  { id: 3, nom: "Pack manuels scolaires", categorie: "Fournitures", prix_unitaire: 25, devise: "USD" },
  { id: 4, nom: "Carte d'élève biométrique", categorie: "Administration", prix_unitaire: 5, devise: "USD" },
];

export function toAmountCDF(amount, devise = "CDF", tauxUSD = 2800) {
  const num = Number(amount) || 0;
  if (String(devise).toUpperCase() === "USD") {
    return num * (Number(tauxUSD) || 2800);
  }
  return num;
}

export function doesFeeApplyToEleve(fee, eleve, classes = [], niveaux = []) {
  if (!fee || !eleve) return false;

  const cible = fee.cible_type || (fee.classe_id ? "classe" : Array.isArray(fee.eleve_ids) && fee.eleve_ids.length > 0 ? "eleves" : fee.niveau && fee.niveau !== "tous" && fee.niveau !== "Tous" ? "niveau" : "tous");

  if (cible === "eleves") {
    const ids = Array.isArray(fee.eleve_ids) ? fee.eleve_ids.map(Number) : [];
    return ids.includes(Number(eleve.id));
  }

  if (cible === "classe") {
    if (!fee.classe_id) return true;
    return Number(eleve.classe_id) === Number(fee.classe_id);
  }

  if (cible === "niveau" || (fee.niveau && !["tous", "Tous", ""].includes(fee.niveau))) {
    const targetNiv = String(fee.niveau || "").trim().toLowerCase();
    if (!targetNiv || targetNiv === "tous") return true;

    const studentClass = (classes || []).find((c) => Number(c.id) === Number(eleve.classe_id));
    const niveauId = studentClass?.niveau_id || eleve.niveau_id;
    const studentNiveau = (niveaux || []).find((n) => Number(n.id) === Number(niveauId));

    if (studentNiveau) {
      if (String(studentNiveau.id) === targetNiv) return true;
      if (String(studentNiveau.categorie || "").toLowerCase() === targetNiv) return true;
      if (String(studentNiveau.cycle_nom || "").toLowerCase().includes(targetNiv)) return true;
      if (String(studentNiveau.nom || "").toLowerCase().includes(targetNiv)) return true;
    }
    if (studentClass?.cycle && String(studentClass.cycle).toLowerCase().includes(targetNiv)) {
      return true;
    }
    return false;
  }

  return true;
}

export function getApplicableFeesForEleve(eleve, fraisList = [], classes = [], niveaux = []) {
  return (fraisList || []).filter((fee) => doesFeeApplyToEleve(fee, eleve, classes, niveaux));
}

export function isConfirmedPayment(payment) {
  const s = String(payment?.statut || "paye").toLowerCase();
  return s === "paye" || s === "payé" || s === "valide" || s === "validé";
}
