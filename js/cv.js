
 
function initLanguageBars() {
  const bars = document.querySelectorAll(".progress-bar");
 
  if (!bars.length) return;
 
  // Mémorise les largeurs cibles puis les remet à zéro
  bars.forEach((bar) => {
    const target = bar.style.width || bar.getAttribute("aria-valuenow") + "%";
    bar.dataset.target = target;
    bar.style.width = "0%";
    bar.style.transition = "width 1.2s cubic-bezier(0.4, 0, 0.2, 1)";
  });
 
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          // Petit délai pour que la transition soit perceptible
          setTimeout(() => {
            bar.style.width = bar.dataset.target;
          }, 150);
          observer.unobserve(bar);
        }
      });
    },
    { threshold: 0.3 }
  );
 
  bars.forEach((bar) => observer.observe(bar));
}
 
function injectFadeInStyles() {
  const style = document.createElement("style");
  style.id = "cv-anim-styles";
  style.textContent = `
    .cv-fade {
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.6s ease, transform 0.6s ease;
    }
    .cv-fade.cv-visible {
      opacity: 1;
      transform: translateY(0);
    }
  `;
  document.head.appendChild(style);
}
 
function initScrollReveal() {
  injectFadeInStyles();
 
  // Sélecteurs à animer (tous présents dans le HTML fourni)
  const targets = document.querySelectorAll(
    ".section, .parcours-item, .skills-list li, .interest-list li, .header, .contact-item"
  );
 
  targets.forEach((el, i) => {
    el.classList.add("cv-fade");
    // Décalage progressif pour un effet cascade naturel
    el.style.transitionDelay = (i % 8) * 60 + "ms";
  });
 
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("cv-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
 
  targets.forEach((el) => observer.observe(el));
}

function initBackToTop() {
  // Création du bouton
  const btn = document.createElement("button");
  btn.id = "cv-back-top";
  btn.setAttribute("aria-label", "Retour en haut de page");
  btn.innerHTML = "&#9650;"; // ▲
 
  const btnStyle = `
    #cv-back-top {
      position: fixed;
      bottom: 28px;
      right: 28px;
      width: 44px;
      height: 44px;
      background-color: #1a1a1a;
      color: #ffffff;
      border: none;
      border-radius: 50%;
      font-size: 1rem;
      cursor: pointer;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.35s ease, transform 0.35s ease;
      z-index: 9999;
      box-shadow: 0 2px 8px rgba(0,0,0,0.35);
    }
    #cv-back-top.cv-btn-visible {
      opacity: 1;
      pointer-events: auto;
    }
    #cv-back-top:hover {
      background-color: #333333;
      transform: translateY(-3px);
    }
    #cv-back-top:focus-visible {
      outline: 3px solid #ffffff;
      outline-offset: 2px;
    }
  `;
 
  const styleTag = document.createElement("style");
  styleTag.textContent = btnStyle;
  document.head.appendChild(styleTag);
  document.body.appendChild(btn);
 
  // Affichage conditionnel au scroll
  const toggleVisibility = () => {
    if (window.scrollY > 300) {
      btn.classList.add("cv-btn-visible");
    } else {
      btn.classList.remove("cv-btn-visible");
    }
  };
 
  window.addEventListener("scroll", toggleVisibility, { passive: true });
 
  // Défilement fluide vers le haut
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
function initSkillsHover() {
  const hoverStyle = document.createElement("style");
  hoverStyle.textContent = `
    .skills-list li,
    .interest-list li {
      cursor: default;
      transition: background-color 0.25s ease, transform 0.2s ease !important;
    }
    .skills-list li:hover,
    .interest-list li:hover {
      background-color: #3c3c3c !important;
      transform: translateX(5px);
    }
    .project-list li {
      transition: color 0.2s ease;
    }
    .project-list li:hover {
      color: #000000;
    }
    .parcours-item {
      transition: border-left 0.2s ease, padding-left 0.2s ease;
      border-left: 3px solid transparent;
    }
    .parcours-item:hover {
      border-left: 3px solid #000000;
      padding-left: 10px;
    }
  `;
  document.head.appendChild(hoverStyle);
}
 
/* =========================================================
   5. COPIE AU CLIC DES COORDONNÉES DE CONTACT
   =========================================================
   Clic sur un .contact-item → copie le texte dans le
   presse-papiers et affiche un tooltip de confirmation.
   ========================================================= */
 
function initContactCopy() {
  // Styles du tooltip de confirmation
  const tooltipStyle = document.createElement("style");
  tooltipStyle.textContent = `
    .cv-contact-item-wrap {
      position: relative;
      cursor: pointer;
    }
    .cv-contact-item-wrap:hover .contact-item {
      opacity: 0.8;
    }
    .cv-tooltip {
      position: absolute;
      top: -32px;
      left: 0;
      background: #ffffff;
      color: #1a1a1a;
      font-size: 0.75rem;
      padding: 4px 10px;
      border-radius: 4px;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.3s ease;
      z-index: 100;
      box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    }
    .cv-tooltip.show {
      opacity: 1;
    }
  `;
  document.head.appendChild(tooltipStyle);
 
  const contactItems = document.querySelectorAll(".contact-item");
 
  contactItems.forEach((item) => {
    // Récupère uniquement le texte du span (numéro, email, adresse)
    const span = item.querySelector("span");
    if (!span) return;
 
    const textToCopy = span.textContent.trim();
    if (!textToCopy) return;
 
    // Enveloppe dans un wrapper pour le tooltip
    const wrapper = document.createElement("div");
    wrapper.className = "cv-contact-item-wrap";
 
    const tooltip = document.createElement("span");
    tooltip.className = "cv-tooltip";
    tooltip.textContent = "Copié !";
 
    item.parentNode.insertBefore(wrapper, item);
    wrapper.appendChild(item);
    wrapper.appendChild(tooltip);
 
    wrapper.addEventListener("click", () => {
      // API Clipboard moderne avec fallback
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(textToCopy).then(() => showTooltip(tooltip));
      } else {
        // Fallback pour environnements non-HTTPS
        const ta = document.createElement("textarea");
        ta.value = textToCopy;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        try {
          document.execCommand("copy");
          showTooltip(tooltip);
        } catch (err) {
          console.warn("cv.js – Copie impossible :", err);
        }
        document.body.removeChild(ta);
      }
    });
  });
}
 
/**
 * Affiche brièvement le tooltip de confirmation.
 * @param {HTMLElement} tooltip
 */
function showTooltip(tooltip) {
  tooltip.classList.add("show");
  setTimeout(() => tooltip.classList.remove("show"), 1800);
}
 
 
function initPrintOptimization() {
  window.addEventListener("beforeprint", () => {
    document.querySelectorAll(".progress-bar").forEach((bar) => {
      if (bar.dataset.target) {
        bar.style.transition = "none";
        bar.style.width = bar.dataset.target;
      }
    });
 
    // Rendre toutes les sections visibles pour l'impression
    document.querySelectorAll(".cv-fade").forEach((el) => {
      el.classList.add("cv-visible");
    });
  });
}
 

function init() {
  try {
    initScrollReveal();      // Fade-in au scroll
    initLanguageBars();      // Animation des barres de langues
    initBackToTop();         // Bouton retour en haut
    initSkillsHover();       // Effets survol compétences
    initContactCopy();       // Copie des coordonnées
    initPrintOptimization(); // Optimisation impression
  } catch (err) {
    // Erreur non bloquante : le CV reste fonctionnel sans JS
    console.error("cv.js – Erreur d'initialisation :", err);
  }
}
 
// Démarrage après chargement complet du DOM
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
 