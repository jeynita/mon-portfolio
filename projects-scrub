/* =========================================
   PROJETS EN « SCRUB » (GSAP + ScrollTrigger)
   La section se fige à l'écran et les cartes défilent
   horizontalement au rythme du défilement vertical.

   - Ordinateur : section figée + défilement lié au scroll.
   - Téléphone : carrousel à glisser (CSS seul, voir style.css).
   - Mouvement réduit, GSAP absent ou écran trop court :
     la grille normale reste affichée.
========================================= */

(() => {
    "use strict";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) return;
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

    const section = document.getElementById("projets");
    const track = section ? section.querySelector(".cards") : null;
    const cards = track ? Array.from(track.querySelectorAll(".card")) : [];

    if (cards.length < 2) return;

    gsap.registerPlugin(ScrollTrigger);

    const PIN_TOP = 88; // laisse la place à l'en-tête fixe

    // L'animation d'entrée de script.js entre en conflit avec la section figée : on la termine proprement.
    function releaseEntrance() {
        ScrollTrigger.getAll().forEach((trigger) => {
            if (trigger.trigger !== track) return;

            const animation = trigger.animation;

            trigger.kill();

            if (animation) {
                animation.progress(1);
                animation.kill();
            }
        });

        gsap.set(cards, { clearProps: "opacity,visibility,transform" });
        gsap.set(track.querySelectorAll(".card-shot img"), { clearProps: "transform" });
    }

    const media = gsap.matchMedia();

    media.add("(min-width: 761px)", () => {
        section.classList.add("scrub-on");

        const distance = () => Math.max(0, track.scrollWidth - section.clientWidth);

        // Si tout tient dans l'écran, ou si la section est trop haute, on garde la grille.
        const fitsScreen = section.offsetHeight <= window.innerHeight - PIN_TOP - 12;

        if (!fitsScreen || distance() < 40) {
            section.classList.remove("scrub-on");
            return undefined;
        }

        releaseEntrance();

        /* Compteur et barre de progression */
        const meta = document.createElement("div");
        meta.className = "scrub-meta";
        meta.setAttribute("aria-hidden", "true");
        meta.innerHTML = '<span class="scrub-count"></span><span class="scrub-bar"><i></i></span>';
        track.before(meta);

        const count = meta.querySelector(".scrub-count");
        const fill = meta.querySelector(".scrub-bar i");
        const total = cards.length;
        let current = -1;

        function setCurrent(index) {
            if (index === current) return;

            current = index;
            cards.forEach((card, i) => card.classList.toggle("is-current", i === index));
            count.textContent = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
        }

        setCurrent(0);

        const slide = gsap.to(track, {
            x: () => -distance(),
            ease: "none"
        });

        const trigger = ScrollTrigger.create({
            trigger: section,
            start: `top top+=${PIN_TOP}`,
            end: () => `+=${distance() + window.innerHeight * 0.3}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 1,
            animation: slide,
            onUpdate: (self) => {
                fill.style.transform = `scaleX(${self.progress.toFixed(3)})`;
                setCurrent(Math.round(self.progress * (total - 1)));
            }
        });

        // Navigation au clavier : un lien hors écran ramène la section sur sa carte.
        function onFocus(event) {
            const card = event.target.closest(".card");
            const index = cards.indexOf(card);

            if (index < 0 || !trigger.isActive) return;

            const ratio = index / (total - 1);

            window.scrollTo({ top: trigger.start + ratio * (trigger.end - trigger.start) });
        }

        track.addEventListener("focusin", onFocus);

        ScrollTrigger.sort();
        ScrollTrigger.refresh();

        // Les polices et images modifient les hauteurs : on recalcule une fois tout chargé.
        const refresh = () => ScrollTrigger.refresh();

        window.addEventListener("load", refresh, { once: true });

        if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);

        return () => {
            track.removeEventListener("focusin", onFocus);
            section.classList.remove("scrub-on");
            meta.remove();
            cards.forEach((card) => card.classList.remove("is-current"));
        };
    });
})();