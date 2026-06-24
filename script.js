// =========================================================
// DONNEES DU JEU
// =========================================================

var gateaux          = 0;
var parClic          = 1;
var rangActuel       = 0;
var boutiqueOuverte  = false;
var victoireAffichee = false;

var nombrePatissieres  = 0;
var prixPatissiere     = 500;
var productionInterval = null;

var clicsConsecutifs   = 0;
var bonusLeveeActif    = false;
var clicsBonusRestants = 0;

var macaronActif = false;

var RANGS = [
  { titre: "Stagiaire en cuisine",        seuil: 0      },
  { titre: "Apprentie patissiere",         seuil: 1000   },
  { titre: "Cheffe de partie",             seuil: 8000   },
  { titre: "Cheffe patissiere",            seuil: 40000  },
  { titre: "Meilleure Ouvriere de France", seuil: 150000 }
];

var INGREDIENTS = [
  { id: "carte-farine",  nom: "Farine",  prix: 100,   bonus: 2,  achats: 0 },
  { id: "carte-sucre",   nom: "Sucre",   prix: 400,   bonus: 5,  achats: 0 },
  { id: "carte-beurre",  nom: "Beurre",  prix: 1200,  bonus: 12, achats: 0 },
  { id: "carte-oeufs",   nom: "Oeufs",   prix: 4000,  bonus: 30, achats: 0 },
  { id: "carte-lait",    nom: "Lait",    prix: 12000, bonus: 80, achats: 0 }
];

var MACARONS = [
  "image/macaron1.png",
  "image/macaron2.png",
  "image/macaron3.png",
  "image/macaron4.png"
];

// =========================================================
// AFFICHAGE
// =========================================================

function updateAffichage() {
  document.getElementById("affichage").textContent = Math.floor(gateaux) + " gateaux";
  updateRang();
  updateBoutique();
  updatePatissiere();
  updateBarreProgression();
  verifierOuvertureBoutique();
}

function updateRang() {
  var index = 0;
  for (var i = 0; i < RANGS.length; i++) {
    if (gateaux >= RANGS[i].seuil) index = i;
  }

  if (index > rangActuel) {
    rangActuel = index;
    afficherAnimationNiveau(RANGS[index].titre);
  }

  document.getElementById("nom-rang").textContent = RANGS[rangActuel].titre;

  var prochain = RANGS[rangActuel + 1];
  if (prochain) {
    document.getElementById("progression-rang").textContent =
      "Prochain rang : " + prochain.titre + " - " + prochain.seuil.toLocaleString("fr-FR") + " gateaux";
  } else {
    document.getElementById("progression-rang").textContent = "Rang maximum atteint";
    afficherVictoire();
  }
}

function updateBoutique() {
  if (!boutiqueOuverte) return;
  for (var i = 0; i < INGREDIENTS.length; i++) {
    var ing   = INGREDIENTS[i];
    var carte = document.getElementById(ing.id);
    carte.querySelector(".ingredient-prix").textContent = ing.prix.toLocaleString("fr-FR") + " gateaux";
    if (gateaux < ing.prix) {
      carte.classList.add("bloque");
    } else {
      carte.classList.remove("bloque");
    }
  }
}

function updatePatissiere() {
  var zone = document.getElementById("zone-patissiere");
  document.getElementById("prix-patissiere").textContent = prixPatissiere.toLocaleString("fr-FR") + " gateaux";
  document.getElementById("compte-patissieres").textContent = nombrePatissieres + " patissiere(s)";
  if (gateaux < prixPatissiere) {
    zone.classList.add("bloque");
  } else {
    zone.classList.remove("bloque");
  }
}

function updateBarreProgression() {
  var seuilActuel  = RANGS[rangActuel].seuil;
  var seuilSuivant = RANGS[rangActuel + 1] ? RANGS[rangActuel + 1].seuil : seuilActuel;
  var pct = !RANGS[rangActuel + 1] ? 100 : Math.min(100, Math.max(0,
    (gateaux - seuilActuel) / (seuilSuivant - seuilActuel) * 100
  ));

  document.getElementById("barre-remplissage").style.width = pct + "%";

  var chantilly = document.getElementById("chantilly-barre");
  if (pct > 1) {
    chantilly.style.display = "block";
    chantilly.style.left = "calc(" + pct + "% - 18px)";
  } else {
    chantilly.style.display = "none";
  }
}

function verifierOuvertureBoutique() {
  if (boutiqueOuverte || gateaux < 50) return;
  boutiqueOuverte = true;
  document.getElementById("boutique-placeholder").style.display = "none";
  document.getElementById("liste-ingredients").style.display = "flex";
  afficherToast("La boutique en ligne est disponible !");
}

// =========================================================
// CLICS
// =========================================================

document.getElementById("bol-conteneur").onclick = function() {
  var gain = bonusLeveeActif ? parClic * 4 : parClic;
  gateaux = gateaux + gain;

  if (bonusLeveeActif) {
    clicsBonusRestants--;
    if (clicsBonusRestants <= 0) {
      bonusLeveeActif = false;
      afficherToast("La levee de pate est terminee !");
    }
  } else {
    clicsConsecutifs++;
    if (clicsConsecutifs >= 20) {
      clicsConsecutifs   = 0;
      bonusLeveeActif    = true;
      clicsBonusRestants = 10;
      afficherToast("La pate a leve ! Les 10 prochains clics valent x4 !");
    }
  }

  var effet = document.getElementById("effet-chantilly");
  effet.classList.remove("actif");
  void effet.offsetWidth;
  effet.classList.add("actif");

  updateAffichage();
};

for (var i = 0; i < INGREDIENTS.length; i++) {
  (function(index) {
    document.getElementById(INGREDIENTS[index].id).onclick = function() {
      var ing = INGREDIENTS[index];
      if (gateaux < ing.prix) return;
      gateaux  = gateaux - ing.prix;
      parClic  = parClic + ing.bonus;
      ing.prix = Math.round(ing.prix * 1.6);
      ing.achats++;
      afficherToast(ing.nom + " achetee ! +" + ing.bonus + " par clic");
      updateAffichage();
    };
  })(i);
}

document.getElementById("zone-patissiere").onclick = function() {
  if (gateaux < prixPatissiere) return;
  gateaux = gateaux - prixPatissiere;
  nombrePatissieres++;
  prixPatissiere = prixPatissiere * 2;
  afficherToast("Patissiere embauchee ! Production : " + nombrePatissieres + "/s");

  if (productionInterval === null) {
    productionInterval = setInterval(function() {
      gateaux = gateaux + nombrePatissieres;
      updateAffichage();
    }, 1000);
  }

  updateAffichage();
};

// =========================================================
// MACARONS
// =========================================================

function faireTomberMacaron() {
  if (macaronActif) return;
  macaronActif = true;

  var src      = MACARONS[Math.floor(Math.random() * MACARONS.length)];
  var vitesse  = 5 + Math.random() * 3;
  var macaron  = document.createElement("div");
  macaron.className = "macaron-tombant";
  macaron.style.left = (10 + Math.random() * 80) + "vw";
  macaron.style.animationDuration = vitesse + "s";

  var img = document.createElement("img");
  img.src = src;
  img.alt = "macaron";
  macaron.appendChild(img);
  document.body.appendChild(macaron);

  macaron.onclick = function() {
    macaron.remove();
    macaronActif = false;
    activerBonusMacaron();
    setTimeout(faireTomberMacaron, 90000);
  };

  setTimeout(function() {
    if (macaron.parentNode) {
      macaron.remove();
      macaronActif = false;
      afficherToast("Un macaron est passe ! Cliquez plus vite la prochaine fois !");
      setTimeout(faireTomberMacaron, 90000);
    }
  }, vitesse * 1000);
}

function activerBonusMacaron() {
  var avant = nombrePatissieres;
  nombrePatissieres = nombrePatissieres * 2;
  afficherToast("Macaron attrape ! Production x2 pendant 15 secondes !");
  setTimeout(function() {
    nombrePatissieres = avant;
    afficherToast("Le bonus macaron est termine !");
    updateAffichage();
  }, 15000);
}

// =========================================================
// ANIMATIONS ET MESSAGES
// =========================================================

function afficherAnimationNiveau(titre) {
  var panneau = document.getElementById("animation-niveau");
  document.getElementById("animation-niveau-texte").textContent = titre;
  panneau.classList.add("visible");
  setTimeout(function() { panneau.classList.remove("visible"); }, 2500);
}

function afficherToast(texte) {
  var toast = document.createElement("div");
  toast.className = "toast";
  var inner = document.createElement("div");
  inner.className = "toast-inner";
  inner.textContent = texte;
  toast.appendChild(inner);
  document.body.appendChild(toast);
  setTimeout(function() {
    toast.style.transition = "opacity 0.8s ease-out";
    toast.style.opacity = "0";
    setTimeout(function() { toast.remove(); }, 800);
  }, 3000);
}

function afficherVictoire() {
  if (victoireAffichee) return;
  victoireAffichee = true;
  afficherAnimationNiveau("Meilleure Ouvriere de France !");
}

// =========================================================
// DEMARRAGE
// =========================================================

setTimeout(faireTomberMacaron, 90000);
updateAffichage();