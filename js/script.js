/* =========================================
   MENSAJES DE LOS RECUERDOS
========================================= */
const messages = [
    "Fue tan hermoso llegar con nervios ese primer día y tomarme una foto contigo 💗",
    "Desde que nos conocimos, en cada momento me haces sentir muy especial 💗",
    "Y la primera salida que tuvimos, fue el día más hermoso que pudo vivir mi corazón  💗",
    "En todo lado, en todo lugar, en todo momento, nuestro amor se presenta sin siquiera decir una palabra 💗",
    "¿Te acuerdas de la primera vez que fuiste a mi casa? Tus nervios me enamoraban más y más 💗",
    "Y todo lo que vivimos juntos es un regalo que atesoro 💗",
    "Me encanta pasar mis dias, tardes y noches a tu lado como tu novio 💗",
    "Nunca falta una sonrisa en nuestro camino 💗",
    "Y la primera vez que te vi bailar, mis ojos brillaban como nunca 💗",
    "Desde entonces, te tengo en cuenta para mis planes y te quiero siempre en ellos 💗",
    "No hay dia en el que no te piense, te quiera, te ame... 💗",
    "Y me encanta mucho aunque sea por la puerta de afuera vernos, hablar de nuestro dia, reirnos y pasarla bien juntos 💗",
    "No eres mi primer amor, pero si la persona con la que he hecho muchas cosas por primera vez, y esta es una de ellas 💗",
    "Sentirme especial estando a tu lado es una experiencia que quiero seguir viviendo todos los dias 💗",
    "Estar para ti en tus momentos buenos, y en los que también sientes que el mundo se te cae encima 💗",
    "Quiero que sepas que conmigo cuentas de aquí hasta cuando Dios me dé la vida 💗",
    "Contigo siempre será un *Sí a todo* 💗",
    "Y aprendí que contigo no es necesario un plan grande para hacer un gran plan si es a tu lado 💗",
    "Tus besos, abrazos, caricias, risas son una curita que me sana la mente, el corazón y el alma 💗",
    "Soy millonario porque te tengo a tí, porque encontré la felicidad y el amor infinito en tu forma de ser y de amarme 💗",
    "Hasta en dibujitos nos vemos hermosos, enamorados, como desde el primer dia 💗",
    "Y si me dieran un deseo... pediría sin pensar que esos ojitos jamás dejen de mirarme, de amarme, de hacerme tan feliz 💗",
    "Gracias por todo, mi amor, siempre sé la mujer hermosa que eres, que aquí tienes a alguien que te ama con todo lo que tiene, TE AMOO!!! 💗"
];

const memories = Array.from({ length: 23 }, (_, i) => ({
    image: `fotos/foto-${String(i + 1).padStart(2, "0")}.jpeg`,
    message: messages[i]
}));

/* =========================================
   VARIABLES GENERALES
========================================= */

let musicPlaying = false;

const gallery = document.getElementById("gallery");
const starContainer = document.querySelector(".stars");
const galaxyScreen = document.getElementById("galaxyScreen");

let photoCards = [];
let photoPositions = [];
let photoRotations = [];
let overviewPositions = [];
let overviewScaleValue = 0.65;

let selectedIndex = null;
let overviewMode = false;
let messageOpen = false;
let enteringGalaxy = false;

let spaceX = 0;
let spaceY = 0;
let zoomLevel = 1;

let dragging = false;
let moved = false;
let suppressClick = false;
let suppressTimer = null;

let lastX = 0;
let lastY = 0;
let pointerStartX = 0;
let pointerStartY = 0;
let activePointerId = null;

let lastViewportWidth = window.innerWidth;
let lastViewportHeight = window.innerHeight;

const WORLD_COLUMNS = 5;
const WORLD_CELL_WIDTH = 440;
const WORLD_CELL_HEIGHT = 390;

/* =========================================
   ESTRELLAS
========================================= */

if (starContainer) {
    for (let i = 0; i < 180; i++) {
        const star = document.createElement("span");
        const bright = Math.random() > 0.94;

        star.className = bright ? "star bright" : "star";

        const size = bright
            ? Math.random() * 2 + 2
            : Math.random() * 1.2 + 0.4;

        star.style.setProperty("--size", `${size}px`);
        star.style.setProperty("--x", `${Math.random() * 100}%`);
        star.style.setProperty("--y", `${Math.random() * 100}%`);
        star.style.setProperty("--opacity", Math.random() * 0.6 + 0.2);
        star.style.setProperty("--duration", `${Math.random() * 4 + 2}s`);
        star.style.setProperty("--delay", `${Math.random() * 5}s`);

        starContainer.appendChild(star);
    }
}

/* =========================================
   CONTROLES DE LA GALAXIA
========================================= */

const overviewButton = document.createElement("button");

overviewButton.id = "overviewBtn";
overviewButton.type = "button";
overviewButton.textContent = "✦ Ver todos los recuerdos";

overviewButton.addEventListener("click", toggleOverview);

const zoomControls = document.createElement("div");

zoomControls.id = "zoomControls";

zoomControls.innerHTML = `
    <button id="zoomOut" type="button" aria-label="Alejar">−</button>
    <button id="zoomIn" type="button" aria-label="Acercar">+</button>
`;

if (galaxyScreen) {
    galaxyScreen.append(overviewButton, zoomControls);
}

document.getElementById("zoomIn")?.addEventListener("click", () => {
    changeZoom(0.14);
});

document.getElementById("zoomOut")?.addEventListener("click", () => {
    changeZoom(-0.14);
});

/* =========================================
   VENTANA DE LOS MENSAJES
========================================= */

const memoryOverlay = document.createElement("div");

memoryOverlay.className = "memory-overlay";
memoryOverlay.id = "memoryOverlay";

memoryOverlay.innerHTML = `
    <section class="memory-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="memoryTitle">

        <button
            class="memory-close"
            type="button"
            aria-label="Cerrar mensaje"
        >
            ×
        </button>

        <img
            class="memory-dialog-image"
            src=""
            alt="Nuestro recuerdo"
        >

        <div class="memory-dialog-copy">
            <h3 id="memoryTitle">Un bonito mensaje para ti 💓</h3>
            <p></p>
        </div>

    </section>
`;

document.body.appendChild(memoryOverlay);

const overlayImage = memoryOverlay.querySelector(".memory-dialog-image");
const overlayMessage = memoryOverlay.querySelector(".memory-dialog-copy p");
const overlayClose = memoryOverlay.querySelector(".memory-close");
const overlayDialog = memoryOverlay.querySelector(".memory-dialog");

overlayClose.addEventListener("click", closeMemoryMessage);

memoryOverlay.addEventListener("click", (event) => {
    if (event.target === memoryOverlay) {
        closeMemoryMessage();
    }
});

/* =========================================
   TAMAÑO DE LAS FOTOGRAFÍAS
========================================= */

function getCardWidth() {
    return window.innerWidth <= 700 ? 112 : 150;
}

function getCardHeight() {
    return window.innerWidth <= 700 ? 154 : 205;
}

/* =========================================
   UTILIDADES
========================================= */

function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
}

function shuffleArray(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function getViewportDimensions() {
    const width = (gallery && gallery.clientWidth > 0)
        ? gallery.clientWidth
        : window.innerWidth;

    const height = (gallery && gallery.clientHeight > 0)
        ? gallery.clientHeight
        : window.innerHeight;

    return { width, height };
}

/* =========================================
   DISTRIBUCIÓN ORGÁNICA DEL UNIVERSO
   Constelación fluida, sin cuadrícula rígida
   y sin superposiciones.
========================================= */

function createWorldPositions(count) {
    const { width, height } = getViewportDimensions();
    const cardW = getCardWidth();
    const cardH = getCardHeight();

    // Dimensiones del universo adaptadas al dispositivo,
    // manteniendo amplitud suficiente para explorar libremente.
    const worldRadiusX = Math.max(width * 0.92, cardW * 4.4, (WORLD_COLUMNS * WORLD_CELL_WIDTH) * 0.42);
    const worldRadiusY = Math.max(height * 0.88, cardH * 3.4, (Math.ceil(count / WORLD_COLUMNS) * WORLD_CELL_HEIGHT) * 0.40);

    const minSepX = cardW * 1.38;
    const minSepY = cardH * 1.32;

    const positions = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
        if (i === 0) {
            positions.push({
                x: randomBetween(-14, 14),
                y: randomBetween(-10, 10)
            });
            continue;
        }

        const progress = (i + 0.35) / count;
        const radiusFactor = Math.pow(progress, 0.62);
        const angle = i * goldenAngle + randomBetween(-0.32, 0.32);

        const rx = worldRadiusX * (0.24 + 0.76 * radiusFactor) * randomBetween(0.86, 1.12);
        const ry = worldRadiusY * (0.24 + 0.76 * radiusFactor) * randomBetween(0.86, 1.12);

        positions.push({
            x: Math.cos(angle) * rx,
            y: Math.sin(angle) * ry
        });
    }

    // Relajación elíptica para evitar cualquier superposición
    // conservando la distribución orgánica tipo galaxia.
    for (let step = 0; step < 90; step++) {
        let movedAny = false;

        for (let i = 0; i < positions.length; i++) {
            for (let j = i + 1; j < positions.length; j++) {
                const dx = positions[j].x - positions[i].x;
                const dy = positions[j].y - positions[i].y;

                const normX = dx / minSepX;
                const normY = dy / minSepY;
                const distSq = normX * normX + normY * normY;

                if (distSq < 1) {
                    movedAny = true;
                    const dist = Math.sqrt(distSq) || 0.01;
                    const overlap = (1 - dist) * 0.55;

                    const pushX = (normX / dist) * overlap * minSepX;
                    const pushY = (normY / dist) * overlap * minSepY;

                    if (i !== 0) {
                        positions[i].x -= pushX * 0.5;
                        positions[i].y -= pushY * 0.5;
                    }
                    positions[j].x += pushX * (i === 0 ? 1 : 0.5);
                    positions[j].y += pushY * (i === 0 ? 1 : 0.5);
                }
            }
        }

        if (!movedAny) break;
    }

    return positions;
}

/* =========================================
   DISTRIBUCIÓN ADAPTABLE DE LA VISTA GENERAL

   Calcula automáticamente:
   - El área segura entre el título y los botones.
   - La combinación óptima de filas y columnas.
   - La escala máxima sin superposición ni recortes.
========================================= */

function getOverviewLayout() {
    const { width, height } = getViewportDimensions();
    const isMobile = width <= 700;

    const cardW = getCardWidth();
    const cardH = getCardHeight();

    let topSpace = isMobile ? 128 : 132;
    let bottomSpace = isMobile ? 76 : 78;

    const titleEl = document.querySelector(".galaxy-title");
    if (titleEl && gallery) {
        const galleryRect = gallery.getBoundingClientRect();
        const titleRect = titleEl.getBoundingClientRect();
        if (titleRect.height > 0 && galleryRect.height > 0) {
            topSpace = Math.max(topSpace, (titleRect.bottom - galleryRect.top) + (isMobile ? 12 : 16));
        }
    }

    if (overviewButton && gallery) {
        const galleryRect = gallery.getBoundingClientRect();
        const btnRect = overviewButton.getBoundingClientRect();
        if (btnRect.height > 0 && galleryRect.height > 0) {
            bottomSpace = Math.max(bottomSpace, (galleryRect.bottom - btnRect.top) + (isMobile ? 12 : 16));
        }
    }

    const sidePadding = isMobile ? 12 : 28;
    const usableWidth = Math.max(220, width - sidePadding * 2);
    const usableHeight = Math.max(220, height - topSpace - bottomSpace);

    const minGapX = isMobile ? 8 : 14;
    const minGapY = isMobile ? 8 : 14;

    const minCols = isMobile ? 3 : 4;
    const maxCols = isMobile ? 5 : 8;

    let bestLayout = null;

    for (let cols = minCols; cols <= maxCols; cols++) {
        const rows = Math.ceil(memories.length / cols);

        const cellWidth = usableWidth / cols;
        const cellHeight = usableHeight / rows;

        const maxCardW = Math.max(24, cellWidth - minGapX);
        const maxCardH = Math.max(32, cellHeight - minGapY);

        const scale = Math.min(0.88, maxCardW / cardW, maxCardH / cardH);

        if (!bestLayout || scale > bestLayout.scale) {
            bestLayout = {
                columns: cols,
                rows,
                cellWidth,
                cellHeight,
                scale,
                usableWidth,
                usableHeight,
                centerY: (topSpace + usableHeight / 2) - height / 2
            };
        }
    }

    return bestLayout;
}

function getOverviewScale() {
    const layout = getOverviewLayout();

    return layout ? layout.scale : 0.5;
}

function createOverviewPositions() {
    const layout = getOverviewLayout();

    if (!layout) {
        overviewScaleValue = 0.5;
        return [];
    }

    overviewScaleValue = layout.scale;

    const {
        columns,
        rows,
        cellWidth,
        cellHeight,
        scale,
        centerY
    } = layout;

    const cardW = getCardWidth() * scale;
    const cardH = getCardHeight() * scale;

    // Margen libre real dentro de cada celda para desplazamiento orgánico seguro
    const freeX = Math.max(0, cellWidth - cardW);
    const freeY = Math.max(0, cellHeight - cardH);

    const maxJitterX = Math.min(freeX * 0.28, 14);
    const maxJitterY = Math.min(freeY * 0.28, 14);

    // Mezclamos el orden de los recuerdos para que no queden secuenciales
    const shuffledIndices = shuffleArray(
        Array.from({ length: memories.length }, (_, idx) => idx)
    );

    const positions = new Array(memories.length);
    let slotCursor = 0;

    for (let row = 0; row < rows; row++) {
        const remaining = memories.length - slotCursor;
        const itemsInThisRow = Math.min(columns, remaining);

        for (let colInRow = 0; colInRow < itemsInThisRow; colInRow++) {
            const memoryIndex = shuffledIndices[slotCursor];

            // Centra simétricamente cualquier fila incompleta
            const baseX = (colInRow - (itemsInThisRow - 1) / 2) * cellWidth;
            const baseY = centerY + (row - (rows - 1) / 2) * cellHeight;

            positions[memoryIndex] = {
                x: baseX + randomBetween(-maxJitterX, maxJitterX),
                y: baseY + randomBetween(-maxJitterY, maxJitterY)
            };

            slotCursor++;
        }
    }

    return positions;
}

/* =========================================
   CREAR LAS FOTOGRAFÍAS
========================================= */

function createPhotos() {
    if (!gallery) return;

    gallery.innerHTML = "";
    photoCards = [];
    photoRotations = [];

    memories.forEach((memory, index) => {
        const card = document.createElement("article");

        card.className = "photo";
        card.dataset.index = index;

        photoRotations.push(randomBetween(-4.5, 4.5));

        const image = document.createElement("img");

        image.src = memory.image;
        image.alt = `Recuerdo ${index + 1}`;
        image.draggable = false;
        image.loading = "eager";

        image.addEventListener("error", () => {
            console.error(`No se pudo cargar: ${memory.image}`);
            card.classList.add("image-missing");
        });

        const label = document.createElement("div");

        label.className = "photo-label";
        label.textContent = `Recuerdo ${index + 1} ✨`;

        const messageButton = document.createElement("button");

        messageButton.className = "memory-button";
        messageButton.type = "button";
        messageButton.textContent = "Un bonito mensaje para ti 💓";

        card.append(image, label, messageButton);

        card.addEventListener("click", (event) => {
            event.stopPropagation();

            if (suppressClick || moved) return;

            if (event.target.closest(".memory-button")) return;

            selectMemory(index);
        });

        messageButton.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();

            selectMemory(index);
            openMemoryMessage(index);
        });

        gallery.appendChild(card);
        photoCards.push(card);
    });

    arrangePhotos();
}

/* =========================================
   ORGANIZAR EL UNIVERSO
========================================= */

function arrangePhotos() {
    photoPositions = createWorldPositions(memories.length);
    overviewPositions = [];

    selectedIndex = null;
    overviewMode = false;
    zoomLevel = 1;

    if (gallery) {
        gallery.classList.remove("overview-active");
    }

    // Centra el universo alrededor del recuerdo inicial
    spaceX = -photoPositions[0].x;
    spaceY = -photoPositions[0].y;

    updateSpace();
}

/* =========================================
   ACTUALIZAR POSICIONES Y ESCALA
========================================= */

function updateSpace() {
    if (!gallery || !photoCards.length) return;

    const { width, height } = getViewportDimensions();
    const centerX = width / 2;
    const centerY = height / 2;

    const overviewScale = overviewMode
        ? overviewScaleValue
        : 1;

    photoCards.forEach((card, index) => {
        const base = overviewMode
            ? overviewPositions[index]
            : photoPositions[index];

        if (!base) return;

        const isSelected = selectedIndex === index;

        let x = base.x + spaceX;
        let y = base.y + spaceY;

        let scale = overviewScale * zoomLevel;
        let opacity = overviewMode ? 0.97 : 1;
        let brightness = 1;
        let rotation = overviewMode
            ? photoRotations[index] * 0.45
            : photoRotations[index];

        if (isSelected) {
            // El recuerdo seleccionado queda centrado en la pantalla visible.
            x = 0;
            y = 0;

            const selectedZoomBoost = Math.max(0.95, Math.min(zoomLevel, 1.15));
            scale = 1.18 * selectedZoomBoost;
            rotation = 0;

            opacity = 1;
            brightness = 1.08;

        } else if (selectedIndex !== null) {
            scale *= 0.8;

            opacity = 0.25;
            brightness = 0.48;
        }

        const posX = centerX + x * zoomLevel;
        const posY = centerY + y * zoomLevel;

        card.style.transform = `translate3d(${posX}px, ${posY}px, 0) translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`;

        card.style.opacity = opacity;
        card.style.filter = `brightness(${brightness})`;

        card.style.zIndex = isSelected
            ? 30
            : 2 + index;

        card.classList.toggle("selected", isSelected);
        card.classList.toggle("overview", overviewMode);
    });
}

/* =========================================
   LÍMITES DEL UNIVERSO
========================================= */

function clampSpace() {
    if (
        !gallery ||
        !photoPositions.length ||
        selectedIndex !== null ||
        overviewMode
    ) {
        return;
    }

    const { width, height } = getViewportDimensions();
    const halfWidth = (width / 2) / zoomLevel;
    const halfHeight = (height / 2) / zoomLevel;

    const halfCardW = getCardWidth() / 2;
    const halfCardH = getCardHeight() / 2;

    const minX = Math.min(
        ...photoPositions.map(position => position.x - halfCardW)
    );

    const maxX = Math.max(
        ...photoPositions.map(position => position.x + halfCardW)
    );

    const minY = Math.min(
        ...photoPositions.map(position => position.y - halfCardH)
    );

    const maxY = Math.max(
        ...photoPositions.map(position => position.y + halfCardH)
    );

    const padding = 70 / zoomLevel;

    const minPanX = halfWidth - maxX - padding;
    const maxPanX = -halfWidth - minX + padding;

    const minPanY = halfHeight - maxY - padding;
    const maxPanY = -halfHeight - minY + padding;

    if (minPanX > maxPanX) {
        spaceX = -(minX + maxX) / 2;
    } else {
        spaceX = Math.max(
            minPanX,
            Math.min(maxPanX, spaceX)
        );
    }

    if (minPanY > maxPanY) {
        spaceY = -(minY + maxY) / 2;
    } else {
        spaceY = Math.max(
            minPanY,
            Math.min(maxPanY, spaceY)
        );
    }
}

/* =========================================
   VISTA GENERAL
========================================= */

function toggleOverview() {
    closeMemoryMessage();

    if (!overviewMode) {
        selectedIndex = null;
        overviewMode = true;

        spaceX = 0;
        spaceY = 0;
        zoomLevel = 1;

        if (gallery) {
            gallery.classList.add("overview-active");
        }

        overviewPositions = createOverviewPositions();

        overviewButton.textContent = "↗ Volver al universo";

    } else {
        overviewMode = false;
        selectedIndex = null;

        zoomLevel = 1;

        if (gallery) {
            gallery.classList.remove("overview-active");
        }

        spaceX = -photoPositions[0].x;
        spaceY = -photoPositions[0].y;

        overviewButton.textContent = "✦ Ver todos los recuerdos";
    }

    updateSpace();
}

/* =========================================
   SELECCIONAR UN RECUERDO
========================================= */

function selectMemory(index) {
    if (index < 0 || index >= photoCards.length) return;

    closeMemoryMessage();

    overviewMode = false;

    if (gallery) {
        gallery.classList.remove("overview-active");
    }

    overviewButton.textContent = "✦ Ver todos los recuerdos";

    selectedIndex = index;

    // Centra exactamente la fotografía seleccionada en el universo.
    spaceX = -photoPositions[index].x;
    spaceY = -photoPositions[index].y;

    updateSpace();
}

function clearSelection() {
    if (selectedIndex === null) return;

    selectedIndex = null;
    clampSpace();
    updateSpace();
}

/* =========================================
   ABRIR MENSAJE
========================================= */

function openMemoryMessage(index) {
    const memory = memories[index];

    if (!memory) return;

    messageOpen = true;

    overlayImage.src = memory.image;
    overlayImage.alt = `Recuerdo ${index + 1}`;

    overlayMessage.textContent = memory.message;

    if (overlayDialog) {
        overlayDialog.scrollTop = 0;
    }
    if (overlayMessage && overlayMessage.parentElement) {
        overlayMessage.parentElement.scrollTop = 0;
    }

    memoryOverlay.classList.add("show");
}

/* =========================================
   CERRAR MENSAJE
========================================= */

function closeMemoryMessage() {
    if (!memoryOverlay) return;

    messageOpen = false;

    memoryOverlay.classList.remove("show");
}

/* =========================================
   MOVIMIENTO CON MOUSE Y DEDO
========================================= */

if (gallery) {
    gallery.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) {
            return;
        }

        if (event.target.closest("button")) return;
        if (messageOpen || overviewMode) return;

        if (suppressTimer) {
            window.clearTimeout(suppressTimer);
            suppressTimer = null;
        }
        suppressClick = false;

        dragging = true;
        moved = false;

        activePointerId = event.pointerId;

        lastX = event.clientX;
        lastY = event.clientY;

        pointerStartX = event.clientX;
        pointerStartY = event.clientY;
    });

    gallery.addEventListener("click", (event) => {
        if (suppressClick || moved || overviewMode || messageOpen) return;

        // Si toca el espacio vacío del universo, deselecciona la foto activa
        if (!event.target.closest(".photo") && selectedIndex !== null) {
            clearSelection();
        }
    });

    gallery.addEventListener("wheel", (event) => {
        if (messageOpen) return;

        event.preventDefault();
        const delta = event.deltaY < 0 ? 0.08 : -0.08;
        changeZoom(delta);
    }, { passive: false });
}

window.addEventListener("pointermove", (event) => {
    if (!dragging || event.pointerId !== activePointerId) {
        return;
    }

    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;

    if (
        Math.abs(event.clientX - pointerStartX) > 6 ||
        Math.abs(event.clientY - pointerStartY) > 6
    ) {
        if (!moved && gallery) {
            gallery.classList.add("dragging");
        }
        moved = true;
    }

    if (moved) {
        if (selectedIndex !== null) {
            selectedIndex = null;
            overviewButton.textContent = "✦ Ver todos los recuerdos";
        }

        spaceX += dx / zoomLevel;
        spaceY += dy / zoomLevel;

        clampSpace();
        updateSpace();
    }

    lastX = event.clientX;
    lastY = event.clientY;
});

function stopDragging(event) {
    if (!dragging) return;

    if (
        event &&
        activePointerId !== null &&
        event.pointerId !== activePointerId
    ) {
        return;
    }

    dragging = false;
    activePointerId = null;

    if (gallery) {
        gallery.classList.remove("dragging");
    }

    if (moved) {
        suppressClick = true;

        suppressTimer = window.setTimeout(() => {
            suppressClick = false;
            moved = false;
            suppressTimer = null;
        }, 120);
    }
}

window.addEventListener("pointerup", stopDragging);
window.addEventListener("pointercancel", stopDragging);

/* =========================================
   ZOOM
========================================= */

function changeZoom(amount) {
    const minZoom = overviewMode ? 0.85 : 0.65;
    const maxZoom = overviewMode ? 1.45 : 1.55;

    const nextZoom = Math.max(
        minZoom,
        Math.min(maxZoom, Number((zoomLevel + amount).toFixed(2)))
    );

    if (nextZoom === zoomLevel) return;

    zoomLevel = nextZoom;

    if (!overviewMode) {
        clampSpace();
    }

    updateSpace();
}

/* =========================================
   ENTRAR A LA GALAXIA
========================================= */

function enterGalaxy() {
    if (enteringGalaxy) return;

    const intro = document.getElementById("intro");

    if (!intro || !galaxyScreen) return;

    enteringGalaxy = true;

    updateSpace();

    intro.style.opacity = "0";
    intro.style.transform = "scale(1.06)";
    intro.style.pointerEvents = "none";

    window.setTimeout(() => {
        intro.style.display = "none";

        galaxyScreen.classList.add("active");

        updateSpace();
    }, 800);
}

/* =========================================
   MÚSICA
========================================= */

async function toggleMusic() {
    const music = document.getElementById("music");

    if (!music) return;

    const buttons = [
        document.getElementById("musicBtn"),
        document.getElementById("introMusicBtn")
    ];

    if (!musicPlaying) {
        try {
            await music.play();

            musicPlaying = true;

            buttons.forEach(button => {
                if (button) {
                    button.textContent = "♫ Pausar música";
                }
            });

        } catch (error) {
            console.error(
                "No se pudo reproducir la música:",
                error
            );
        }

    } else {
        music.pause();

        musicPlaying = false;

        buttons.forEach(button => {
            if (button) {
                button.textContent = "♫ Activar música";
            }
        });
    }
}

/* =========================================
   TECLADO
========================================= */

document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    if (messageOpen) {
        closeMemoryMessage();

    } else if (selectedIndex !== null) {
        clearSelection();

    } else if (overviewMode) {
        toggleOverview();
    }
});

/* =========================================
   CAMBIO DE TAMAÑO DE PANTALLA
========================================= */

let resizeTimer;

window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);

    resizeTimer = window.setTimeout(() => {
        const { width, height } = getViewportDimensions();

        // Si cambia drásticamente la proporción (ej. rotar el celular o cambiar tamaño de ventana),
        // adaptamos suavemente la escala del universo manteniendo el recuerdo seleccionado centrado.
        if (lastViewportWidth > 0 && lastViewportHeight > 0 && photoPositions.length) {
            const ratioX = Math.max(0.65, Math.min(1.5, width / lastViewportWidth));
            const ratioY = Math.max(0.65, Math.min(1.5, height / lastViewportHeight));

            if (Math.abs(ratioX - 1) > 0.12 || Math.abs(ratioY - 1) > 0.12) {
                photoPositions = photoPositions.map(pos => ({
                    x: pos.x * ratioX,
                    y: pos.y * ratioY
                }));

                if (selectedIndex !== null) {
                    spaceX = -photoPositions[selectedIndex].x;
                    spaceY = -photoPositions[selectedIndex].y;
                } else {
                    spaceX *= ratioX;
                    spaceY *= ratioY;
                }
            }
        }

        lastViewportWidth = width;
        lastViewportHeight = height;

        if (overviewMode) {
            overviewPositions = createOverviewPositions();
            updateSpace();

        } else if (selectedIndex !== null) {
            updateSpace();

        } else {
            clampSpace();
            updateSpace();
        }
    }, 150);
});

/* =========================================
   INICIAR PROYECTO
========================================= */

if (gallery && galaxyScreen) {
    createPhotos();
}