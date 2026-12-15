# Spécification de Sécurité Firestore — Gestion Scolaire RDC

## 1. Architecture & Modèle d'accès
- L'application utilise une authentification applicative JWT + bcrypt côté serveur (`/server/routes.js`) couplée à Firestore (`server/firebase.js` et `src/firebase.js`).
- Tous les documents sont validés structurellement côté Firestore Rules (validation des identifiants, types, bornes de taille anti-"Denial of Wallet", champs obligatoires et énumérations) avec refus par défaut (`allow read, write: if false;`) en tête de fichier.
- Aucun secret ou clé privée (Stripe, Mobile Money, JWT, Gemini) n'est jamais stocké côté client ni dans Firestore.

## 2. Invariants de données (Data Invariants)
1. **Identifiant de document sain (`isValidId`)** : tout ID de document (`eleves/{eleveId}`, `frais/{fraisId}`, etc.) doit correspondre à `^[a-zA-Z0-9_\-]+$` et ne jamais dépasser 128 caractères.
2. **Dossier Élève (`eleves`)** : exige `nom` (string 1..100), `prenom` (string 0..100) ou `id` numérique/string ; `sexe` limité à `['M', 'F', '']`, `photo` limité à 2048 caractères (URL Firebase Storage).
3. **Frais (`frais`)** : exige `nom` (string 1..160), `type` dans `["Frais de l'État", "Frais scolaire", "Achat / Équipement", "Autre"]`, `montant` numérique `>= 0`, `devise` dans `["CDF", "USD"]`.
4. **Équipements (`equipements`)** : exige `nom` (string 1..120), `prix_unitaire` numérique `>= 0`, `devise` dans `["CDF", "USD"]`.
5. **Paiements (`paiements` / `Payments`)** : exige `eleve_id`, `montant_paye` numérique `>= 0`, `statut` dans `["paye", "valide", "en_attente", "partiel", "en_retard", "annule", "Payé", "Validé", "En attente"]`.
6. **Utilisateurs (`utilisateurs` / `Users`)** : exige `nom`, `email` (max 150 chars), `role` dans les rôles système autorisés (`ADMIN`, `DIRECTEUR`, `PREFET`, `ENSEIGNANT`, `ELEVE`, `TUTEUR`, `PARENT`, `COMPTABLE`, `CAISSIER`, `CAISSIERE`).
7. **Paramètres École (`ecoleConfig`)** : exige `nom` (string 1..160), `taux_change_usd` numérique positif si présent, `landingProfilePhoto` limité à 2048 caractères.
8. **Bornes anti-épuisement** : chaque champ texte possède une taille maximale explicite et chaque document limite le nombre total de clés (`keys().size() <= 45`).

## 3. "Dirty Dozen" — 12 Payloads malveillants bloqués (`PERMISSION_DENIED`)
1. **ID Poisoning** : `eleves/../../../etc/passwd` ou ID de 500 caractères -> bloqué par `isValidId()`.
2. **Shadow / Ghost Escalation on User** : `{ nom: "Test", email: "x@y.cd", role: "SUPER_ROOT_HACKER" }` -> bloqué par enum `role`.
3. **Negative Fee Amount** : `frais/1` avec `{ nom: "Frais", type: "Frais scolaire", montant: -50000 }` -> bloqué par `montant >= 0`.
4. **Invalid Fee Type** : `frais/2` avec `{ nom: "Test", type: "TypeInconnu", montant: 100 }` -> bloqué par enum `type`.
5. **Oversized Denial-of-Wallet String** : `eleves/99` avec `nom` de 10 000 caractères -> bloqué par `size() <= 100`.
6. **Negative Payment Injection** : `paiements/1` avec `{ eleve_id: 1, montant_paye: -100, statut: "paye" }` -> bloqué par `montant_paye >= 0`.
7. **Invalid Payment Status** : `paiements/2` avec `{ eleve_id: 1, montant_paye: 100, statut: "hacked_free" }` -> bloqué par enum `statut`.
8. **Negative Equipment Price** : `equipements/1` avec `{ nom: "Banc", prix_unitaire: -50 }` -> bloqué par `prix_unitaire >= 0`.
9. **Unmatched Collection Write** : écriture dans `/secrets_admin/keys` -> bloqué par le catch-all `match /{document=**} { allow read, write: if false; }`.
10. **Invalid Student Sexe Enum** : `eleves/3` avec `{ nom: "A", prenom: "B", sexe: "INVALID_SEXE" }` -> bloqué par enum `sexe`.
11. **Oversized Photo URL / Base64 Blob** : `eleves/4` avec `photo` > 2048 caractères (Base64 brut) -> bloqué par `photo.size() <= 2048`.
12. **Corrupted Pointage Status** : `pointages/1` avec `{ eleve_id: 1, date: "2026-08-20", statut: "supprime" }` -> bloqué par enum `statut`.
