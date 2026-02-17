// ═══════════════════════════════════════════════════════════════
// 🚀 JIŘÍKOVA DÍLNA TAPET - KOMPLETNĚ OPRAVENÁ VERZE 🚀
// ═══════════════════════════════════════════════════════════════
// Autor: Více admirál Jiřík & Admirál Claude.AI
// Verze: OPRAVENÁ - Všechny funkce obnoveny!
// ═══════════════════════════════════════════════════════════════

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📦 GLOBÁLNÍ PROMĚNNÉ
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

let selectedElement = null;         // Aktuálně vybraný obrázek
let dragOffsetX, dragOffsetY;       // Offset pro drag
let resizeHandleType = null;        // Typ resize handlu (nw, ne, sw, se)
let resizeOriginalX, resizeOriginalY, resizeOriginalWidth, resizeOriginalHeight;
let resizeStartX, resizeStartY;
let currentZIndex = 1;               // Z-index pro vrstvení
let originalImageSizes = new Map(); // Mapa originálních velikostí obrázků
const MIN_IMG_SIZE = 20;             // Minimální velikost obrázku
let MAX_IMG_SIZE = 3840;             // Maximální velikost (bude aktualizována)
const SNAP_THRESHOLD = 5;            // Práh pro přichytávání (5px)
let svgSnapOverlay = null;           // SVG overlay pro snap linky

// Nové proměnné pro rozšířené funkce
let gridVisible = false;             // Je mřížka viditelná?
let snapEnabled = true;              // Je přichytávání zapnuté? (defaultně ANO)
let gridSize = 100;                  // Velikost buňky mřížky v px
let imageCounter = 0;                // Počítadlo obrázků (pro unikátní ID)
let clipboard = null;                // Schránka pro kopírování obrázků
let history = [];                    // Historie stavů (pro undo)
let historyIndex = -1;               // Index aktuálního stavu v historii
const MAX_HISTORY = 50;              // Maximální počet kroků v historii

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🎬 INICIALIZACE PŘI NAČTENÍ STRÁNKY
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Jiříkova Dílna Tapet se spouští...');
    
    // Inicializace
    initElements();
    initEventListeners();
    initKeyboardShortcuts();
    initCanvasEvents();
    
    // Nastavení výchozího rozměru plátna
    const initialPreset = document.querySelector('.preset-btn[data-width="1920"]');
    if (initialPreset) {
        initialPreset.click();
    }
    
    updateMaxImageSize();
    ensureSvgOverlay();
    
    console.log('✅ Dílna připravena! Všechny systémy online. 🖖');
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔧 INICIALIZACE ELEMENTŮ
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function initElements() {
    // Získání referencí na všechny důležité elementy
    window.wallpaperCanvas = document.getElementById('wallpaperCanvas');
    window.galleryContainer = document.getElementById('galleryContainer'); // OPRAVENO: galleryContainer místo imageGallery
    window.imageUpload = document.getElementById('imageUpload');
    window.canvasWidthInput = document.getElementById('canvasWidthInput'); // OPRAVENO: canvasWidthInput
    window.canvasHeightInput = document.getElementById('canvasHeightInput'); // OPRAVENO: canvasHeightInput
    window.messageModal = document.getElementById('messageModal');
    window.canvasDimensionsLabel = document.getElementById('canvasDimensionsLabel');
    window.selectionControls = document.getElementById('selectionControls'); // OPRAVENO: nový systém
    window.noSelectionMsg = document.getElementById('noSelectionMsg'); // OPRAVENO: nový systém
    window.galleryPlaceholder = null; // V novém HTML neexistuje
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🎛️ INICIALIZACE EVENT LISTENERŮ
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function initEventListeners() {
    // Nahrávání obrázků
    imageUpload.addEventListener('change', handleImageUpload);
    
    // Tlačítka pro preset rozměry
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const width = parseInt(this.getAttribute('data-width'));
            const height = parseInt(this.getAttribute('data-height'));
            setCanvasDimensions(width, height);
        });
    });
    
    // Barva pozadí
    const bgColorInput = document.getElementById('canvasBgColor');
    if (bgColorInput) {
        bgColorInput.addEventListener('input', (event) => {
            wallpaperCanvas.style.backgroundColor = event.target.value;
        });
    }
    
    // Mřížka
    const gridToggleBtn = document.getElementById('gridToggleBtn');
    if (gridToggleBtn) {
        gridToggleBtn.addEventListener('click', toggleGrid);
    }
    
    const gridSizeSelect = document.getElementById('gridSizeSelect');
    if (gridSizeSelect) {
        gridSizeSelect.addEventListener('change', updateGridSize);
    }
    
    // Zarovnání
    const alignTopBtn = document.getElementById('alignTop');
    const alignVerticalCenterBtn = document.getElementById('alignVerticalCenter');
    const alignBottomBtn = document.getElementById('alignBottom');
    const alignLeftBtn = document.getElementById('alignLeft');
    const alignHorizontalCenterBtn = document.getElementById('alignHorizontalCenter');
    const alignRightBtn = document.getElementById('alignRight');
    
    if (alignTopBtn) alignTopBtn.addEventListener('click', () => alignElement('top'));
    if (alignVerticalCenterBtn) alignVerticalCenterBtn.addEventListener('click', () => alignElement('vertical-center'));
    if (alignBottomBtn) alignBottomBtn.addEventListener('click', () => alignElement('bottom'));
    if (alignLeftBtn) alignLeftBtn.addEventListener('click', () => alignElement('left'));
    if (alignHorizontalCenterBtn) alignHorizontalCenterBtn.addEventListener('click', () => alignElement('horizontal-center'));
    if (alignRightBtn) alignRightBtn.addEventListener('click', () => alignElement('right'));
    
    // Download
    const downloadButton = document.getElementById('downloadBtn');
    if (downloadButton) {
        downloadButton.addEventListener('click', downloadWallpaper);
    }
    
    // Zavření modálního okna
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🎯 INICIALIZACE CANVAS EVENTS (DRAG & DROP)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function initCanvasEvents() {
    // Drag over - povolení dropování
    wallpaperCanvas.addEventListener('dragover', (event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
    });
    
    // Drop - přidání obrázku na plátno
    wallpaperCanvas.addEventListener('drop', handleCanvasDrop);
    
    // Kliknutí na plátno (deselect)
    wallpaperCanvas.addEventListener('mousedown', (event) => {
        if (event.target === wallpaperCanvas) {
            selectElement(null);
        }
    });
    
    wallpaperCanvas.addEventListener('touchstart', (event) => {
        if (event.target === wallpaperCanvas) {
            selectElement(null);
        }
    }, { passive: false });
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ⌨️ KLÁVESOVÉ ZKRATKY
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function initKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ignoruj klávesy, pokud je focus na input elementu
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
        
        // Delete/Backspace = Smazat vybraný obrázek
        if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElement) {
            e.preventDefault();
            deleteImage();
        }
        
        // Šipky = Posun obrázku
        if (selectedElement && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            moveImageWithArrows(e.key, e.shiftKey);
        }
    });
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📤 NAHRÁVÁNÍ OBRÁZKŮ DO GALERIE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function handleImageUpload(event) {
    const files = event.target.files;
    
    // Vyčistit placeholder text při prvním nahrání
    if (files.length > 0) {
        const placeholder = galleryContainer.querySelector('p');
        if (placeholder) {
            placeholder.remove();
        }
    }
    
    for (const file of files) {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.draggable = true;
                img.dataset.src = e.target.result;
                img.alt = 'Nahraný obrázek';
                img.addEventListener('dragstart', handleThumbnailDragStart);
                img.classList.add('tooltip');
                img.setAttribute('data-tooltip', file.name);
                galleryContainer.appendChild(img);
            };
            reader.readAsDataURL(file);
        }
    }
}

function handleThumbnailDragStart(event) {
    event.dataTransfer.setData('text/plain', event.target.dataset.src);
    event.dataTransfer.effectAllowed = 'copy';
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🎨 PŘIDÁNÍ OBRÁZKU NA PLÁTNO (DROP)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function handleCanvasDrop(event) {
    event.preventDefault();
    const imgSrc = event.dataTransfer.getData('text/plain');
    if (!imgSrc) return;
    
    const img = new Image();
    img.onload = () => {
        const canvasImage = document.createElement('img');
        canvasImage.src = imgSrc;
        canvasImage.className = 'canvas-image';
        canvasImage.alt = 'Obrázek na plátně';
        
        const canvasRect = wallpaperCanvas.getBoundingClientRect();
        let initialX = event.clientX - canvasRect.left;
        let initialY = event.clientY - canvasRect.top;
        
        let initialWidth = img.naturalWidth;
        let initialHeight = img.naturalHeight;
        const maxWidthOnCanvas = wallpaperCanvas.offsetWidth * 0.4;
        const maxHeightOnCanvas = wallpaperCanvas.offsetHeight * 0.4;
        
        const widthRatio = maxWidthOnCanvas / initialWidth;
        const heightRatio = maxHeightOnCanvas / initialHeight;
        const scale = Math.min(widthRatio, heightRatio, 1);
        
        initialWidth *= scale;
        initialHeight *= scale;
        
        // Uložit originální velikost
        originalImageSizes.set(canvasImage, {
            width: img.naturalWidth,
            height: img.naturalHeight
        });
        
        // Vycentrovat na pozici myši
        initialX -= initialWidth / 2;
        initialY -= initialHeight / 2;
        
        // Omezit v rámci plátna
        initialX = Math.max(0, Math.min(initialX, wallpaperCanvas.offsetWidth - initialWidth));
        initialY = Math.max(0, Math.min(initialY, wallpaperCanvas.offsetHeight - initialHeight));
        
        canvasImage.style.left = `${initialX}px`;
        canvasImage.style.top = `${initialY}px`;
        canvasImage.style.width = `${initialWidth}px`;
        canvasImage.style.height = `${initialHeight}px`;
        canvasImage.style.zIndex = currentZIndex++;
        
        // Event listenery pro obrázek
        canvasImage.addEventListener('mousedown', handleImageMouseDown);
        canvasImage.addEventListener('touchstart', handleImageMouseDown, { passive: false });
        canvasImage.addEventListener('wheel', handleImageWheel, { passive: false });
        canvasImage.addEventListener('dblclick', handleImageDoubleClick);
        
        wallpaperCanvas.appendChild(canvasImage);
        selectElement(canvasImage);
    };
    img.src = imgSrc;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🖱️ VÝBĚR ELEMENTU
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function selectElement(element) {
    if (selectedElement && selectedElement !== element) {
        selectedElement.classList.remove('selected');
        removeResizeHandles();
    }
    if (element) {
        selectedElement = element;
        selectedElement.classList.add('selected');
        selectedElement.style.zIndex = currentZIndex++;
        createResizeHandles(selectedElement);
        
        // Zobrazit ovládací prvky
        if (selectionControls) {
            selectionControls.style.display = 'block';
        }
        if (noSelectionMsg) {
            noSelectionMsg.style.display = 'none';
        }
    } else {
        selectedElement = null;
        removeResizeHandles();
        
        // Skrýt ovládací prvky
        if (selectionControls) {
            selectionControls.style.display = 'none';
        }
        if (noSelectionMsg) {
            noSelectionMsg.style.display = 'block';
        }
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔄 KOLEČKO MYŠI - RYCHLÁ ZMĚNA VELIKOSTI
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function handleImageWheel(event) {
    event.preventDefault();
    if (!event.target.classList.contains('canvas-image')) return;
    selectElement(event.target);
    
    const delta = event.deltaY > 0 ? -0.05 : 0.05;
    const currentWidth = selectedElement.offsetWidth;
    const currentHeight = selectedElement.offsetHeight;
    const maintainAspectRatio = event.shiftKey;
    const aspectRatio = currentWidth / currentHeight;
    
    let newWidth = currentWidth * (1 + delta);
    let newHeight;
    
    if (maintainAspectRatio) {
        newHeight = newWidth / aspectRatio;
    } else {
        newHeight = currentHeight * (1 + delta);
    }
    
    newWidth = Math.max(MIN_IMG_SIZE, Math.min(MAX_IMG_SIZE, newWidth));
    newHeight = Math.max(MIN_IMG_SIZE, Math.min(MAX_IMG_SIZE, newHeight));
    
    const canvasRect = wallpaperCanvas.getBoundingClientRect();
    const mouseXOnCanvas = event.clientX - canvasRect.left;
    const mouseYOnCanvas = event.clientY - canvasRect.top;
    
    const relativeMouseX = (mouseXOnCanvas - selectedElement.offsetLeft) / currentWidth;
    const relativeMouseY = (mouseYOnCanvas - selectedElement.offsetTop) / currentHeight;
    
    let newX = mouseXOnCanvas - (newWidth * relativeMouseX);
    let newY = mouseYOnCanvas - (newHeight * relativeMouseY);
    
    newX = Math.max(0, Math.min(newX, wallpaperCanvas.offsetWidth - newWidth));
    newY = Math.max(0, Math.min(newY, wallpaperCanvas.offsetHeight - newHeight));
    
    selectedElement.style.left = `${newX}px`;
    selectedElement.style.top = `${newY}px`;
    selectedElement.style.width = `${newWidth}px`;
    selectedElement.style.height = `${newHeight}px`;
    updateResizeHandlesPosition();
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🖱️ DOUBLE CLICK - RESET NA PŮVODNÍ VELIKOST
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function handleImageDoubleClick(event) {
    event.preventDefault();
    if (!event.target.classList.contains('canvas-image')) return;
    selectElement(event.target);
    
    const originalSize = originalImageSizes.get(selectedElement);
    if (originalSize) {
        const maxWidth = wallpaperCanvas.offsetWidth * 0.8;
        const maxHeight = wallpaperCanvas.offsetHeight * 0.8;
        const widthRatio = maxWidth / originalSize.width;
        const heightRatio = maxHeight / originalSize.height;
        const scale = Math.min(widthRatio, heightRatio, 1);
        
        const newWidth = originalSize.width * scale;
        const newHeight = originalSize.height * scale;
        
        const newX = (wallpaperCanvas.offsetWidth - newWidth) / 2;
        const newY = (wallpaperCanvas.offsetHeight - newHeight) / 2;
        
        selectedElement.style.left = `${newX}px`;
        selectedElement.style.top = `${newY}px`;
        selectedElement.style.width = `${newWidth}px`;
        selectedElement.style.height = `${newHeight}px`;
        updateResizeHandlesPosition();
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🖱️ MOUSEDOWN NA OBRÁZKU - ZAČÁTEK DRAG
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function handleImageMouseDown(event) {
    event.preventDefault();
    if (!event.target.classList.contains('canvas-image')) return;
    selectElement(event.target);
    
    const eventPos = getEventPosition(event);
    const canvasRect = wallpaperCanvas.getBoundingClientRect();
    dragOffsetX = eventPos.clientX - canvasRect.left - selectedElement.offsetLeft;
    dragOffsetY = eventPos.clientY - canvasRect.top - selectedElement.offsetTop;
    
    selectedElement.style.cursor = 'grabbing';
    
    document.addEventListener('mousemove', dragImage);
    document.addEventListener('mouseup', stopDrag);
    document.addEventListener('touchmove', dragImage, { passive: false });
    document.addEventListener('touchend', stopDrag);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔗 SNAP SYSTÉM - PŘICHYTÁVÁNÍ
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function ensureSvgOverlay() {
    if (!svgSnapOverlay) {
        svgSnapOverlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svgSnapOverlay.classList.add('snap-overlay-svg');
        wallpaperCanvas.appendChild(svgSnapOverlay);
    }
    return svgSnapOverlay;
}

function drawGuideLine(x1, y1, x2, y2, type = 'image-snap') {
    const overlay = ensureSvgOverlay();
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1);
    line.setAttribute('y1', y1);
    line.setAttribute('x2', x2);
    line.setAttribute('y2', y2);
    line.classList.add(type);
    overlay.appendChild(line);
}

function clearGuideLines() {
    if (svgSnapOverlay) {
        svgSnapOverlay.innerHTML = '';
    }
}

function drawActiveSnappingGuides(element) {
    clearGuideLines();
    if (!snapEnabled) return;
    
    const canvasWidth = wallpaperCanvas.offsetWidth;
    const canvasHeight = wallpaperCanvas.offsetHeight;
    const elWidth = element.offsetWidth;
    const elHeight = element.offsetHeight;
    const elRect = {
        left: element.offsetLeft,
        right: element.offsetLeft + elWidth,
        top: element.offsetTop,
        bottom: element.offsetTop + elHeight,
        centerX: element.offsetLeft + elWidth / 2,
        centerY: element.offsetTop + elHeight / 2
    };
    
    // Kontrola přichycení k jiným obrázkům
    const otherImages = Array.from(wallpaperCanvas.querySelectorAll('.canvas-image:not(.selected)'));
    for (const targetEl of otherImages) {
        const targetWidth = targetEl.offsetWidth;
        const targetHeight = targetEl.offsetHeight;
        const targetEdges = {
            left: targetEl.offsetLeft,
            right: targetEl.offsetLeft + targetWidth,
            top: targetEl.offsetTop,
            bottom: targetEl.offsetTop + targetHeight,
            centerX: targetEl.offsetLeft + targetWidth / 2,
            centerY: targetEl.offsetTop + targetHeight / 2
        };
        
        // X osy
        const xChecks = [
            { elVal: elRect.left, targetVal: targetEdges.left },
            { elVal: elRect.left, targetVal: targetEdges.right },
            { elVal: elRect.right, targetVal: targetEdges.left },
            { elVal: elRect.right, targetVal: targetEdges.right },
            { elVal: elRect.centerX, targetVal: targetEdges.centerX },
        ];
        for (const check of xChecks) {
            if (Math.abs(check.elVal - check.targetVal) < SNAP_THRESHOLD) {
                drawGuideLine(check.targetVal, 0, check.targetVal, canvasHeight, 'image-snap');
            }
        }
        
        // Y osy
        const yChecks = [
            { elVal: elRect.top, targetVal: targetEdges.top },
            { elVal: elRect.top, targetVal: targetEdges.bottom },
            { elVal: elRect.bottom, targetVal: targetEdges.top },
            { elVal: elRect.bottom, targetVal: targetEdges.bottom },
            { elVal: elRect.bottom, targetVal: targetEdges.centerY },
            { elVal: elRect.centerY, targetVal: targetEdges.top },
            { elVal: elRect.centerY, targetVal: targetEdges.bottom },
            { elVal: elRect.centerY, targetVal: targetEdges.centerY },
        ];
        for (const check of yChecks) {
            if (Math.abs(check.elVal - check.targetVal) < SNAP_THRESHOLD) {
                drawGuideLine(0, check.targetVal, canvasWidth, check.targetVal, 'image-snap');
            }
        }
    }
    
    // Kontrola přichycení k okrajům plátna
    const canvasXChecks = [
        { elVal: elRect.left, targetVal: 0, type: 'canvas-edge-snap' },
        { elVal: elRect.right, targetVal: canvasWidth, type: 'canvas-edge-snap' },
        { elVal: elRect.centerX, targetVal: canvasWidth / 2, type: 'canvas-center-snap' },
    ];
    for (const check of canvasXChecks) {
        if (Math.abs(check.elVal - check.targetVal) < SNAP_THRESHOLD) {
            drawGuideLine(check.targetVal, 0, check.targetVal, canvasHeight, check.type);
        }
    }
    
    const canvasYChecks = [
        { elVal: elRect.top, targetVal: 0, type: 'canvas-edge-snap' },
        { elVal: elRect.bottom, targetVal: canvasHeight, type: 'canvas-edge-snap' },
        { elVal: elRect.centerY, targetVal: canvasHeight / 2, type: 'canvas-center-snap' },
    ];
    for (const check of canvasYChecks) {
        if (Math.abs(check.elVal - check.targetVal) < SNAP_THRESHOLD) {
            drawGuideLine(0, check.targetVal, canvasWidth, check.targetVal, check.type);
        }
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🖱️ DRAG IMAGE - POHYB OBRÁZKU
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function dragImage(event) {
    event.preventDefault();
    if (!selectedElement) return;
    
    const eventPos = getEventPosition(event);
    const canvasRect = wallpaperCanvas.getBoundingClientRect();
    const proposedX = eventPos.clientX - canvasRect.left - dragOffsetX;
    const proposedY = eventPos.clientY - canvasRect.top - dragOffsetY;
    
    const draggedEl = selectedElement;
    const draggedWidth = draggedEl.offsetWidth;
    const draggedHeight = draggedEl.offsetHeight;
    
    let finalX = proposedX;
    let finalY = proposedY;
    
    const canvasWidth = wallpaperCanvas.offsetWidth;
    const canvasHeight = wallpaperCanvas.offsetHeight;
    
    // Přichytávání k jiným obrázkům
    if (snapEnabled) {
        const draggedProposedEdges = {
            left: proposedX,
            right: proposedX + draggedWidth,
            top: proposedY,
            bottom: proposedY + draggedHeight,
            centerX: proposedX + draggedWidth / 2,
            centerY: proposedY + draggedHeight / 2
        };
        
        const otherImages = Array.from(wallpaperCanvas.querySelectorAll('.canvas-image:not(.selected)'));
        for (const targetEl of otherImages) {
            const targetWidth = targetEl.offsetWidth;
            const targetHeight = targetEl.offsetHeight;
            const targetEdges = {
                left: targetEl.offsetLeft,
                right: targetEl.offsetLeft + targetWidth,
                top: targetEl.offsetTop,
                bottom: targetEl.offsetTop + targetHeight,
                centerX: targetEl.offsetLeft + targetWidth / 2,
                centerY: targetEl.offsetTop + targetHeight / 2
            };
            
            const xSnaps = [
                { dVal: draggedProposedEdges.left, tVal: targetEdges.left, assignOffset: 0 },
                { dVal: draggedProposedEdges.left, tVal: targetEdges.right, assignOffset: 0 },
                { dVal: draggedProposedEdges.right, tVal: targetEdges.left, assignOffset: -draggedWidth },
                { dVal: draggedProposedEdges.right, tVal: targetEdges.right, assignOffset: -draggedWidth },
                { dVal: draggedProposedEdges.centerX, tVal: targetEdges.centerX, assignOffset: -draggedWidth / 2 },
            ];
            for (const snap of xSnaps) {
                if (Math.abs(snap.dVal - snap.tVal) < SNAP_THRESHOLD) {
                    finalX = snap.tVal + snap.assignOffset;
                    break;
                }
            }
            
            const ySnaps = [
                { dVal: draggedProposedEdges.top, tVal: targetEdges.top, assignOffset: 0 },
                { dVal: draggedProposedEdges.top, tVal: targetEdges.bottom, assignOffset: 0 },
                { dVal: draggedProposedEdges.bottom, tVal: targetEdges.top, assignOffset: -draggedHeight },
                { dVal: draggedProposedEdges.bottom, tVal: targetEdges.bottom, assignOffset: -draggedHeight },
                { dVal: draggedProposedEdges.bottom, tVal: targetEdges.centerY, assignOffset: -draggedHeight },
                { dVal: draggedProposedEdges.centerY, tVal: targetEdges.top, assignOffset: -draggedHeight / 2 },
                { dVal: draggedProposedEdges.centerY, tVal: targetEdges.bottom, assignOffset: -draggedHeight / 2 },
                { dVal: draggedProposedEdges.centerY, tVal: targetEdges.centerY, assignOffset: -draggedHeight / 2 },
            ];
            for (const snap of ySnaps) {
                if (Math.abs(snap.dVal - snap.tVal) < SNAP_THRESHOLD) {
                    finalY = snap.tVal + snap.assignOffset;
                    break;
                }
            }
        }
        
        // Přichytávání k okrajům plátna
        const canvasXSnaps = [
            { dVal: draggedProposedEdges.left, tVal: 0, assignFinalX: 0 },
            { dVal: draggedProposedEdges.right, tVal: canvasWidth, assignFinalX: canvasWidth - draggedWidth },
            { dVal: draggedProposedEdges.centerX, tVal: canvasWidth / 2, assignFinalX: canvasWidth / 2 - draggedWidth / 2 },
        ];
        for (const snap of canvasXSnaps) {
            if (Math.abs(snap.dVal - snap.tVal) < SNAP_THRESHOLD) {
                finalX = snap.assignFinalX;
                break;
            }
        }
        
        const canvasYSnaps = [
            { dVal: draggedProposedEdges.top, tVal: 0, assignFinalY: 0 },
            { dVal: draggedProposedEdges.bottom, tVal: canvasHeight, assignFinalY: canvasHeight - draggedHeight },
            { dVal: draggedProposedEdges.centerY, tVal: canvasHeight / 2, assignFinalY: canvasHeight / 2 - draggedHeight / 2 },
        ];
        for (const snap of canvasYSnaps) {
            if (Math.abs(snap.dVal - snap.tVal) < SNAP_THRESHOLD) {
                finalY = snap.assignFinalY;
                break;
            }
        }
    }
    
    finalX = Math.max(0, Math.min(finalX, canvasWidth - draggedWidth));
    finalY = Math.max(0, Math.min(finalY, canvasHeight - draggedHeight));
    
    selectedElement.style.left = `${finalX}px`;
    selectedElement.style.top = `${finalY}px`;
    
    drawActiveSnappingGuides(selectedElement);
    updateResizeHandlesPosition();
}

function stopDrag() {
    if (selectedElement) {
        selectedElement.style.cursor = 'grab';
    }
    clearGuideLines();
    document.removeEventListener('mousemove', dragImage);
    document.removeEventListener('mouseup', stopDrag);
    document.removeEventListener('touchmove', dragImage);
    document.removeEventListener('touchend', stopDrag);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📐 RESIZE HANDLES
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function createResizeHandles(element) {
    removeResizeHandles();
    const handleTypes = ['nw', 'ne', 'sw', 'se'];
    handleTypes.forEach(type => {
        const handle = document.createElement('div');
        handle.className = `resize-handle ${type}`;
        handle.dataset.type = type;
        handle.addEventListener('mousedown', startResize);
        handle.addEventListener('touchstart', startResize, { passive: false });
        wallpaperCanvas.appendChild(handle);
    });
    updateResizeHandlesPosition();
}

function updateResizeHandlesPosition() {
    const handles = wallpaperCanvas.querySelectorAll('.resize-handle');
    if (!selectedElement || !selectedElement.classList.contains('selected') || handles.length === 0) {
        handles.forEach(h => h.style.display = 'none');
        return;
    }
    handles.forEach(h => h.style.display = 'block');
    
    const elLeft = selectedElement.offsetLeft;
    const elTop = selectedElement.offsetTop;
    const elWidth = selectedElement.offsetWidth;
    const elHeight = selectedElement.offsetHeight;
    const handleOffset = 8;
    
    const nw = wallpaperCanvas.querySelector('.resize-handle.nw');
    const ne = wallpaperCanvas.querySelector('.resize-handle.ne');
    const sw = wallpaperCanvas.querySelector('.resize-handle.sw');
    const se = wallpaperCanvas.querySelector('.resize-handle.se');
    
    if (nw) {
        nw.style.left = `${elLeft - handleOffset}px`;
        nw.style.top = `${elTop - handleOffset}px`;
    }
    if (ne) {
        ne.style.left = `${elLeft + elWidth - handleOffset}px`;
        ne.style.top = `${elTop - handleOffset}px`;
    }
    if (sw) {
        sw.style.left = `${elLeft - handleOffset}px`;
        sw.style.top = `${elTop + elHeight - handleOffset}px`;
    }
    if (se) {
        se.style.left = `${elLeft + elWidth - handleOffset}px`;
        se.style.top = `${elTop + elHeight - handleOffset}px`;
    }
}

function removeResizeHandles() {
    const handles = wallpaperCanvas.querySelectorAll('.resize-handle');
    handles.forEach(handle => handle.remove());
}

function startResize(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!selectedElement) return;
    
    resizeHandleType = event.target.dataset.type;
    const eventPos = getEventPosition(event);
    resizeStartX = eventPos.clientX;
    resizeStartY = eventPos.clientY;
    resizeOriginalX = selectedElement.offsetLeft;
    resizeOriginalY = selectedElement.offsetTop;
    resizeOriginalWidth = selectedElement.offsetWidth;
    resizeOriginalHeight = selectedElement.offsetHeight;
    
    document.addEventListener('mousemove', resizeImage);
    document.addEventListener('mouseup', stopResize);
    document.addEventListener('touchmove', resizeImage, { passive: false });
    document.addEventListener('touchend', stopResize);
}

function resizeImage(event) {
    event.preventDefault();
    if (!selectedElement || !resizeHandleType) return;
    updateMaxImageSize();
    
    const eventPos = getEventPosition(event);
    let deltaX = eventPos.clientX - resizeStartX;
    let deltaY = eventPos.clientY - resizeStartY;
    
    let newX = resizeOriginalX;
    let newY = resizeOriginalY;
    let newWidth = resizeOriginalWidth;
    let newHeight = resizeOriginalHeight;
    
    const maintainAspectRatio = event.shiftKey;
    const aspectRatio = resizeOriginalWidth / resizeOriginalHeight;
    
    switch (resizeHandleType) {
        case 'se':
            newWidth = resizeOriginalWidth + deltaX;
            newHeight = maintainAspectRatio ? newWidth / aspectRatio : resizeOriginalHeight + deltaY;
            break;
        case 'sw':
            newWidth = resizeOriginalWidth - deltaX;
            newHeight = maintainAspectRatio ? newWidth / aspectRatio : resizeOriginalHeight + deltaY;
            newX = resizeOriginalX + deltaX;
            break;
        case 'ne':
            newWidth = resizeOriginalWidth + deltaX;
            newHeight = maintainAspectRatio ? newWidth / aspectRatio : resizeOriginalHeight - deltaY;
            newY = resizeOriginalY + deltaY;
            break;
        case 'nw':
            newWidth = resizeOriginalWidth - deltaX;
            newHeight = maintainAspectRatio ? newWidth / aspectRatio : resizeOriginalHeight - deltaY;
            newX = resizeOriginalX + deltaX;
            newY = resizeOriginalY + deltaY;
            break;
    }
    
    // Omezení minimální velikosti
    if (newWidth < MIN_IMG_SIZE) {
        const widthDiff = MIN_IMG_SIZE - newWidth;
        newWidth = MIN_IMG_SIZE;
        if (maintainAspectRatio) newHeight = newWidth / aspectRatio;
        if (resizeHandleType.includes('w')) newX -= widthDiff;
    }
    if (newHeight < MIN_IMG_SIZE) {
        const heightDiff = MIN_IMG_SIZE - newHeight;
        newHeight = MIN_IMG_SIZE;
        if (maintainAspectRatio) newWidth = newHeight * aspectRatio;
        if (resizeHandleType.includes('n')) newY -= heightDiff;
    }
    
    // Omezení maximální velikosti
    if (newWidth > MAX_IMG_SIZE) {
        newWidth = MAX_IMG_SIZE;
        if (maintainAspectRatio) newHeight = newWidth / aspectRatio;
    }
    if (newHeight > MAX_IMG_SIZE) {
        newHeight = MAX_IMG_SIZE;
        if (maintainAspectRatio) newWidth = newHeight * aspectRatio;
    }
    
    // Omezení v rámci plátna
    if (newX < 0) {
        newWidth += newX;
        newX = 0;
        if (maintainAspectRatio) newHeight = newWidth / aspectRatio;
    }
    if (newY < 0) {
        newHeight += newY;
        newY = 0;
        if (maintainAspectRatio) newWidth = newHeight * aspectRatio;
    }
    if (newX + newWidth > wallpaperCanvas.offsetWidth) {
        newWidth = wallpaperCanvas.offsetWidth - newX;
        if (maintainAspectRatio) newHeight = newWidth / aspectRatio;
    }
    if (newY + newHeight > wallpaperCanvas.offsetHeight) {
        newHeight = wallpaperCanvas.offsetHeight - newY;
        if (maintainAspectRatio) newWidth = newHeight * aspectRatio;
    }
    
    // Snap logika při resize (volitelné)
    if (snapEnabled) {
        const proposedEdges = {
            left: newX,
            right: newX + newWidth,
            top: newY,
            bottom: newY + newHeight,
            centerX: newX + newWidth / 2,
            centerY: newY + newHeight / 2
        };
        
        const canvasWidth = wallpaperCanvas.offsetWidth;
        const canvasHeight = wallpaperCanvas.offsetHeight;
        
        // Snap k okrajům plátna
        const canvasXSnaps = [
            { dVal: proposedEdges.left, tVal: 0, assignFinalX: 0 },
            { dVal: proposedEdges.right, tVal: canvasWidth, assignFinalX: canvasWidth - newWidth },
            { dVal: proposedEdges.centerX, tVal: canvasWidth / 2, assignFinalX: canvasWidth / 2 - newWidth / 2 },
        ];
        for (const snap of canvasXSnaps) {
            if (Math.abs(snap.dVal - snap.tVal) < SNAP_THRESHOLD) {
                newX = snap.assignFinalX;
                if (maintainAspectRatio) {
                    newWidth = newHeight * aspectRatio;
                }
                break;
            }
        }
        
        const canvasYSnaps = [
            { dVal: proposedEdges.top, tVal: 0, assignFinalY: 0 },
            { dVal: proposedEdges.bottom, tVal: canvasHeight, assignFinalY: canvasHeight - newHeight },
            { dVal: proposedEdges.centerY, tVal: canvasHeight / 2, assignFinalY: canvasHeight / 2 - newHeight / 2 },
        ];
        for (const snap of canvasYSnaps) {
            if (Math.abs(snap.dVal - snap.tVal) < SNAP_THRESHOLD) {
                newY = snap.assignFinalY;
                if (maintainAspectRatio) {
                    newHeight = newWidth / aspectRatio;
                }
                break;
            }
        }
    }
    
    selectedElement.style.left = `${newX}px`;
    selectedElement.style.top = `${newY}px`;
    selectedElement.style.width = `${newWidth}px`;
    selectedElement.style.height = `${newHeight}px`;
    
    drawActiveSnappingGuides(selectedElement);
    updateResizeHandlesPosition();
}

function stopResize() {
    resizeHandleType = null;
    clearGuideLines();
    document.removeEventListener('mousemove', resizeImage);
    document.removeEventListener('mouseup', stopResize);
    document.removeEventListener('touchmove', resizeImage);
    document.removeEventListener('touchend', stopResize);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🎯 POMOCNÉ FUNKCE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function getEventPosition(event) {
    if (event.touches && event.touches.length > 0) {
        return { clientX: event.touches[0].clientX, clientY: event.touches[0].clientY };
    }
    return { clientX: event.clientX, clientY: event.clientY };
}

function updateMaxImageSize() {
    MAX_IMG_SIZE = Math.max(wallpaperCanvas.offsetWidth * 2, wallpaperCanvas.offsetHeight * 2);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🗑️ SMAZÁNÍ OBRÁZKU
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function deleteImage() {
    if (selectedElement) {
        originalImageSizes.delete(selectedElement);
        wallpaperCanvas.removeChild(selectedElement);
        removeResizeHandles();
        selectedElement = null;
        
        // Skrýt ovládací prvky
        if (selectionControls) {
            selectionControls.style.display = 'none';
        }
        if (noSelectionMsg) {
            noSelectionMsg.style.display = 'block';
        }
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ⬆️⬇️⬅️➡️ POSUN ŠIPKAMI
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function moveImageWithArrows(key, shiftKey) {
    if (!selectedElement) return;
    
    const step = shiftKey ? 10 : 1;
    let newX = selectedElement.offsetLeft;
    let newY = selectedElement.offsetTop;
    
    switch (key) {
        case 'ArrowUp':
            newY -= step;
            break;
        case 'ArrowDown':
            newY += step;
            break;
        case 'ArrowLeft':
            newX -= step;
            break;
        case 'ArrowRight':
            newX += step;
            break;
    }
    
    newX = Math.max(0, Math.min(newX, wallpaperCanvas.offsetWidth - selectedElement.offsetWidth));
    newY = Math.max(0, Math.min(newY, wallpaperCanvas.offsetHeight - selectedElement.offsetHeight));
    
    selectedElement.style.left = `${newX}px`;
    selectedElement.style.top = `${newY}px`;
    updateResizeHandlesPosition();
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📍 ZAROVNÁNÍ OBRÁZKU
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function alignElement(direction) {
    if (!selectedElement) return;
    
    const canvasWidth = wallpaperCanvas.offsetWidth;
    const canvasHeight = wallpaperCanvas.offsetHeight;
    const elWidth = selectedElement.offsetWidth;
    const elHeight = selectedElement.offsetHeight;
    
    let newX = selectedElement.offsetLeft;
    let newY = selectedElement.offsetTop;
    
    switch (direction) {
        case 'top':
            newY = 0;
            break;
        case 'vertical-center':
            newY = (canvasHeight - elHeight) / 2;
            break;
        case 'bottom':
            newY = canvasHeight - elHeight;
            break;
        case 'left':
            newX = 0;
            break;
        case 'horizontal-center':
            newX = (canvasWidth - elWidth) / 2;
            break;
        case 'right':
            newX = canvasWidth - elWidth;
            break;
    }
    
    newX = Math.max(0, Math.min(newX, canvasWidth - elWidth));
    newY = Math.max(0, Math.min(newY, canvasHeight - elHeight));
    
    selectedElement.style.left = `${newX}px`;
    selectedElement.style.top = `${newY}px`;
    updateResizeHandlesPosition();
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📏 NASTAVENÍ ROZMĚRŮ PLÁTNA
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function setCanvasDimensions(width, height) {
    wallpaperCanvas.style.width = `${width}px`;
    wallpaperCanvas.style.height = `${height}px`;
    
    if (canvasDimensionsLabel) {
        canvasDimensionsLabel.textContent = `${width}x${height}px`;
    }
    
    updateMaxImageSize();
    
    // Vycentrovat plátno ve scrollovatelném kontejneru
    const container = document.getElementById('wallpaperCanvasContainer');
    if (container) {
        if (wallpaperCanvas.offsetWidth > container.offsetWidth) {
            container.scrollLeft = (wallpaperCanvas.offsetWidth - container.offsetWidth) / 2;
        } else {
            container.scrollLeft = 0;
        }
        if (wallpaperCanvas.offsetHeight > container.offsetHeight) {
            container.scrollTop = (wallpaperCanvas.offsetHeight - container.offsetHeight) / 2;
        } else {
            container.scrollTop = 0;
        }
    }
    
    // Překreslit mřížku, pokud je viditelná
    if (gridVisible) {
        createGrid();
    }
    
    // Upravit pozice obrázků, pokud se vejdou mimo nové rozměry
    if (selectedElement) {
        let newX = selectedElement.offsetLeft;
        let newW = selectedElement.offsetWidth;
        let newY = selectedElement.offsetTop;
        let newH = selectedElement.offsetHeight;
        
        if (newX + newW > width) {
            newX = Math.max(0, width - newW);
            if (newX + newW > width) {
                newW = width - newX;
            }
        }
        if (newY + newH > height) {
            newY = Math.max(0, height - newH);
            if (newY + newH > height) {
                newH = height - newY;
            }
        }
        
        selectedElement.style.left = `${newX}px`;
        selectedElement.style.top = `${newY}px`;
        selectedElement.style.width = `${newW}px`;
        selectedElement.style.height = `${newH}px`;
        updateResizeHandlesPosition();
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔲 MŘÍŽKA
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function toggleGrid() {
    const svg = document.getElementById('gridOverlay');
    const btn = document.getElementById('gridToggleBtn');
    
    gridVisible = !gridVisible;
    
    if (gridVisible) {
        createGrid();
        svg.style.display = 'block';
        if (btn) btn.textContent = '✅ Skrýt mřížku';
    } else {
        svg.style.display = 'none';
        if (btn) btn.textContent = '🔲 Zobrazit mřížku';
    }
}

function updateGridSize() {
    gridSize = parseInt(document.getElementById('gridSizeSelect').value);
    if (gridVisible) {
        createGrid();
    }
}

function createGrid() {
    const svg = document.getElementById('gridOverlay');
    const canvas = wallpaperCanvas;
    
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;
    
    console.log('=== KALIBRACE MŘÍŽKY ===');
    console.log('Canvas:', width, '×', height);
    
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.innerHTML = '';
    
    // Výpočet buněk
    const originalWidth = 1920;
    const originalHeight = 1080;
    const originalGridSize = gridSize;
    
    const columnsCount = Math.floor(originalWidth / originalGridSize);
    const rowsCount = Math.floor(originalHeight / originalGridSize);
    
    const cellWidth = width / columnsCount;
    const cellHeight = height / rowsCount;
    
    console.log('Sloupců:', columnsCount, '| Šířka buňky:', cellWidth.toFixed(2) + 'px');
    console.log('Řádků:', rowsCount, '| Výška buňky:', cellHeight.toFixed(2) + 'px');
    
    // Vertikální čáry + čísla
    for (let col = 0; col <= columnsCount; col++) {
        const x = col * cellWidth;
        
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x);
        line.setAttribute('y1', 0);
        line.setAttribute('x2', x);
        line.setAttribute('y2', height);
        line.setAttribute('stroke', col === 0 || col === columnsCount ? '#666' : '#999');
        line.setAttribute('stroke-width', col === 0 || col === columnsCount ? '2' : '1');
        line.setAttribute('opacity', '0.7');
        svg.appendChild(line);
        
        if (col > 0 && col < columnsCount) {
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', x - cellWidth/2);
            text.setAttribute('y', 15);
            text.setAttribute('fill', '#333');
            text.setAttribute('font-size', '11');
            text.setAttribute('font-weight', 'bold');
            text.setAttribute('text-anchor', 'middle');
            text.textContent = col;
            svg.appendChild(text);
        }
    }
    
    // Horizontální čáry + písmena
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let row = 0; row <= rowsCount; row++) {
        const y = row * cellHeight;
        
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', 0);
        line.setAttribute('y1', y);
        line.setAttribute('x2', width);
        line.setAttribute('y2', y);
        line.setAttribute('stroke', row === 0 || row === rowsCount ? '#666' : '#999');
        line.setAttribute('stroke-width', row === 0 || row === rowsCount ? '2' : '1');
        line.setAttribute('opacity', '0.7');
        svg.appendChild(line);
        
        if (row > 0 && row < rowsCount) {
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', 8);
            text.setAttribute('y', y - cellHeight/2 + 4);
            text.setAttribute('fill', '#333');
            text.setAttribute('font-size', '11');
            text.setAttribute('font-weight', 'bold');
            text.textContent = letters[row - 1];
            svg.appendChild(text);
        }
    }
    
    console.log('✅ Mřížka:', columnsCount + 'x' + rowsCount, 'buněk | Celkem:', svg.children.length, 'elementů');
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📥 STAŽENÍ TAPETY
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

async function downloadWallpaper() {
    // Skrýt mřížku dočasně
    const svg = document.getElementById('gridOverlay');
    const gridWasVisible = gridVisible;
    if (gridVisible) {
        svg.style.display = 'none';
    }
    
    // Skrýt outline vybraného obrázku
    const wasSelected = selectedElement;
    if (selectedElement) {
        selectedElement.classList.remove('selected');
        removeResizeHandles();
    }
    
    // Skrýt snap overlay
    if (svgSnapOverlay) {
        svgSnapOverlay.style.display = 'none';
    }
    
    try {
        // Použít html2canvas pro zachycení plátna
        const canvas = await html2canvas(wallpaperCanvas, {
            backgroundColor: window.getComputedStyle(wallpaperCanvas).backgroundColor || '#ffffff',
            scale: 2,
            logging: false
        });
        
        // Obnovit mřížku a outline
        if (gridWasVisible) {
            svg.style.display = 'block';
        }
        if (wasSelected) {
            selectElement(wasSelected);
        }
        if (svgSnapOverlay) {
            svgSnapOverlay.style.display = 'block';
        }
        
        // Stáhnout obrázek
        canvas.toBlob(function(blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'jirikova-tapeta.png';
            a.click();
            URL.revokeObjectURL(url);
            
            showMessage('📥 Tapeta stažena!', 'Soubor byl uložen.');
        });
    } catch (error) {
        console.error('Chyba při stahování:', error);
        showMessage('❌ Chyba!', 'Nepodařilo se stáhnout tapetu.');
        
        // Obnovit UI i v případě chyby
        if (gridWasVisible) {
            svg.style.display = 'block';
        }
        if (wasSelected) {
            selectElement(wasSelected);
        }
        if (svgSnapOverlay) {
            svgSnapOverlay.style.display = 'block';
        }
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 💬 MODÁLNÍ OKNO
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function showMessage(title, text) {
    const modal = document.getElementById('messageModal');
    const modalMessage = document.getElementById('modalMessage');
    
    if (modalMessage) {
        modalMessage.innerHTML = `<strong>${title}</strong><br>${text}`;
    }
    if (modal) modal.style.display = 'flex';
    
    // Automaticky zavřít po 3 sekundách
    setTimeout(() => {
        if (modal) modal.style.display = 'none';
    }, 3000);
}

function closeModal() {
    const modal = document.getElementById('messageModal');
    if (modal) modal.style.display = 'none';
}

// ═══════════════════════════════════════════════════════════════
// 🏁 KONEC SCRIPTU
// ═══════════════════════════════════════════════════════════════
// Všechny funkce připraveny k práci! 🖖🚀
// ═══════════════════════════════════════════════════════════════