/* =========================================
   PORTFOLIO — APERÇU DU CV AVANT TÉLÉCHARGEMENT
   Les pages du PDF sont dessinées avec PDF.js : l'aperçu
   fonctionne aussi sur Android, où un PDF dans un onglet
   se télécharge directement au lieu de s'afficher.

   PDF.js n'est plus chargé avec la page : il est téléchargé
   seulement quand le visiteur veut voir le CV (ou s'apprête
   à cliquer), ce qui allège le premier affichage.
========================================= */

(() => {
    "use strict";

    const PDF_URL = "docs/cv-dieynaba-balde.pdf";
    const DOWNLOAD_NAME = "CV-Dieynaba-Balde.pdf";
    const PDFJS_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    const WORKER_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

    const triggers = document.querySelectorAll("[data-cv-open]");

    if (!triggers.length || typeof HTMLDialogElement === "undefined") return;

    /* ---------- Chargement de PDF.js à la demande ---------- */

    let pdfjsPromise = null;

    function loadPdfJs() {
        if (window.pdfjsLib) return Promise.resolve();

        if (!pdfjsPromise) {
            pdfjsPromise = new Promise((resolve, reject) => {
                const script = document.createElement("script");
                script.src = PDFJS_URL;
                script.onload = resolve;
                script.onerror = () => {
                    pdfjsPromise = null; // permet de réessayer au prochain clic
                    reject(new Error("PDF.js n'a pas pu être chargé"));
                };
                document.head.appendChild(script);
            });
        }

        return pdfjsPromise;
    }

    /* ---------- Fenêtre d'aperçu ---------- */

    const dialog = document.createElement("dialog");
    dialog.className = "cv-dialog";
    dialog.setAttribute("aria-label", "Aperçu du CV");

    const bar = document.createElement("div");
    bar.className = "cv-bar";

    const title = document.createElement("p");
    title.className = "cv-title";
    title.textContent = "CV de Dieynaba Baldé";

    const actions = document.createElement("div");
    actions.className = "cv-actions";

    const downloadLink = document.createElement("a");
    downloadLink.className = "cv-download";
    downloadLink.href = PDF_URL;
    downloadLink.download = DOWNLOAD_NAME;
    downloadLink.textContent = "Télécharger";

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "cv-close";
    closeButton.textContent = "Fermer";

    actions.append(downloadLink, closeButton);
    bar.append(title, actions);

    const pages = document.createElement("div");
    pages.className = "cv-pages";

    dialog.append(bar, pages);
    document.body.appendChild(dialog);

    /* ---------- Dessin des pages ---------- */

    let rendered = false;
    let loading = false;

    function showStatus(message) {
        const status = document.createElement("p");
        status.className = "cv-status";
        status.textContent = message;
        pages.replaceChildren(status);
    }

    function showFallback() {
        const status = document.createElement("p");
        status.className = "cv-status";
        status.append("L'aperçu n'a pas pu se charger. ");

        const link = document.createElement("a");
        link.href = PDF_URL;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "Ouvrir le CV dans un nouvel onglet";

        status.appendChild(link);
        pages.replaceChildren(status);
    }

    async function renderPdf() {
        if (rendered || loading) return;

        loading = true;
        showStatus("Chargement du CV...");

        try {
            await loadPdfJs();

            pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER_URL;

            const pdf = await pdfjsLib.getDocument(PDF_URL).promise;
            const width = pages.clientWidth - 32; // marges internes
            const ratio = window.devicePixelRatio || 1;

            pages.replaceChildren();

            for (let number = 1; number <= pdf.numPages; number++) {
                const page = await pdf.getPage(number);
                const base = page.getViewport({ scale: 1 });
                const viewport = page.getViewport({ scale: (width / base.width) * ratio });

                const canvas = document.createElement("canvas");
                canvas.className = "cv-page";
                canvas.width = Math.floor(viewport.width);
                canvas.height = Math.floor(viewport.height);
                canvas.setAttribute("role", "img");
                canvas.setAttribute("aria-label", `CV, page ${number} sur ${pdf.numPages}`);

                pages.appendChild(canvas);

                await page.render({
                    canvasContext: canvas.getContext("2d"),
                    viewport
                }).promise;
            }

            rendered = true;
        } catch (error) {
            console.error("Aperçu du CV impossible", error);
            showFallback();
        } finally {
            loading = false;
        }
    }

    /* ---------- Ouverture et fermeture ---------- */

    function openDialog() {
        dialog.showModal();
        document.body.style.overflow = "hidden";
        renderPdf();
    }

    triggers.forEach((trigger) => {
        // Préchargement discret : dès que le doigt ou la souris s'approche du bouton.
        const warmUp = () => { loadPdfJs().catch(() => {}); };

        trigger.addEventListener("pointerenter", warmUp, { once: true });
        trigger.addEventListener("touchstart", warmUp, { once: true, passive: true });
        trigger.addEventListener("focus", warmUp, { once: true });

        trigger.addEventListener("click", (event) => {
            // Si PDF.js ne se charge pas, la fenêtre propose d'ouvrir le PDF dans un onglet.
            event.preventDefault();
            openDialog();
        });
    });

    closeButton.addEventListener("click", () => dialog.close());

    // Un clic sur le fond sombre ferme la fenêtre.
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", () => {
        document.body.style.overflow = "";
    });
})();