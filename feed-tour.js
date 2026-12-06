/* =========================================
   MINI-VISITE GUIDÉE DU MODE SWIPE
   S'affiche à la première ouverture du feed, puis reste disponible
   avec le bouton « Aide ». Fonctionne avec feed.js (v2), sans le modifier.
========================================= */

(() => {
    "use strict";

    const STORAGE_KEY = "portfolio-feed-tour-done";

    const STEPS = [
        {
            selector: ".feed-bars",
            pad: 6,
            title: "Avance à ton rythme",
            text: "Glisse vers le haut pour passer à l'écran suivant. Les barres du haut te laissent sauter directement à un écran."
        },
        {
            selector: ".feed-action--like",
            pad: 6,
            title: "Un coup de cœur ?",
            text: "Touche le cœur, ou double-touche un écran, pour dire que tu aimes."
        },
        {
            selector: ".feed-action--next",
            pad: 6,
            title: "Pas envie de glisser ?",
            text: "« Suite » fait défiler à ta place. Sur le dernier écran, il te ramène au début."
        },
        {
            selector: ".feed-close",
            pad: 6,
            title: "Quitte quand tu veux",
            text: "Ce bouton te ramène au portfolio. La touche Échap fait pareil."
        }
    ];

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let feed = null;
    let frame = null;
    let layer = null;
    let spot = null;
    let card = null;
    let badge = null;
    let title = null;
    let text = null;
    let skipButton = null;
    let nextButton = null;

    let wasOpen = false;
    let active = false;
    let steps = [];
    let index = 0;
    let startTimer = 0;

    /* ---------- Mémorisation ---------- */

    function isDone() {
        try {
            return localStorage.getItem(STORAGE_KEY) === "1";
        } catch (error) {
            return false;
        }
    }

    function setDone() {
        try {
            localStorage.setItem(STORAGE_KEY, "1");
        } catch (error) {
            /* Stockage indisponible : la visite sera reproposée. */
        }
    }

    /* ---------- Outils ---------- */

    function make(tag, className, content) {
        const node = document.createElement(tag);

        if (className) node.className = className;
        if (content) node.textContent = content;

        return node;
    }

    function isVisible(element) {
        return Boolean(element) && !element.hidden && element.getClientRects().length > 0;
    }

    function clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    /* ---------- Interface ---------- */

    function build() {
        layer = make("div", "feed-coach");
        spot = make("div", "feed-coach-spot");

        card = make("section", "feed-coach-card");
        card.setAttribute("role", "dialog");
        card.setAttribute("aria-label", "Aide du mode swipe");

        badge = make("p", "feed-kicker");
        title = make("h2", "feed-coach-title");
        text = make("p", "feed-coach-text");
        text.setAttribute("aria-live", "polite");

        const footer = make("div", "feed-coach-footer");

        skipButton = make("button", "feed-btn", "Passer");
        skipButton.type = "button";

        nextButton = make("button", "feed-btn feed-btn--primary");
        nextButton.type = "button";

        footer.append(skipButton, nextButton);
        card.append(badge, title, text, footer);
        layer.append(spot, card);
        frame.appendChild(layer);

        skipButton.addEventListener("click", () => end(true));
        nextButton.addEventListener("click", next);
    }

    function place() {
        const step = steps[index];
        const element = frame.querySelector(step.selector);
        const frameRect = frame.getBoundingClientRect();
        const rect = element.getBoundingClientRect();
        const pad = step.pad || 6;

        const left = rect.left - frameRect.left - pad;
        const top = rect.top - frameRect.top - pad;
        const width = rect.width + pad * 2;
        const height = rect.height + pad * 2;

        spot.style.left = `${left}px`;
        spot.style.top = `${top}px`;
        spot.style.width = `${width}px`;
        spot.style.height = `${height}px`;

        const cardWidth = Math.min(frameRect.width - 32, 340);
        const cardHeight = card.offsetHeight;
        const gap = 16;

        card.style.width = `${cardWidth}px`;
        card.style.left = `${(frameRect.width - cardWidth) / 2}px`;

        // Sous l'élément s'il est en haut, au-dessus s'il est en bas.
        const below = top + height / 2 < frameRect.height / 2;
        const y = below ? top + height + gap : top - gap - cardHeight;

        card.style.top = `${clamp(y, 12, frameRect.height - cardHeight - 12)}px`;
    }

    function show(i) {
        index = i;

        const step = steps[index];
        const last = index === steps.length - 1;

        badge.textContent = `Aide · ${index + 1} / ${steps.length}`;
        title.textContent = step.title;
        text.textContent = step.text;
        nextButton.textContent = last ? "Terminer" : "Suivant";
        skipButton.hidden = last;

        place();
        nextButton.focus({ preventScroll: true });
    }

    function next() {
        if (index >= steps.length - 1) end(true);
        else show(index + 1);
    }

    function start(force) {
        if (active || !feed || !feed.classList.contains("is-open")) return;
        if (!force && isDone()) return;

        frame = feed.querySelector(".feed-frame");
        if (!frame) return;

        // Seules les étapes dont l'élément est visible sont gardées.
        steps = STEPS.filter((step) => isVisible(frame.querySelector(step.selector)));
        if (!steps.length) return;

        if (!layer || !layer.isConnected) build();

        active = true;
        layer.classList.toggle("is-instant", reduceMotion);
        layer.hidden = false;
        show(0);
    }

    function end(markDone) {
        if (!active) return;

        active = false;
        clearTimeout(startTimer);

        if (layer) layer.hidden = true;
        if (markDone) setDone();

        const close = feed && feed.querySelector(".feed-close");
        if (close) close.focus({ preventScroll: true });
    }

    /* ---------- Clavier : l'aide passe avant le feed ---------- */

    document.addEventListener("keydown", (event) => {
        if (!active) return;

        const keys = ["Escape", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "ArrowRight"];

        if (!keys.includes(event.key)) return;

        // On empêche le feed de réagir (fermeture ou défilement) pendant l'aide.
        event.stopPropagation();
        event.preventDefault();

        if (event.key === "Escape") end(true);
        else if (event.key === "ArrowRight" || event.key === "ArrowDown") next();
    }, true);

    window.addEventListener("resize", () => {
        if (active) place();
    });

    /* ---------- Bouton « Aide » dans le feed ---------- */

    function addHelpButton() {
        const meta = feed.querySelector(".feed-meta");
        const close = feed.querySelector(".feed-close");

        if (!meta || !close || meta.querySelector(".feed-help")) return;

        const help = make("button", "feed-help", "Aide");
        help.type = "button";
        help.setAttribute("aria-label", "Revoir l'aide du mode swipe");
        help.addEventListener("click", () => start(true));

        meta.insertBefore(help, close);
    }

    /* ---------- Suivi de l'ouverture du feed ---------- */

    function check() {
        const open = feed.classList.contains("is-open");

        if (open && !wasOpen) {
            wasOpen = true;
            addHelpButton();

            if (!isDone()) {
                clearTimeout(startTimer);
                startTimer = setTimeout(() => start(false), reduceMotion ? 300 : 900);
            }
        } else if (!open && wasOpen) {
            wasOpen = false;
            end(false);
        }
    }

    function attach(element) {
        feed = element;

        new MutationObserver(check).observe(feed, { attributes: true, attributeFilter: ["class", "hidden"] });
        check();
    }

    // Le feed est construit au premier clic : on attend son apparition.
    const existing = document.querySelector(".feed");

    if (existing) {
        attach(existing);
    } else {
        const watcher = new MutationObserver(() => {
            const found = document.querySelector(".feed");

            if (found) {
                watcher.disconnect();
                attach(found);
            }
        });

        watcher.observe(document.body, { childList: true });
    }
})();