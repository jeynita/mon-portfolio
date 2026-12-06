/* Vie associative et événements : apparition en cascade, halo et légère inclinaison */
(function () {
    "use strict";

    var section = document.getElementById("engagement");
    if (!section) return;

    var cards = Array.prototype.slice.call(section.querySelectorAll(".event"));
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // Apparition en cascade
    if (!reduce && "IntersectionObserver" in window) {
        section.classList.add("ev-ready");
        cards.forEach(function (card, i) {
            card.style.setProperty("--i", i);
        });

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-in");
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        cards.forEach(function (card) { io.observe(card); });
    }

    // Halo (doigt ou souris) et inclinaison (souris seulement)
    cards.forEach(function (card) {
        function move(e) {
            var r = card.getBoundingClientRect();
            var x = e.clientX - r.left;
            var y = e.clientY - r.top;
            card.style.setProperty("--mx", x + "px");
            card.style.setProperty("--my", y + "px");

            if (canHover && !reduce) {
                var px = x / r.width - 0.5;
                var py = y / r.height - 0.5;
                card.style.setProperty("--ry", (px * 5).toFixed(2) + "deg");
                card.style.setProperty("--rx", (-py * 5).toFixed(2) + "deg");
            }
        }

        function enter(e) {
            card.classList.add("is-active");
            move(e);
        }

        function leave() {
            card.classList.remove("is-active");
            card.style.setProperty("--rx", "0deg");
            card.style.setProperty("--ry", "0deg");
        }

        card.addEventListener("pointerenter", enter);
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        card.addEventListener("pointercancel", leave);
    });
})();