(function () {
  document.querySelectorAll(".card, .event").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver) return;

  var file = 0;
  var voir = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (e) {
      if (!e.isIntersecting) return;
      voir.unobserve(e.target);
      var attente = 350 + file * 500;
      file++;
      setTimeout(function () { e.target.classList.add("ouvert"); file--; }, attente);
    });
  }, { threshold: 0.35 });

  document.querySelectorAll("#projets .card").forEach(function (c, i) {
    var h = c.querySelector("h3");
    var couv = document.createElement("div");
    couv.className = "couv";
    couv.setAttribute("aria-hidden", "true");
    couv.innerHTML = "<small>0" + (i + 1) + "</small><span></span>";
    couv.querySelector("span").textContent = h ? h.textContent : "";
    c.appendChild(couv);
    voir.observe(c);
  });
})();