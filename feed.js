/* =========================================
   MODE FEED (façon TikTok)
   Le contenu est construit seulement quand le visiteur clique
   sur « Voir en mode feed » : rien n'alourdit le premier affichage.
========================================= */

(() => {
    "use strict";

    const triggers = document.querySelectorAll("[data-feed-open]");
    if (!triggers.length) return;

    // Sans <dialog>, on cache le bouton plutôt que de proposer quelque chose qui ne marche pas.
    if (typeof HTMLDialogElement === "undefined") {
        triggers.forEach((t) => { t.hidden = true; });
        return;
    }

    const SITE_URL = "https://jeynita.github.io/mon-portfolio/";
    const MAIL = "mailto:dieynababalde362@gmail.com";

    /* ---------- Contenu (textes courts, tirés du portfolio) ---------- */

    const SLIDES = [
        {
            theme: "sand", kicker: "Salut", lang: "wo", sticker: "Bienvenue",
            title: "Dalal ak <em>jàmm.</em>",
            text: "Étudiante en informatique à l'ESP de Dakar. Je construis des applis, de l'idée à la mise en ligne.",
            chips: ["Alternance recherchée", "Dakar"]
        },
        {
            theme: "ochre", kicker: "À propos", sticker: "C'est moi !",
            title: "Une tête <em>curieuse</em>",
            text: "J'aime comprendre comment les choses fonctionnent, les expérimenter, puis essayer à mon tour de construire.",
            chips: ["DIT Informatique · ESP", "Stage InTouch Group", "DUT génie logiciel"],
            image: { src: "images/photo.jpg", alt: "Portrait de Dieynaba Baldé", portrait: true }
        },
        {
            theme: "clay", kicker: "Projet 01 · Jeu web", sticker: "À jouer !",
            image: { src: "images/senegal-challenge.jpg", alt: "Capture du jeu Sénégal Challenge" },
            title: "Sénégal <em>Challenge</em>",
            text: "Un jeu de mime à jouer entre amis, sur un seul téléphone.",
            chips: ["HTML", "CSS", "JavaScript"],
            actions: [
                { label: "Jouer", href: "https://senegal-challenge.netlify.app", main: true },
                { label: "Code source", href: "https://github.com/jeynita/senegal-challenge" }
            ],
            code: "https://github.com/jeynita/senegal-challenge"
        },
        {
            theme: "ink", kicker: "Projet 02 · Machine Learning",
            image: { src: "images/sensante.jpg", alt: "Interface web de SénSanté" },
            title: "Sén<em>Santé</em>",
            text: "Tu saisis des symptômes, un modèle prédit la maladie la plus probable.",
            note: "Projet académique. Ne remplace pas un avis médical.",
            chips: ["Python", "FastAPI", "Machine Learning"],
            actions: [{ label: "Code source", href: "https://github.com/jeynita/sensante", main: true }],
            code: "https://github.com/jeynita/sensante"
        },
        {
            theme: "ochre", kicker: "Projet 03 · Site dynamique",
            image: { src: "images/site-actu-dynamique.jpg", alt: "Page d'accueil du Site Actu Dynamique" },
            title: "Site Actu <em>Dynamique</em>",
            text: "Un site d'actualité avec trois profils : visiteur, éditeur et administrateur.",
            chips: ["PHP", "MySQL", "JavaScript"],
            actions: [{ label: "Code source", href: "https://github.com/jeynita/Site_Actu_Dynamique", main: true }],
            code: "https://github.com/jeynita/Site_Actu_Dynamique"
        },
        {
            theme: "sand", kicker: "Projet 04 · Java",
            title: "Application <em>Bibliothèque</em>",
            text: "Une application Java de gestion de bibliothèque, réalisée à l'ESP.",
            chips: ["Java"],
            actions: [{ label: "Code source", href: "https://github.com/jeynita/application-bibliotheque", main: true }],
            code: "https://github.com/jeynita/application-bibliotheque"
        },
        {
            theme: "clay", kicker: "Engagement", sticker: "Ensemble",
            title: "Pas que du <em>code</em>",
            text: "Hackathon du Musée des Civilisations Noires. Club Synapse de l'ESP, dont l'organisation du 60e anniversaire de l'école.",
            chips: ["Hackathon", "Vie associative"]
        },
        {
            theme: "ink", kicker: "Fin du feed", sticker: "Écris-moi",
            title: "Tu es arrivé(e) au <em>bout !</em>",
            text: "Si mon profil t'intéresse, écris-moi. J'ai hâte de te lire !",
            actions: [
                { label: "Envoyer un e-mail", href: MAIL, main: true },
                { label: "LinkedIn", href: "https://www.linkedin.com/in/dieynaba-balde-01b881343" },
                { label: "Mon CV", href: "docs/cv-dieynaba-balde.pdf" }
            ]
        }
    ];

    /* ---------- Petits outils ---------- */

    const SVG = {
        heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.3C1.1 8.3 3 5 6.3 5c2 0 3.5 1.1 4.2 2.4h3C14.2 6.1 15.7 5 17.7 5 21 5 22.9 8.3 21.5 11.7 19.5 16.4 12 21 12 21z"/></svg>',
        code: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m14 4-4 16"/></svg>',
        share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/></svg>'
    };

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    function setReveal(node, order) {
        node.classList.add("reveal");
        node.style.setProperty("--d", order);
        return node;
    }

    /* ---------- Construction ---------- */

    let dialog = null;
    let scroller = null;
    let bars = [];
    let slideEls = [];
    let active = 0;
    let toastTimer = null;
    const liked = new Set();

    function buildSlide(data, index) {
        const slide = el("section", `feed-slide t-${data.theme}`);
        slide.setAttribute("aria-label", `Écran ${index + 1} sur ${SLIDES.length}`);

        slide.appendChild(el("span", "feed-num", String(index + 1).padStart(2, "0")));

        const card = el("div", "feed-card");
        let order = 0;
        if (data.image) {
            const img = el("img", `feed-image${data.image.portrait ? " is-portrait" : ""}`);
            img.src = data.image.src;
            img.alt = data.image.alt;
            img.width = data.image.portrait ? 120 : 400;
            img.height = data.image.portrait ? 120 : 150;
            img.decoding = "async";
            if (index > 1) img.loading = "lazy";
            card.appendChild(setReveal(img, order++));
        }

        card.appendChild(setReveal(el("span", "feed-kicker", data.kicker), order++));

        const title = el("h2", "feed-title");
        title.innerHTML = data.title; // contenu statique défini dans ce fichier
        if (data.lang) title.lang = data.lang;
        card.appendChild(setReveal(title, order++));

        card.appendChild(setReveal(el("p", "feed-text", data.text), order++));
        if (data.note) card.appendChild(setReveal(el("p", "feed-note", data.note), order++));

        if (data.chips) {
            const list = el("ul", "feed-chips");
            data.chips.forEach((chip) => list.appendChild(el("li", "", chip)));
            card.appendChild(setReveal(list, order++));
        }

        if (data.actions) {
            const row = el("div", "feed-cta-row");
            data.actions.forEach((action) => {
                const link = el("a", `feed-cta${action.main ? " is-main" : ""}`, action.label);
                link.href = action.href;
                if (!action.href.startsWith("mailto:")) {
                    link.target = "_blank";
                    link.rel = "noopener";
                }
                row.appendChild(link);
            });
            card.appendChild(setReveal(row, order++));
        }

        slide.appendChild(card);

        if (data.sticker) slide.appendChild(el("span", "feed-sticker", data.sticker));

        if (index === 0) slide.appendChild(el("span", "feed-swipe", "Glisse vers le haut ↑"));

        slide.appendChild(buildRail(data, index));
        return slide;
    }

    function buildRail(data, index) {
        const rail = el("div", "feed-rail");

        const like = el("button", "feed-like");
        like.type = "button";
        like.setAttribute("aria-label", "J'aime cet écran");
        like.setAttribute("aria-pressed", "false");
        like.innerHTML = SVG.heart;
        like.addEventListener("click", () => toggleLike(index));
        rail.appendChild(like);

        if (data.code) {
            const code = el("a");
            code.href = data.code;
            code.target = "_blank";
            code.rel = "noopener";
            code.setAttribute("aria-label", "Voir le code source");
            code.innerHTML = SVG.code;
            rail.appendChild(code);
        }

        const share = el("button");
        share.type = "button";
        share.setAttribute("aria-label", "Partager le portfolio");
        share.innerHTML = SVG.share;
        share.addEventListener("click", sharePortfolio);
        rail.appendChild(share);

        return rail;
    }

    function build() {
        dialog = el("dialog", "feed-dialog");
        dialog.setAttribute("aria-label", "Portfolio en mode feed");

        const phone = el("div", "feed-phone");

        const top = el("div", "feed-top");
        const progress = el("div", "feed-progress");
        progress.setAttribute("aria-hidden", "true");
        bars = SLIDES.map(() => progress.appendChild(el("i")));

        const quit = el("button", "feed-quit", "Quitter");
        quit.type = "button";
        quit.addEventListener("click", () => dialog.close());

        top.append(progress, quit);

        scroller = el("div", "feed-scroller");
        scroller.tabIndex = 0;
        scroller.setAttribute("aria-label", "Écrans du portfolio, défile vers le bas");

        slideEls = SLIDES.map((data, i) => scroller.appendChild(buildSlide(data, i)));

        phone.append(scroller, top);
        dialog.appendChild(phone);
        document.body.appendChild(dialog);

        observeSlides();
        bindGestures();

        dialog.addEventListener("keydown", onKey);
        dialog.addEventListener("close", () => { document.body.style.overflow = ""; });
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) dialog.close();
        });
    }

    /* ---------- Écran actif et barre de progression ---------- */

    function observeSlides() {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                active = slideEls.indexOf(entry.target);
                slideEls.forEach((s, i) => s.classList.toggle("is-active", i === active));
                bars.forEach((bar, i) => bar.classList.toggle("is-done", i <= active));
            });
        }, { root: scroller, threshold: 0.6 });

        slideEls.forEach((slide) => io.observe(slide));
    }

    /* ---------- J'aime, double tap et partage ---------- */

    function setLike(index, value) {
        if (value) liked.add(index); else liked.delete(index);
        const button = slideEls[index].querySelector(".feed-like");
        button.setAttribute("aria-pressed", String(value));
    }

    function toggleLike(index) {
        setLike(index, !liked.has(index));
    }

    function burst(slide, x, y) {
        const heart = el("span", "feed-burst");
        heart.innerHTML = SVG.heart;
        heart.style.left = `${x}px`;
        heart.style.top = `${y}px`;
        heart.addEventListener("animationend", () => heart.remove());
        slide.appendChild(heart);
    }

    function bindGestures() {
        let lastTap = { time: 0, x: 0, y: 0 };

        scroller.addEventListener("pointerup", (event) => {
            if (event.target.closest("a, button")) return;

            const now = Date.now();
            const close = Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 40;

            if (now - lastTap.time < 300 && close) {
                const slide = event.target.closest(".feed-slide");
                if (!slide) return;
                const rect = slide.getBoundingClientRect();
                burst(slide, event.clientX - rect.left, event.clientY - rect.top);
                setLike(slideEls.indexOf(slide), true);
                lastTap.time = 0;
            } else {
                lastTap = { time: now, x: event.clientX, y: event.clientY };
            }
        });
    }

    function toast(message) {
        const old = dialog.querySelector(".feed-toast");
        if (old) old.remove();
        clearTimeout(toastTimer);

        const note = el("div", "feed-toast", message);
        note.setAttribute("role", "status");
        dialog.querySelector(".feed-phone").appendChild(note);
        toastTimer = setTimeout(() => note.remove(), 2200);
    }

    async function sharePortfolio() {
        const data = {
            title: "Portfolio de Dieynaba Baldé",
            text: "Dalal ak jàmm ! Le portfolio de Dieynaba Baldé, étudiante en informatique à Dakar.",
            url: SITE_URL
        };

        try {
            if (navigator.share) {
                await navigator.share(data);
            } else {
                await navigator.clipboard.writeText(SITE_URL);
                toast("Lien copié !");
            }
        } catch (error) {
            // Partage annulé : rien à faire.
        }
    }

    /* ---------- Clavier ---------- */

    function onKey(event) {
        const keys = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };
        const step = keys[event.key];
        if (!step) return;

        event.preventDefault();
        const next = Math.min(Math.max(active + step, 0), SLIDES.length - 1);
        slideEls[next].scrollIntoView({ block: "start" });
    }

    /* ---------- Ouverture ---------- */

    function open() {
        if (!dialog) build();

        dialog.showModal();
        document.body.style.overflow = "hidden";

        scroller.scrollTop = 0;
        slideEls.forEach((s, i) => s.classList.toggle("is-active", i === 0));
        bars.forEach((bar, i) => bar.classList.toggle("is-done", i === 0));
        active = 0;
        scroller.focus({ preventScroll: true });
    }

    triggers.forEach((trigger) => trigger.addEventListener("click", open));

    /* ---------- Bouton fixe sur l'écran ---------- */
    // Reste visible pendant tout le défilement ; il se cache tant que le bouton de l'accueil est visible.

    const heroButton = triggers[0];
    const floating = el("button", "btn btn-feed feed-float", heroButton.textContent.trim() || "Découvrir en swipe");
    floating.type = "button";
    floating.classList.add("is-hidden");
    floating.addEventListener("click", open);
    document.body.appendChild(floating);

    if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => {
            floating.classList.toggle("is-hidden", entry.isIntersecting);
        }, { threshold: 0.5 }).observe(heroButton);
    } else {
        floating.classList.remove("is-hidden");
    }
})();