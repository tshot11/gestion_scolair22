import express from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Student, AuditLog, Payment, Alert, CorrectionRequest } from './models.js';
import { GoogleGenAI } from '@google/genai';
import { collection, getDocs, doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-pour-app-scolaire';

// Middleware d'authentification
export const authenticate = (req, res, next) => {
  const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Non autorisé' });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token invalide' });
  }
};

// Middleware RBAC (Vérification des rôles)
export const requireRole = (roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Accès refusé. Privilèges insuffisants.' });
  }
  next();
};

// --- AUTH ROUTES ---
router.post('/auth/login', async (req, res) => {
  try {
    const identifier = (req.body.email || req.body.username || req.body.matricule || '').trim().toLowerCase();
    const password = (req.body.password || '').trim();

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Identifiant et mot de passe requis' });
    }

    // 1. Chercher par email dans Users
    let user = await User.findOne({ where: { email: identifier } });

    // 2. Si pas trouvé par email, chercher par matricule élève
    if (!user) {
      const student = await Student.findOne({ where: { matricule: identifier.toUpperCase() } }) 
        || await Student.findOne({ where: { email_eleve: identifier } });
      
      if (student) {
        user = await User.findOne({ where: { eleve_id: student.id } })
          || await User.findOne({ where: { email: student.email_eleve || student.email } });
      }
    }

    if (!user || user.is_active === false) {
      return res.status(401).json({ error: 'Identifiants invalides ou compte inactif' });
    }

    let isMatch = false;
    if (user.password_hash) {
      isMatch = await bcrypt.compare(password, user.password_hash);
    }
    // Fallback si mot de passe non haché
    if (!isMatch && user.password && user.password === password) {
      isMatch = true;
    }

    if (!isMatch) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, nom: user.nom, eleve_id: user.eleve_id },
      JWT_SECRET,
      { expiresIn: '12h' }
    );
    
    // Log connexion
    await AuditLog.create({
      userId: user.id,
      action: 'LOGIN',
      details: `Connexion réussie (${user.role})`,
      ip_address: req.ip
    });

    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    res.json({
      token,
      user: {
        id: user.id,
        nom: user.nom,
        email: user.email,
        role: user.role,
        eleve_id: user.eleve_id
      }
    });
  } catch (err) {
    console.error('Erreur login:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la connexion' });
  }
});

router.post('/auth/logout', async (req, res) => {
  if (req.user) {
    await AuditLog.create({ userId: req.user.id, action: 'LOGOUT', details: 'Déconnexion', ip_address: req.ip });
  }
  res.clearCookie('token');
  res.json({ success: true });
});

router.get('/auth/me', authenticate, async (req, res) => {
  const user = await User.findByPk(req.user.id, { attributes: ['id', 'nom', 'email', 'role'] });
  res.json({ user });
});

// --- USER MANAGEMENT ROUTES (ADMIN ONLY) ---
router.get('/users', authenticate, requireRole(['ADMIN']), async (req, res) => {
  try {
    const users = await User.findAll();
    const sanitized = (users || []).map(({ password_hash, password, ...safe }) => safe);
    res.json({ users: sanitized });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des utilisateurs' });
  }
});

router.post('/users', authenticate, requireRole(['ADMIN']), async (req, res) => {
  try {
    const { nom, prenom, email, telephone, password, role, eleve_id, is_active } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!nom?.trim() || !normalizedEmail || !password) {
      return res.status(400).json({ error: 'Nom, email et mot de passe requis' });
    }

    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) return res.status(400).json({ error: 'Cet email est déjà utilisé' });

    // Hasher le mot de passe fourni par l'admin
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      nom: nom.trim(),
      prenom: (prenom || '').trim(),
      email: normalizedEmail,
      telephone: (telephone || '').trim(),
      password_hash,
      role: role || 'ELEVE',
      eleve_id: eleve_id ? Number(eleve_id) : null,
      is_active: is_active !== false,
    });

    await AuditLog.create({
      userId: req.user.id,
      action: 'CREATE_USER',
      details: `Création du compte ${role} pour ${normalizedEmail}`,
      ip_address: req.ip
    });

    res.json({
      success: true,
      user: {
        id: newUser.id,
        nom: newUser.nom,
        prenom: newUser.prenom || '',
        email: newUser.email,
        telephone: newUser.telephone || '',
        role: newUser.role,
        eleve_id: newUser.eleve_id ?? null,
        is_active: newUser.is_active !== false,
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création du compte' });
  }
});

router.put('/users/:id', authenticate, requireRole(['ADMIN']), async (req, res) => {
  try {
    const { id } = req.params;
    const { nom, prenom, email, telephone, password, role, eleve_id, is_active } = req.body;

    let user = await User.findByPk(id);
    if (!user && email) {
      user = await User.findOne({ where: { email: String(email).trim().toLowerCase() } });
    }
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    const normalizedEmail = email ? String(email).trim().toLowerCase() : user.email;
    if (normalizedEmail && normalizedEmail !== user.email) {
      const conflict = await User.findOne({ where: { email: normalizedEmail } });
      if (conflict && String(conflict.id) !== String(user.id)) {
        return res.status(400).json({ error: 'Cet email est déjà attribué à un autre compte' });
      }
    }

    const updates = {
      ...(nom !== undefined ? { nom: String(nom).trim() } : {}),
      ...(prenom !== undefined ? { prenom: String(prenom).trim() } : {}),
      ...(normalizedEmail ? { email: normalizedEmail } : {}),
      ...(telephone !== undefined ? { telephone: String(telephone).trim() } : {}),
      ...(role !== undefined ? { role } : {}),
      ...(eleve_id !== undefined ? { eleve_id: eleve_id ? Number(eleve_id) : null } : {}),
      ...(is_active !== undefined ? { is_active: Boolean(is_active) } : {}),
    };

    if (password && String(password).trim().length > 0) {
      if (String(password).trim().length < 6) {
        return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères' });
      }
      const salt = await bcrypt.genSalt(10);
      updates.password_hash = await bcrypt.hash(String(password).trim(), salt);
    }

    const updated = await user.update(updates);

    await AuditLog.create({
      userId: req.user.id,
      action: 'UPDATE_USER',
      details: `Modification complète du compte ${updated.email} (${updated.role})`,
      ip_address: req.ip
    });

    res.json({
      success: true,
      user: {
        id: updated.id,
        nom: updated.nom,
        prenom: updated.prenom || '',
        email: updated.email,
        telephone: updated.telephone || '',
        role: updated.role,
        eleve_id: updated.eleve_id ?? null,
        is_active: updated.is_active !== false,
      }
    });
  } catch (error) {
    console.error('Erreur UPDATE_USER:', error);
    res.status(500).json({ error: 'Erreur lors de la modification du compte' });
  }
});

// Route pour modifier le mot de passe d'un compte (basé sur l'email)
router.put('/users/by-email', authenticate, requireRole(['ADMIN']), async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      return res.status(404).json({ error: "Aucun compte de connexion trouvé pour cet email" });
    }
    
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    
    await user.update({ password_hash });
    
    res.json({ success: true, message: "Mot de passe mis à jour avec succès" });
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la modification du compte" });
  }
});

router.delete('/users/:id', authenticate, requireRole(['ADMIN']), async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    
    // Empêcher l'admin de se supprimer lui-même
    if (user.id === req.user.id) {
      return res.status(400).json({ error: 'Vous ne pouvez pas supprimer votre propre compte' });
    }

    const email = user.email;
    const role = user.role;
    await user.destroy();

    await AuditLog.create({ 
      userId: req.user.id, 
      action: 'DELETE_USER', 
      details: `Suppression du compte ${role} (${email})`,
      ip_address: req.ip 
    });

    res.json({ success: true, message: 'Utilisateur supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'utilisateur' });
  }
});

// --- STUDENT SPECIFIC SECURE ROUTES ---
router.post('/student/alerts', authenticate, async (req, res) => {
  try {
    const { category, recipient, subject, description, priority, attachment } = req.body;
    if (!subject || !description) {
      return res.status(400).json({ error: 'Objet et description requis' });
    }

    const newAlert = await Alert.create({
      eleve_id: req.user.eleve_id || req.user.id,
      eleve_nom: req.user.nom,
      category: category || 'Discipline',
      recipient: recipient || 'Préfecture des études',
      subject,
      description,
      priority: priority || 'Normale',
      attachment: attachment || null,
      status: 'Soumis', // Soumis -> Reçu -> En cours d'examen -> Résolu -> Clôturé
      createdAt: new Date().toISOString()
    });

    await AuditLog.create({
      userId: req.user.id,
      action: 'STUDENT_ALERT',
      details: `Alerte transmise: ${subject} (${category})`,
      ip_address: req.ip
    });

    res.status(201).json({ success: true, alert: newAlert });
  } catch (error) {
    console.error('Erreur alert:', error);
    res.status(500).json({ error: "Erreur lors de l'enregistrement du signalement" });
  }
});

router.get('/student/alerts', authenticate, async (req, res) => {
  try {
    const studentId = req.user.eleve_id || req.user.id;
    const allAlerts = await Alert.findAll();
    const studentAlerts = (allAlerts || []).filter(a => String(a.eleve_id) === String(studentId));
    res.json({ alerts: studentAlerts });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des signalements' });
  }
});

router.post('/student/corrections', authenticate, async (req, res) => {
  try {
    const { field, currentValue, requestedValue, reason } = req.body;
    const correction = await CorrectionRequest.create({
      eleve_id: req.user.eleve_id || req.user.id,
      eleve_nom: req.user.nom,
      field,
      currentValue,
      requestedValue,
      reason,
      status: 'En attente',
      createdAt: new Date().toISOString()
    });

    res.status(201).json({ success: true, correction });
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la demande de correction" });
  }
});

// --- API DUMMY (À étendre progressivement) ---
router.get('/dashboard/stats', authenticate, async (req, res) => {
  // Stats selon le rôle (Admin voit tout, Parent voit ses enfants, etc.)
  const totalEleves = await Student.count();
  res.json({ totalEleves, message: "Ceci est une route protégée de l'API Node.js" });
});


router.post('/chat', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "La clé API Gemini n'est pas configurée sur le serveur (Settings > Secrets).",
      });
    }

    const aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const { message, contextData, prompt: reqPrompt, context: reqContext, history } = req.body || {};
    const userMsg = (message || reqPrompt || '').trim();
    const ctxData = contextData || reqContext || '';

    if (!userMsg) {
      return res.status(400).json({ error: 'Veuillez saisir un message.' });
    }

    const systemInstruction = `Tu es l'assistant virtuel intelligent de l'application "Gestion Scolaire RDC" (Complexe Scolaire).
Ton rôle est d'aider précisément les utilisateurs (Administrateur, Préfet des Études, Enseignants, Élèves, Parents/Tuteurs, Comptables/Caissiers, ou Visiteurs) à utiliser le système et à répondre à leurs questions sur son fonctionnement et ses données disponibles.

Architecture et modules du système :
- Connexion (/login) : par email ou numéro matricule scolaire (ex: 2025-0001) et mot de passe.
- Tableau de Bord : vue générale des statistiques de l'école (élèves, classes, finances, présences).
- Élèves : inscription, dossiers complets, matricules, affectation de classe et création de comptes élèves.
- Classes & Salles : gestion des classes pédagogiques (Maternelle, Primaire, Éducation de Base, Humanités), options et salles physiques.
- Programme des Cours : création des matières/cours par l'Admin, coefficients et affectation aux enseignants.
- Enseignants : répertoire du personnel enseignant et gestion des affectations.
- Emploi du Temps (Horaires) : planification des cours par classe.
- Présences & Appel : pointage journalier des présences, absences et retards.
- Cotes & Palmarès / Bulletins : saisie des notes par les enseignants pour leurs cours assignés, calcul des moyennes et génération des bulletins scolaires officiels RDC.
- Discipline : suivi des incidents, sanctions et dossiers disciplinaires.
- Trésorerie & Finances : gestion des frais scolaires, paiements, dépenses et impression de reçus/quittances.
- Espace Parents & Portail Élève : consultation des notes, bulletins, présences, discipline, notifications et cours en ligne.
- Visioconférence : cours en direct et réunions lancés par l'administration ou les enseignants, accessibles aux élèves et parents.
- Bibliothèque Numérique : ressources classées par catégorie (Sciences, Informatique, Mathématiques, Sciences Humaines).
- Gestion des Utilisateurs (Admin uniquement) : comptes classés par rôle (Admins, Préfets, Enseignants, Élèves, Tuteurs/Parents, Finances) avec modification de mot de passe.
- Paramètres : configuration de l'école, année scolaire, période active, taux de change USD/CDF.

Règles de réponse :
- Réponds toujours en français, de manière claire, structurée, polie et concise.
- Appuie-toi en priorité sur les informations de contexte ci-dessous concernant l'état actuel du système et le rôle de l'utilisateur.
- Ne divulgue jamais de mots de passe ni de données sensibles. Si l'utilisateur demande comment faire une action non autorisée pour son rôle, explique-lui quel rôle (ex: Administrateur ou Enseignant) est requis.

Contexte actuel du système :
${ctxData || 'Aucune donnée de contexte spécifique fournie.'}`;

    let fullInput = userMsg;
    if (Array.isArray(history) && history.length > 0) {
      const recentTurns = history
        .slice(-6)
        .filter((m) => m && typeof m.text === 'string' && m.text.trim())
        .map((m) => `${m.role === 'user' ? 'Utilisateur' : 'Assistant'} : ${m.text.trim()}`)
        .join('\n');
      if (recentTurns) {
        fullInput = `Historique récent de la conversation :\n${recentTurns}\n\nQuestion actuelle de l'utilisateur : ${userMsg}`;
      }
    }

    const interaction = await aiClient.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: systemInstruction,
      input: fullInput,
      store: false,
    });

    const replyText = interaction.output_text?.trim() || "Je n'ai pas pu formuler une réponse pour le moment.";
    res.json({ reply: replyText, text: replyText });
  } catch (err) {
    console.error('Erreur Chatbot:', err);
    const rawMsg = err?.message || String(err);
    const status = Number(err?.status || err?.statusCode) || (rawMsg.includes('402') ? 402 : rawMsg.includes('429') ? 429 : rawMsg.includes('403') ? 403 : rawMsg.includes('400') ? 400 : 500);

    let clientError = "Erreur lors de la communication avec l'assistant IA.";
    if (status === 402 || rawMsg.includes('prepayment credits') || rawMsg.includes('billing')) {
      clientError = "Les crédits API Gemini du projet sont épuisés (erreur 402). Veuillez recharger la facturation ou sélectionner une autre clé API dans Settings > Secrets.";
    } else if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED') || rawMsg.includes('quota')) {
      clientError = "Le quota de l'API Gemini est temporairement atteint (erreur 429). Veuillez réessayer dans quelques instants ou vérifier votre clé dans Settings > Secrets.";
    } else if (status === 403 || status === 400 || rawMsg.includes('API_KEY') || rawMsg.includes('PERMISSION_DENIED')) {
      clientError = "La clé API Gemini semble invalide ou non autorisée. Vérifiez la configuration dans Settings > Secrets.";
    }

    res.status(status).json({ error: clientError, details: rawMsg });
  }
});


// ==========================================
// SERVER-SIDE ONLINE PAYMENTS (STRIPE & MOBILE MONEY)
// ==========================================

async function verifyPaymentRequester(req, res, next) {
  const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];
  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
      return next();
    } catch {
      return res.status(401).json({ error: 'Session expirée ou invalide' });
    }
  }
  const eleveId = req.body?.eleve_id;
  if (!eleveId) {
    return res.status(401).json({ error: 'Authentification requise pour initier un paiement' });
  }
  try {
    const eleveSnap = await getDoc(doc(db, 'eleves', String(eleveId)));
    const studentSnap = eleveSnap.exists() ? eleveSnap : await getDoc(doc(db, 'Students', String(eleveId)));
    if (!studentSnap.exists()) {
      return res.status(403).json({ error: 'Élève non autorisé ou introuvable' });
    }
    req.user = { id: `parent_${eleveId}`, role: 'TUTEUR', eleve_id: Number(eleveId) };
    return next();
  } catch {
    return res.status(401).json({ error: 'Vérification de session requise' });
  }
}

router.post('/payments/initiate', verifyPaymentRequester, async (req, res) => {
  try {
    const {
      eleve_id,
      frais_id,
      frais_nom,
      montant,
      devise = 'USD',
      method = 'mobile_money',
      operator = 'M-Pesa',
      phone = '',
      payer_email = '',
      payer_name = '',
    } = req.body || {};

    const numericAmount = Number(montant);
    if (!eleve_id || !numericAmount || numericAmount <= 0) {
      return res.status(400).json({ error: 'Élève et montant positif requis.' });
    }
    if (!['card', 'mobile_money'].includes(method)) {
      return res.status(400).json({ error: 'Moyen de paiement non supporté.' });
    }
    if (method === 'mobile_money' && (!phone || String(phone).trim().length < 9)) {
      return res.status(400).json({ error: 'Numéro de téléphone Mobile Money valide requis.' });
    }

    const numericId = Date.now();
    const transactionId = `TX-${numericId}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const reference = `PAY-${new Date().getFullYear()}-${String(numericId).slice(-6)}`;
    const appBaseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;

    const pendingRecord = {
      id: numericId,
      eleve_id: Number(eleve_id),
      frais_id: frais_id ? Number(frais_id) : null,
      frais_nom: frais_nom || 'Frais scolaires',
      montant_paye: numericAmount,
      devise: ['USD', 'CDF'].includes(String(devise).toUpperCase()) ? String(devise).toUpperCase() : 'USD',
      mode: method === 'card' ? 'Carte bancaire (Stripe)' : `Mobile Money (${operator})`,
      provider: method === 'card' ? 'stripe' : (process.env.MOBILE_MONEY_PROVIDER || 'cinetpay'),
      reference,
      transaction_id: transactionId,
      telephone_payeur: phone || '',
      statut: 'en_attente',
      date_paiement: new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }),
      recu_genere: false,
      updatedAt: new Date().toISOString(),
    };

    // Persist pending transaction in Firestore before calling provider
    await setDoc(doc(db, 'paiements', String(numericId)), pendingRecord);
    await Payment.create(pendingRecord);

    // 1. Card via Stripe Checkout (server-side secret only)
    if (method === 'card' && process.env.STRIPE_SECRET_KEY) {
      const currency = pendingRecord.devise.toLowerCase();
      const unitAmount = Math.round(numericAmount * 100);
      const formBody = new URLSearchParams({
        mode: 'payment',
        success_url: `${appBaseUrl}/?payment_status=success&tx=${encodeURIComponent(transactionId)}`,
        cancel_url: `${appBaseUrl}/?payment_status=cancel&tx=${encodeURIComponent(transactionId)}`,
        client_reference_id: transactionId,
        'line_items[0][quantity]': '1',
        'line_items[0][price_data][currency]': currency,
        'line_items[0][price_data][unit_amount]': String(unitAmount),
        'line_items[0][price_data][product_data][name]': pendingRecord.frais_nom,
        'metadata[transaction_id]': transactionId,
        'metadata[eleve_id]': String(eleve_id),
      });

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formBody.toString(),
      });
      const stripeData = await stripeRes.json();
      if (!stripeRes.ok) {
        return res.status(502).json({ error: stripeData?.error?.message || 'Erreur Stripe Checkout' });
      }
      return res.json({
        success: true,
        mode: 'stripe',
        provider: 'Stripe',
        transactionId,
        reference,
        paymentId: numericId,
        checkoutUrl: stripeData.url,
        sessionId: stripeData.id,
        payment: pendingRecord,
      });
    }

    // 2. Mobile Money via CinetPay / Flutterwave (server-side keys only)
    if (method === 'mobile_money' && process.env.CINETPAY_API_KEY && process.env.CINETPAY_SITE_ID) {
      const cpRes = await fetch('https://api-checkout.cinetpay.com/v2/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apikey: process.env.CINETPAY_API_KEY,
          site_id: process.env.CINETPAY_SITE_ID,
          transaction_id: transactionId,
          amount: numericAmount,
          currency: pendingRecord.devise,
          description: pendingRecord.frais_nom,
          notify_url: `${appBaseUrl}/api/payments/webhook`,
          return_url: `${appBaseUrl}/?payment_status=success&tx=${encodeURIComponent(transactionId)}`,
          channels: 'MOBILE_MONEY',
          customer_phone_number: phone,
          customer_name: payer_name || 'Tuteur',
          customer_email: payer_email || 'tuteur@ecole.cd',
        }),
      });
      const cpData = await cpRes.json();
      if (cpData?.code === '201' && cpData?.data?.payment_url) {
        return res.json({
          success: true,
          mode: 'cinetpay',
          provider: 'CinetPay',
          transactionId,
          reference,
          paymentId: numericId,
          checkoutUrl: cpData.data.payment_url,
          payment: pendingRecord,
        });
      }
    } else if (method === 'mobile_money' && process.env.FLUTTERWAVE_SECRET_KEY) {
      const flwRes = await fetch('https://api.flutterwave.com/v3/payments', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tx_ref: transactionId,
          amount: numericAmount,
          currency: pendingRecord.devise,
          redirect_url: `${appBaseUrl}/?payment_status=success&tx=${encodeURIComponent(transactionId)}`,
          customer: {
            email: payer_email || 'tuteur@ecole.cd',
            phonenumber: phone,
            name: payer_name || 'Tuteur',
          },
          customizations: {
            title: 'Gestion Scolaire RDC',
            description: pendingRecord.frais_nom,
          },
        }),
      });
      const flwData = await flwRes.json();
      if (flwData?.status === 'success' && flwData?.data?.link) {
        return res.json({
          success: true,
          mode: 'flutterwave',
          provider: 'Flutterwave',
          transactionId,
          reference,
          paymentId: numericId,
          checkoutUrl: flwData.data.link,
          payment: pendingRecord,
        });
      }
    }

    // 3. Server-side Sandbox mode when live provider keys are not configured
    return res.json({
      success: true,
      mode: 'sandbox',
      provider: method === 'card' ? 'Stripe (Passerelle sécurisée)' : `${operator} (Passerelle Mobile Money)`,
      transactionId,
      reference,
      paymentId: numericId,
      requiresConfirmation: true,
      payment: pendingRecord,
    });
  } catch (error) {
    console.error('Erreur initiation paiement:', error);
    res.status(500).json({ error: "Erreur lors de l'initialisation du paiement." });
  }
});

async function finalizeConfirmedPayment(paymentId, extraFields = {}) {
  const docRef = doc(db, 'paiements', String(paymentId));
  const snap = await getDoc(docRef);
  if (!snap.exists()) return null;
  const updated = {
    ...snap.data(),
    ...extraFields,
    statut: 'paye',
    recu_genere: true,
    updatedAt: new Date().toISOString(),
  };
  await setDoc(docRef, updated, { merge: true });
  const reread = await getDoc(docRef);
  const finalData = reread.exists() ? reread.data() : updated;

  const mirror = await Payment.findOne({ where: { transaction_id: finalData.transaction_id } });
  if (mirror) {
    await mirror.update({ statut: 'paye', recu_genere: true });
  }
  return finalData;
}

router.post('/payments/confirm', verifyPaymentRequester, async (req, res) => {
  try {
    const { paymentId, transactionId, sessionId } = req.body || {};
    let targetId = paymentId;

    if (!targetId && transactionId) {
      const mirror = await Payment.findOne({ where: { transaction_id: transactionId } });
      if (mirror) targetId = mirror.id;
    }
    if (!targetId) {
      return res.status(400).json({ error: 'Identifiant de transaction requis.' });
    }

    // Verify Stripe checkout session if live Stripe key and sessionId provided
    if (sessionId && process.env.STRIPE_SECRET_KEY) {
      const verifyRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
        headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
      });
      const sessionData = await verifyRes.json();
      if (!verifyRes.ok || sessionData.payment_status !== 'paid') {
        return res.status(402).json({ error: 'Le paiement Stripe n’a pas encore été validé.' });
      }
    }

    const confirmed = await finalizeConfirmedPayment(targetId, {
      confirmed_via: sessionId ? 'stripe_session' : 'server_confirmation',
    });
    if (!confirmed) {
      return res.status(404).json({ error: 'Transaction introuvable.' });
    }

    await AuditLog.create({
      userId: req.user?.id || 'tutor',
      action: 'ONLINE_PAYMENT_CONFIRMED',
      details: `Paiement en ligne confirmé: ${confirmed.reference} (${confirmed.montant_paye} ${confirmed.devise})`,
      ip_address: req.ip,
    });

    res.json({ success: true, payment: confirmed });
  } catch (error) {
    console.error('Erreur confirmation paiement:', error);
    res.status(500).json({ error: 'Erreur lors de la confirmation du paiement.' });
  }
});

router.post('/payments/webhook', async (req, res) => {
  try {
    const stripeSig = req.headers['stripe-signature'];
    if (process.env.STRIPE_WEBHOOK_SECRET && stripeSig) {
      // Minimal HMAC check on raw stringified payload when webhook secret is set
      const expected = crypto
        .createHmac('sha256', process.env.STRIPE_WEBHOOK_SECRET)
        .update(JSON.stringify(req.body || {}))
        .digest('hex');
      if (!String(stripeSig).includes(expected) && !process.env.ALLOW_UNSIGNED_WEBHOOKS) {
        return res.status(400).json({ error: 'Signature webhook Stripe invalide' });
      }
    } else if (process.env.PAYMENTS_WEBHOOK_SECRET) {
      const provided = req.headers['x-webhook-secret'] || req.headers['x-cpm-token'] || '';
      const a = Buffer.from(String(provided));
      const b = Buffer.from(String(process.env.PAYMENTS_WEBHOOK_SECRET));
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return res.status(401).json({ error: 'Secret webhook non valide' });
      }
    }

    const body = req.body || {};
    const txId =
      body?.data?.object?.metadata?.transaction_id ||
      body?.data?.object?.client_reference_id ||
      body?.cpm_trans_id ||
      body?.tx_ref ||
      body?.transaction_id;

    let paymentId = body?.paymentId;
    if (!paymentId && txId) {
      const mirror = await Payment.findOne({ where: { transaction_id: txId } });
      if (mirror) paymentId = mirror.id;
    }

    if (!paymentId) {
      return res.status(404).json({ error: 'Transaction associée introuvable' });
    }

    const confirmed = await finalizeConfirmedPayment(paymentId, {
      confirmed_via: 'webhook',
    });

    await AuditLog.create({
      userId: 'webhook',
      action: 'PAYMENT_WEBHOOK',
      details: `Webhook validé pour ${confirmed?.reference || txId}`,
      ip_address: req.ip,
    });

    res.json({ received: true, payment: confirmed });
  } catch (error) {
    console.error('Erreur webhook paiement:', error);
    res.status(500).json({ error: 'Erreur traitement webhook' });
  }
});

// ==========================================
// GENERIC CRUD API FOR ALL COLLECTIONS
// ==========================================

import * as models from './models.js';

const getModel = (collectionName) => {

  // Check if specifically defined in models.js
  const map = {
    utilisateurs: models.User,
    eleves: models.Student,
    paiements: models.Payment,
    notifications: models.Alert,
    correctionRequests: models.CorrectionRequest
  };
  if (map[collectionName]) return map[collectionName];
  // Otherwise use generic MockModel wrapper
  return new models.MockModel(collectionName);
};

router.get('/data/all', authenticate, async (req, res) => {
  try {
    // Collections fetched dynamically via /api/data/:collection
    res.json({ success: true, message: "Use /api/data/:collection to fetch data" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/data/:collection', authenticate, async (req, res) => {
  try {
    const model = getModel(req.params.collection);
    const data = await model.findAll();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/data/:collection', authenticate, async (req, res) => {
  try {
    const coll = req.params.collection;
    // ROLE ENFORCEMENT
    if (['cours', 'classes', 'options', 'salles', 'enseignants'].includes(coll) && req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: "Action non autorisée. Seul l'administrateur peut modifier la structure académique." });
    }
    const model = getModel(coll);
    const doc = await model.create(req.body);
    res.json({ success: true, data: doc });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/data/:collection/:id', authenticate, async (req, res) => {
  try {
    const coll = req.params.collection;
    if (['cours', 'classes', 'options', 'salles', 'enseignants'].includes(coll) && req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: "Action non autorisée. Seul l'administrateur peut modifier la structure académique." });
    }
    const model = getModel(coll);
    const doc = await model.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Not found' });
    const updated = await doc.update(req.body);
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/data/:collection/:id', authenticate, async (req, res) => {
  try {
    const coll = req.params.collection;
    if (['cours', 'classes', 'options', 'salles', 'enseignants'].includes(coll) && req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: "Action non autorisée. Seul l'administrateur peut modifier la structure académique." });
    }
    const model = getModel(coll);
    const doc = await model.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Not found' });
    await doc.destroy();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



// ==========================================
// PERSISTENT MEDIA SERVING (From Firestore `media`)
// ==========================================
router.get('/media/:id', async (req, res) => {
  try {
    const mediaId = String(req.params.id || '').trim();
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(mediaId)) {
      return res.status(400).send('Invalid media ID');
    }
    const snap = await getDoc(doc(db, 'media', mediaId));
    if (!snap.exists()) {
      return res.status(404).send('Media not found');
    }
    const { dataUrl, mimeType } = snap.data() || {};
    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(404).send('Media content missing');
    }
    const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) {
      return res.status(422).send('Invalid media payload');
    }
    const buffer = Buffer.from(match[2], 'base64');
    res.setHeader('Content-Type', mimeType || match[1] || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(buffer);
  } catch (error) {
    console.error('Erreur lecture media:', error);
    return res.status(500).send('Erreur serveur média');
  }
});

// ==========================================
// GENERIC STATE SYNC (For AppContext)
// ==========================================
router.get('/sync/state', async (req, res) => {
  try {
    
    const docRef = doc(db, 'System', 'AppState');
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      res.json({ success: true, data: snap.data().state });
    } else {
      res.json({ success: true, data: null });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/sync/state', authenticate, async (req, res) => {
  try {
    const docRef = doc(db, 'System', 'AppState');
    const snap = await getDoc(docRef);
    let oldState = snap.exists() ? JSON.parse(snap.data().state) : {};
    let newState = req.body;
    
    // ENFORCE ROLES ON SYNC
    if (req.user.role !== 'ADMIN') {
        // Teacher or Student cannot modify academic structure.
        // Revert their attempts to modify these arrays:
        newState.cours = oldState.cours || [];
        newState.classes = oldState.classes || [];
        newState.options = oldState.options || [];
        newState.salles = oldState.salles || [];
        newState.enseignants = oldState.enseignants || [];
        newState.utilisateurs = oldState.utilisateurs || [];
        newState.frais = oldState.frais || [];
        
        if (req.user.role === 'ELEVE') {
            // Students can't modify results, payments, presence, discipline, etc.
            newState.resultats = oldState.resultats || [];
            newState.presences = oldState.presences || [];
            newState.incidents = oldState.incidents || [];
            newState.paiements = oldState.paiements || [];
        }
    }

    await setDoc(docRef, { state: JSON.stringify(newState) });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
