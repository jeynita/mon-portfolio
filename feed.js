/* =========================================
   PORTFOLIO — MODE SWIPE (v2)
   Fil plein écran, une idée par écran, dans le style du site
   (« une journée à Dakar » : de l'aube à la nuit).

   Dynamique : parallaxe au défilement, titres qui apparaissent mot
   à mot, formes qui dérivent, étoiles la nuit, confettis à l'arrivée.
   Interactif : raccourcis depuis l'accueil, compétences à toucher
   (preuves tirées de script.js), double toucher, bouton Suite.

   Ne charge rien tant qu'on n'ouvre pas le mode swipe.
   Bouton Quitter toujours visible, touche Échap, flèches du clavier.
========================================= */

(() => {
    "use strict";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ICONS = {
        heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
        code: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m14 4-4 16"/></svg>',
        share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
        close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg>',
        down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
    };

    /* ---------- Contenu des écrans (textes du portfolio, raccourcis) ---------- */

    function project(shot, alt, barUrl, tag, title, text, links) {
        const image = shot
            ? `<div class="feed-shot">
                   <span class="feed-shot-bar" aria-hidden="true"><i></i><i></i><i></i><em>${barUrl}</em></span>
                   <img src="${shot}" alt="${alt}" width="800" height="500" loading="lazy" decoding="async">
               </div>`
            : "";

        return `${image}
            <p class="feed-kicker">${tag}</p>
            <h2 class="feed-title">${title}</h2>
            <p class="feed-text">${text}</p>
            <div class="feed-links">${links}</div>`;
    }

    // Les compétences viennent de script.js (même liste que le saladier).
    function getSkills() {
        return typeof SKILLS !== "undefined" && Array.isArray(SKILLS) ? SKILLS : [];
    }

    function skillsScreen(skills) {
        const chips = skills
            .map((skill, index) => `<button type="button" class="feed-chip" data-skill="${index}">${skill.name}</button>`)
            .join("");

        return {
            key: "competences", label: "Compétences", theme: "morning", tone: "light",
            html: `
                <p class="feed-kicker">Compétences</p>
                <h2 class="feed-title">Touche un mot</h2>
                <div class="feed-chips">${chips}</div>
                <div class="feed-draw" aria-live="polite">
                    <strong>Choisis une compétence</strong>
                    <span>Chacune est reliée à un projet réel.</span>
                </div>
                <button type="button" class="feed-chip feed-chip--accent" data-draw>Tirer une compétence</button>`
        };
    }

    function buildScreens() {
        const skills = getSkills();

        const list = [
            {
                key: "accueil", label: "Accueil", theme: "dawn", tone: "light", bare: true,
                html: `
                    <p class="feed-kicker">Dieynaba Baldé · Étudiante en informatique</p>
                    <h2 class="feed-title feed-title--xl" lang="wo">Dalal ak <span class="feed-hl">jàmm.</span></h2>
                    <p class="feed-text">Juste une étudiante en DIT1 Informatique à l'ESP de Dakar qui conçoit et déploie des applications web et Java.</p>
                    <p class="feed-status">À la recherche d'une alternance à Dakar</p>
                    <p class="feed-label">Tu viens pour…</p>
                    <div class="feed-chips">
                        <button type="button" class="feed-chip" data-goto="challenge">Voir mes projets</button>
                        ${skills.length ? '<button type="button" class="feed-chip" data-goto="competences">Mes compétences</button>' : ""}
                        <button type="button" class="feed-chip" data-goto="apropos">Me connaître</button>
                        <button type="button" class="feed-chip feed-chip--accent" data-goto="contact">M'écrire</button>
                    </div>`
            },
            {
                key: "apropos", label: "À propos", theme: "morning", tone: "light",
                html: `
                    <figure class="feed-portrait">
                        <span class="feed-portrait-bg" aria-hidden="true"></span>
                        <div class="feed-portrait-frame"><img src="images/photo.jpg" alt="Portrait de Dieynaba Baldé" width="300" height="300" loading="lazy"></div>
                    </figure>
                    <p class="feed-kicker">À propos</p>
                    <h2 class="feed-title">Curieuse, avant tout</h2>
                    <p class="feed-text">J'aime comprendre comment les choses fonctionnent, les expérimenter, puis essayer à mon tour de construire.</p>
                    <ul class="feed-tags">
                        <li>DIT Informatique · ESP</li>
                        <li>Stage de 3 mois chez InTouch Group</li>
                        <li>DUT en génie logiciel</li>
                    </ul>`
            }
        ];

        if (skills.length) list.push(skillsScreen(skills));

        list.push(
            {
                key: "challenge", label: "Sénégal Challenge", theme: "noon", tone: "light",
                repo: "https://github.com/jeynita/senegal-challenge",
                html: project(
                    "images/senegal-challenge.jpg", "Capture d'écran du jeu Sénégal Challenge", "senegal-challenge.netlify.app",
                    "Jeu web · HTML, CSS, JavaScript", "Sénégal Challenge",
                    "Jeu de mime et de devinettes entre amis, sur un seul téléphone : duos au hasard, saladier de mots, chrono et scores.",
                    '<a class="feed-btn feed-btn--primary" href="https://senegal-challenge.netlify.app" target="_blank" rel="noopener">Jouer</a>' +
                    '<a class="feed-btn" href="https://github.com/jeynita/senegal-challenge" target="_blank" rel="noopener">Code source</a>'
                )
            },
            {
                key: "sensante", label: "SénSanté", theme: "noon", tone: "light",
                repo: "https://github.com/jeynita/sensante",
                html: project(
                    "images/sensante.jpg", "Interface web de SénSanté", "sensante · interface web",
                    "Machine Learning · Python, FastAPI", "SénSanté",
                    "Pré-diagnostic par Machine Learning : à partir des symptômes, le modèle prédit paludisme, grippe ou typhoïde, via une API FastAPI. Projet académique, il ne remplace pas un avis médical.",
                    '<a class="feed-btn" href="https://github.com/jeynita/sensante" target="_blank" rel="noopener">Code source</a>'
                )
            },
            {
                key: "biblio", label: "Application Bibliothèque", theme: "afternoon", tone: "light",
                repo: "https://github.com/jeynita/application-bibliotheque",
                html: project(
                    "", "", "",
                    "Application Java · Gestion de bibliothèque", "Application Bibliothèque",
                    "Application Java de gestion de bibliothèque, réalisée à l'École Supérieure Polytechnique de Dakar.",
                    '<a class="feed-btn" href="https://github.com/jeynita/application-bibliotheque" target="_blank" rel="noopener">Code source</a>'
                )
            },
            {
                key: "actu", label: "Site Actu Dynamique", theme: "afternoon", tone: "light",
                repo: "https://github.com/jeynita/Site_Actu_Dynamique",
                html: project(
                    "images/site-actu-dynamique.jpg", "Page d'accueil du Site Actu Dynamique", "localhost/Site_Actu_Dynamique",
                    "Site web dynamique · PHP, MySQL", "Site Actu Dynamique",
                    "Site d'actualité avec trois profils (visiteur, éditeur, administrateur), sessions et requêtes préparées contre les injections SQL.",
                    '<a class="feed-btn" href="https://github.com/jeynita/Site_Actu_Dynamique" target="_blank" rel="noopener">Code source</a>'
                )
            },
            {
                key: "engagement", label: "Engagement", theme: "sunset", tone: "light",
                html: `
                    <p class="feed-kicker">Engagement</p>
                    <h2 class="feed-title">Au-delà du code</h2>
                    <ul class="feed-list">
                        <li>
                            <strong>Hackathon du Musée des Civilisations Noires</strong>
                            <span>J'ai participé à un hackathon réalisé pour le MCN, à Dakar.</span>
                        </li>
                        <li>
                            <strong>Club Synapse, ESP</strong>
                            <span>Membre du club, j'ai participé à plusieurs événements, dont l'organisation du 60e anniversaire de l'école.</span>
                        </li>
                    </ul>`
            },
            {
                key: "contact", label: "Contact", theme: "night", tone: "dark",
                html: `
                    <p class="feed-kicker">Tu es arrivé(e) au bout !</p>
                    <h2 class="feed-title">Travaillons ensemble</h2>
                    <p class="feed-text">Si mon profil t'intéresse, n'hésite pas à m'écrire. J'ai hâte de te lire !</p>
                    <div class="feed-links feed-links--stack">
                        <a class="feed-btn feed-btn--primary" href="mailto:dieynababalde362@gmail.com">Envoyer un e-mail</a>
                        <a class="feed-btn" href="docs/cv-dieynaba-balde.pdf" target="_blank" rel="noopener">Consulter mon CV</a>
                        <a class="feed-btn" href="https://www.linkedin.com/in/dieynaba-balde-01b881343" target="_blank" rel="noopener">LinkedIn</a>
                        <a class="feed-btn" href="https://github.com/jeynita" target="_blank" rel="noopener">GitHub</a>
                    </div>`
            }
        );

        return list;
    }

    /* ---------- Décor : formes qui dérivent, étoiles ---------- */

    function decoMarkup(index) {
        const shapes = ["dot", "ring", "tri", "zig"];
        const spots = [[10, 16, -34], [80, 58, 46], [34, 90, 22]];

        return spots.map(([x, y, depth], k) => {
            const shape = shapes[(index + k) % shapes.length];
            const shift = (index * 11) % 14;
            const left = x + (k % 2 ? -shift : shift);

            return `<span class="feed-deco feed-deco--${shape}" aria-hidden="true" style="--x:${left}%;--y:${y}%;--d:${depth}"></span>`;
        }).join("");
    }

    function starsMarkup() {
        let stars = "";

        for (let k = 0; k < 18; k++) {
            stars += `<i style="--x:${(k * 37 + 11) % 96}%;--y:${(k * 53 + 7) % 58}%;--t:${(k % 5) * 0.5}s"></i>`;
        }

        return stars;
    }

    /* ---------- État ---------- */

    let SCREENS = [];
    let THEMES = [];
    let COUNT = 0;

    let overlay = null;
    let frame = null;
    let scroller = null;
    let screens = [];
    let bars = [];
    let sky = [];
    let counter = null;
    let likeButton = null;
    let codeButton = null;
    let nextButton = null;
    let hint = null;
    let toast = null;
    let live = null;
    let confettiLayer = null;
    let drawBox = null;

    let current = 0;
    let isOpen = false;
    let opener = null;
    let toastTimer = null;
    let lastBurst = 0;
    let lastSkill = -1;
    let celebrated = false;
    let ticking = false;
    let inertElements = [];

    const liked = new Set();

    /* ---------- Titres : apparition mot à mot ---------- */

    function splitWords(element) {
        const label = element.textContent.replace(/\s+/g, " ").trim();
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        const nodes = [];
        let index = 0;

        while (walker.nextNode()) nodes.push(walker.currentNode);

        nodes.forEach((node) => {
            const fragment = document.createDocumentFragment();

            node.textContent.split(/(\s+)/).forEach((part) => {
                if (!part) return;

                if (/^\s+$/.test(part)) {
                    fragment.appendChild(document.createTextNode(" "));
                    return;
                }

                const span = document.createElement("span");
                span.className = "w";
                span.setAttribute("aria-hidden", "true");
                span.style.setProperty("--i", String(index++));
                span.textContent = part;
                fragment.appendChild(span);
            });

            node.replaceWith(fragment);
        });

        element.setAttribute("aria-label", label);
    }

    /* ---------- Construction (au premier clic seulement) ---------- */

    function build() {
        SCREENS = buildScreens();
        THEMES = [...new Set(SCREENS.map((screen) => screen.theme))];
        COUNT = SCREENS.length;

        overlay = document.createElement("div");
        overlay.className = "feed";
        overlay.hidden = true;
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-label", "Portfolio en mode swipe");

        const skyLayers = THEMES.map((theme) => `<i data-theme="${theme}"></i>`).join("");

        const barButtons = SCREENS.map((screen, index) =>
            `<button type="button" class="feed-bar" aria-label="Écran ${index + 1} sur ${COUNT} : ${screen.label}"></button>`
        ).join("");

        const screenSections = SCREENS.map((screen, index) => `
            <section class="feed-screen" data-tone="${screen.tone}" aria-label="${screen.label}">
                ${decoMarkup(index)}
                <div class="feed-num" aria-hidden="true">${String(index + 1).padStart(2, "0")}</div>
                <div class="feed-card${screen.bare ? " feed-card--bare" : ""}">${screen.html}</div>
            </section>`
        ).join("");

        overlay.innerHTML = `
            <div class="feed-frame" data-tone="light">
                <div class="feed-sky" aria-hidden="true">${skyLayers}</div>
                <div class="feed-sun" aria-hidden="true"></div>
                <div class="feed-stars" aria-hidden="true">${starsMarkup()}</div>

                <div class="feed-scroller" tabindex="-1">${screenSections}</div>

                <div class="feed-top">
                    <div class="feed-bars">${barButtons}</div>
                    <div class="feed-meta">
                        <span class="feed-counter" aria-hidden="true"></span>
                        <button type="button" class="feed-close">${ICONS.close}<span>Quitter</span></button>
                    </div>
                </div>

                <div class="feed-actions">
                    <button type="button" class="feed-action feed-action--like" aria-pressed="false">
                        <span class="feed-ico">${ICONS.heart}</span><span>J'aime</span>
                    </button>
                    <a class="feed-action feed-action--code" target="_blank" rel="noopener" aria-label="Voir le code source" hidden>
                        <span class="feed-ico">${ICONS.code}</span><span>Code</span>
                    </a>
                    <button type="button" class="feed-action feed-action--next" aria-label="Écran suivant">
                        <span class="feed-ico">${ICONS.down}</span><span>Suite</span>
                    </button>
                    <button type="button" class="feed-action feed-action--share">
                        <span class="feed-ico">${ICONS.share}</span><span>Partager</span>
                    </button>
                </div>

                <p class="feed-hint" aria-hidden="true">${ICONS.arrow}<span>Glisse vers le haut</span></p>
                <p class="feed-toast" role="status"></p>
                <p class="feed-live" role="status" aria-live="polite"></p>
                <div class="feed-confetti-layer" aria-hidden="true"></div>
            </div>`;

        document.body.appendChild(overlay);

        frame = overlay.querySelector(".feed-frame");
        scroller = overlay.querySelector(".feed-scroller");
        screens = Array.from(overlay.querySelectorAll(".feed-screen"));
        bars = Array.from(overlay.querySelectorAll(".feed-bar"));
        sky = Array.from(overlay.querySelectorAll(".feed-sky i"));
        counter = overlay.querySelector(".feed-counter");
        likeButton = overlay.querySelector(".feed-action--like");
        codeButton = overlay.querySelector(".feed-action--code");
        nextButton = overlay.querySelector(".feed-action--next");
        hint = overlay.querySelector(".feed-hint");
        toast = overlay.querySelector(".feed-toast");
        live = overlay.querySelector(".feed-live");
        confettiLayer = overlay.querySelector(".feed-confetti-layer");
        drawBox = overlay.querySelector(".feed-draw");

        overlay.querySelectorAll(".feed-title").forEach(splitWords);

        bars.forEach((bar, index) => bar.addEventListener("click", () => goTo(index)));

        overlay.querySelector(".feed-close").addEventListener("click", close);
        likeButton.addEventListener("click", () => toggleLike());
        nextButton.addEventListener("click", () => goTo(current >= COUNT - 1 ? 0 : current + 1));
        overlay.querySelector(".feed-action--share").addEventListener("click", share);

        // Raccourcis de l'accueil et compétences à toucher.
        scroller.addEventListener("click", (event) => {
            const shortcut = event.target.closest("[data-goto]");

            if (shortcut) {
                const index = SCREENS.findIndex((screen) => screen.key === shortcut.dataset.goto);
                if (index >= 0) goTo(index);
                return;
            }

            const skill = event.target.closest("[data-skill]");

            if (skill) {
                showSkill(Number(skill.dataset.skill));
                return;
            }

            if (event.target.closest("[data-draw]")) drawSkill();
        });

        // L'écran visible à plus de 60 % devient l'écran actif.
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) setActive(screens.indexOf(entry.target));
            });
        }, { root: scroller, threshold: 0.6 });

        screens.forEach((screen) => observer.observe(screen));

        scroller.addEventListener("scroll", () => {
            if (scroller.scrollTop > 20) hint.classList.add("is-gone");

            if (!reduceMotion && !ticking) {
                ticking = true;
                requestAnimationFrame(updateParallax);
            }
        }, { passive: true });

        // Double toucher (téléphone) ou double clic (ordinateur) : un cœur.
        let lastTap = 0;
        let lastX = 0;
        let lastY = 0;

        scroller.addEventListener("pointerup", (event) => {
            if (event.pointerType === "mouse" || event.target.closest("a, button")) return;

            const closeInTime = event.timeStamp - lastTap < 320;
            const closeInSpace = Math.hypot(event.clientX - lastX, event.clientY - lastY) < 40;

            if (closeInTime && closeInSpace) {
                burst(event.clientX, event.clientY);
                toggleLike(true);
                lastTap = 0;
            } else {
                lastTap = event.timeStamp;
                lastX = event.clientX;
                lastY = event.clientY;
            }
        });

        scroller.addEventListener("dblclick", (event) => {
            if (event.target.closest("a, button")) return;
            burst(event.clientX, event.clientY);
            toggleLike(true);
        });
    }

    /* ---------- Parallaxe : chaque écran réagit au défilement ---------- */

    function updateParallax() {
        ticking = false;

        const height = scroller.clientHeight;

        screens.forEach((screen) => {
            const offset = (screen.offsetTop - scroller.scrollTop) / height;

            if (Math.abs(offset) > 1.2) return;

            screen.style.setProperty("--s", offset.toFixed(3));
            screen.style.setProperty("--sa", Math.abs(offset).toFixed(3));
        });
    }

    /* ---------- Navigation ---------- */

    function goTo(index) {
        const target = screens[Math.max(0, Math.min(COUNT - 1, index))];

        scroller.scrollTo({
            top: target.offsetTop,
            behavior: reduceMotion ? "auto" : "smooth"
        });
    }

    function setActive(index) {
        if (index < 0) return;

        current = index;

        const screen = SCREENS[index];
        const isLast = index === COUNT - 1;

        screens.forEach((element, i) => element.classList.toggle("is-active", i === index));

        bars.forEach((bar, i) => {
            bar.classList.toggle("is-done", i <= index);
            bar.toggleAttribute("aria-current", i === index);
        });

        sky.forEach((layer) => layer.classList.toggle("is-on", layer.dataset.theme === screen.theme));

        frame.dataset.tone = screen.tone;
        frame.style.setProperty("--p", COUNT > 1 ? index / (COUNT - 1) : 0);
        counter.textContent = `${index + 1} / ${COUNT}`;
        live.textContent = `Écran ${index + 1} sur ${COUNT} : ${screen.label}`;

        if (screen.repo) {
            codeButton.href = screen.repo;
            codeButton.hidden = false;
        } else {
            codeButton.hidden = true;
        }

        // Sur le dernier écran, le bouton ramène au début.
        nextButton.classList.toggle("is-up", isLast);
        nextButton.setAttribute("aria-label", isLast ? "Retour au premier écran" : "Écran suivant");
        nextButton.lastElementChild.textContent = isLast ? "Début" : "Suite";

        updateLike();

        if (screen.key === "contact" && !celebrated) {
            celebrated = true;
            setTimeout(confetti, 350);
        }
    }

    /* ---------- Compétences à toucher ---------- */

    function showSkill(index) {
        const skills = getSkills();
        const skill = skills[index];

        if (!skill || !drawBox) return;

        lastSkill = index;

        overlay.querySelectorAll("[data-skill]").forEach((chip) => {
            chip.classList.toggle("is-active", Number(chip.dataset.skill) === index);
        });

        drawBox.querySelector("strong").textContent = skill.name;
        drawBox.querySelector("span").textContent = skill.proof;

        drawBox.classList.remove("is-pop");
        void drawBox.offsetWidth;
        drawBox.classList.add("is-pop");
    }

    function drawSkill() {
        const skills = getSkills();

        if (!skills.length) return;

        let index;

        do {
            index = Math.floor(Math.random() * skills.length);
        } while (index === lastSkill && skills.length > 1);

        showSkill(index);

        if (navigator.vibrate && !reduceMotion) navigator.vibrate(10);
    }

    /* ---------- Cœur, confettis, partage ---------- */

    function updateLike() {
        const isLiked = liked.has(current);

        likeButton.classList.toggle("is-liked", isLiked);
        likeButton.setAttribute("aria-pressed", String(isLiked));
    }

    function toggleLike(forceOn = false) {
        if (forceOn) {
            liked.add(current);
        } else if (liked.has(current)) {
            liked.delete(current);
        } else {
            liked.add(current);
        }

        if (navigator.vibrate && !reduceMotion) navigator.vibrate(12);

        updateLike();
    }

    function burst(clientX, clientY) {
        if (reduceMotion || Date.now() - lastBurst < 400) return;

        lastBurst = Date.now();

        const rect = frame.getBoundingClientRect();
        const heart = document.createElement("span");

        heart.className = "feed-burst";
        heart.innerHTML = ICONS.heart;
        heart.style.left = `${clientX - rect.left}px`;
        heart.style.top = `${clientY - rect.top}px`;

        frame.appendChild(heart);

        heart.addEventListener("animationend", () => heart.remove());
        setTimeout(() => heart.remove(), 1200);
    }

    // Petite fête à l'arrivée sur le dernier écran (une seule fois).
    function confetti() {
        if (reduceMotion || !confettiLayer) return;

        const colors = ["#E3AE55", "#C0592F", "#4F8A8B", "#FBF6EC"];
        const pieces = 22;

        for (let k = 0; k < pieces; k++) {
            const piece = document.createElement("i");
            const angle = (Math.PI * 2 * k) / pieces + Math.random() * 0.4;
            const distance = 90 + Math.random() * 120;

            piece.className = "feed-confetti";
            piece.style.background = colors[k % colors.length];
            piece.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
            piece.style.setProperty("--dy", `${Math.sin(angle) * distance - 40}px`);
            piece.style.setProperty("--r", `${Math.random() * 540 - 270}deg`);

            piece.addEventListener("animationend", () => piece.remove());
            confettiLayer.appendChild(piece);
        }
    }

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("is-visible");

        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
    }

    async function share() {
        const data = {
            title: "Portfolio de Dieynaba Baldé",
            text: "Dalal ak jàmm ! Découvre mon portfolio.",
            url: location.href.split("#")[0]
        };

        if (navigator.share) {
            try {
                await navigator.share(data);
                return;
            } catch (error) {
                if (error.name === "AbortError") return;
            }
        }

        try {
            await navigator.clipboard.writeText(data.url);
            showToast("Lien copié");
        } catch (error) {
            showToast(data.url);
        }
    }

    /* ---------- Ouverture et fermeture ---------- */

    function open(trigger) {
        if (isOpen) return;

        if (!overlay) build();

        opener = trigger || null;
        isOpen = true;

        // Le reste de la page devient inaccessible au clavier et aux lecteurs d'écran.
        inertElements = Array.from(document.body.children).filter((element) =>
            element !== overlay && !element.inert
        );
        inertElements.forEach((element) => { element.inert = true; });

        overlay.hidden = false;
        overlay.classList.add("is-open");
        document.body.style.overflow = "hidden";

        scroller.scrollTop = current * scroller.clientHeight;
        setActive(current);

        if (!reduceMotion) updateParallax();

        overlay.querySelector(".feed-close").focus({ preventScroll: true });

        updateFab();
    }

    function close() {
        if (!isOpen) return;

        isOpen = false;

        overlay.classList.remove("is-open");
        overlay.hidden = true;
        document.body.style.overflow = "";

        inertElements.forEach((element) => { element.inert = false; });
        inertElements = [];

        if (opener && document.contains(opener)) opener.focus({ preventScroll: true });

        updateFab();
    }

    document.addEventListener("keydown", (event) => {
        if (!isOpen) return;

        switch (event.key) {
            case "Escape":
                close();
                break;
            case "ArrowDown":
            case "PageDown":
                event.preventDefault();
                goTo(current + 1);
                break;
            case "ArrowUp":
            case "PageUp":
                event.preventDefault();
                goTo(current - 1);
                break;
            default:
        }
    });

    /* ---------- Boutons d'ouverture ---------- */

    document.querySelectorAll("[data-feed-open]").forEach((trigger) => {
        trigger.addEventListener("click", () => open(trigger));
    });

    /* ---------- Bouton fixe « Découvrir en swipe » ---------- */

    const fab = document.createElement("button");
    fab.type = "button";
    fab.className = "feed-fab";
    fab.textContent = "Découvrir en swipe";
    document.body.appendChild(fab);

    fab.addEventListener("click", () => open(fab));

    let heroVisible = true;
    let contactVisible = false;

    function updateFab() {
        fab.classList.toggle("is-visible", !isOpen && !heroVisible && !contactVisible);
    }

    // Caché tant que le bouton de l'accueil est visible, et près de la section Contact.
    const heroTrigger = document.querySelector(".hero [data-feed-open]");
    const contactSection = document.getElementById("contact");

    if (heroTrigger) {
        new IntersectionObserver(([entry]) => {
            heroVisible = entry.isIntersecting;
            updateFab();
        }).observe(heroTrigger);
    } else {
        heroVisible = false;
        updateFab();
    }

    if (contactSection) {
        new IntersectionObserver(([entry]) => {
            contactVisible = entry.isIntersecting;
            updateFab();
        }, { threshold: 0.15 }).observe(contactSection);
    }
})();