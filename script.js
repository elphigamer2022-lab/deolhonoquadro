/*! © 2026 De Olho no Quadro — Samuel da Silva Correia. Todos os direitos reservados. Software proprietário protegido pelas Leis nº 9.610/98 e nº 9.609/98. Proibida a cópia, redistribuição, engenharia reversa ou criação de obras derivadas sem autorização expressa. Contato: deolhonoquadro@gmail.com */
// =========================================
// LÓGICA PRINCIPAL DO CANVAS E DESENHO
// =========================================
const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const workspace = document.getElementById('workspace');

function resizeCanvas() {
    const tempCanvas = document.createElement('canvas'); const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = canvas.width; tempCanvas.height = canvas.height;
    if (canvas.width > 0 && canvas.height > 0) tempCtx.drawImage(canvas, 0, 0);
    if (workspace.clientWidth > 0 && workspace.clientHeight > 0) {
        canvas.width = workspace.clientWidth;
        canvas.height = workspace.clientHeight;
        if (tempCanvas.width > 0 && tempCanvas.height > 0) ctx.drawImage(tempCanvas, 0, 0);
    }
    updateContextStyle();
}
window.addEventListener('resize', resizeCanvas);

let isDrawing = false, currentTool = 'pencil'; 
let startX = 0, startY = 0, lastX = 0, lastY = 0, snapshot; 
let textInput = null, textPos = { x: 0, y: 0 };
const activeTools = [];

const colorPicker = document.getElementById('color-picker');
const lineWidthPicker = document.getElementById('line-width');
const lineStylePicker = document.getElementById('line-style');
const btnClear = document.getElementById('btn-clear');
const bgSelector = document.getElementById('bg-selector');
const btnDownload = document.getElementById('btn-download');
const overlaysContainer = document.getElementById('overlays');
const btnImage = document.getElementById('btn-image');
const imageUpload = document.getElementById('image-upload');
const measureTooltip = document.getElementById('measure-tooltip');
const eraserCursor = document.getElementById('eraser-cursor');

const drawingTools = [
    { el: document.getElementById('btn-hand'), name: 'hand' },
    { el: document.getElementById('btn-pencil'), name: 'pencil' },
    { el: document.getElementById('btn-highlighter'), name: 'highlighter' },
    { el: document.getElementById('btn-eraser'), name: 'eraser' },
    { el: document.getElementById('btn-line'), name: 'line' },
    { el: document.getElementById('btn-rect'), name: 'rect' },
    { el: document.getElementById('btn-circle'), name: 'circle' },
    { el: document.getElementById('btn-triangle'), name: 'triangle' },
    { el: document.getElementById('btn-text'), name: 'text' }
];

bgSelector.addEventListener('change', (e) => { workspace.className = e.target.value; });

// =========================================
// SELETOR DE FORMATO DO QUADRO (FOLHAS ESTILO WORD)
// =========================================
const workspaceViewport = document.getElementById('workspace-viewport');
const btnPageSize = document.getElementById('btn-page-size');
const pageSizeLabel = document.getElementById('page-size-label');
const pageSizeMenu = document.getElementById('page-size-menu');

const PAGE_FORMATS = [
    { id: 'free', name: 'Quadro Livre (Tela Cheia)', shortName: 'Quadro Livre', sub: 'Ajusta-se automaticamente à janela', widthMm: null, heightMm: null },
    { id: 'a4', name: 'A4 (210 x 297 mm)', shortName: 'A4', sub: '21 cm x 29,7 cm', widthMm: 210, heightMm: 297 },
    { id: 'carta', name: 'Carta 216 x 279 mm', shortName: 'Carta', sub: '21,59 cm x 27,94 cm', widthMm: 215.9, heightMm: 279.4 },
    { id: 'oficio9', name: 'Ofício 9 (215 x 315 mm)', shortName: 'Ofício 9', sub: '21,49 cm x 31,5 cm', widthMm: 214.9, heightMm: 315 },
    { id: '85x13', name: '8,5 x 13 pol. (216 x 330 mm)', shortName: '8,5 x 13 pol.', sub: '21,59 cm x 33,02 cm', widthMm: 215.9, heightMm: 330.2 },
    { id: 'mexico-oficio', name: 'México-Ofício (216 x 341 mm)', shortName: 'México-Ofício', sub: '21,59 cm x 34,04 cm', widthMm: 215.9, heightMm: 340.4 },
    { id: 'oficio', name: 'Ofício 216 x 356 mm', shortName: 'Ofício', sub: '21,59 cm x 35,56 cm', widthMm: 215.9, heightMm: 355.6 },
    { id: 'executivo', name: 'Executivo 184 x 267 mm', shortName: 'Executivo', sub: '18,41 cm x 26,67 cm', widthMm: 184.1, heightMm: 266.7 },
    { id: 'envelope10', name: 'Envelope #10 (105 x 241 mm)', shortName: 'Envelope #10', sub: '10,48 cm x 24,13 cm', widthMm: 104.8, heightMm: 241.3 },
    { id: '8x10', name: '8 x 10 pol. (203 x 254 mm)', shortName: '8 x 10 pol.', sub: '20,32 cm x 25,4 cm', widthMm: 203.2, heightMm: 254 },
    { id: '5x7', name: '5 x 7 pol. (127 x 178 mm)', shortName: '5 x 7 pol.', sub: '12,7 cm x 17,8 cm', widthMm: 127, heightMm: 178 },
    { id: '4x6', name: '4 x 6 pol. (102 x 152 mm)', shortName: '4 x 6 pol.', sub: '10,16 cm x 15,24 cm', widthMm: 101.6, heightMm: 152.4 },
    { id: '35x5', name: '3,5 x 5 pol. (89 x 127 mm)', shortName: '3,5 x 5 pol.', sub: '8,9 cm x 12,7 cm', widthMm: 89, heightMm: 127 },
    { id: 'a6', name: 'A6 (105 x 148 mm)', shortName: 'A6', sub: '10,5 cm x 14,8 cm', widthMm: 105, heightMm: 148 },
    { id: 'meia-carta', name: 'Meia carta 140 x 216 mm', shortName: 'Meia carta', sub: '13,97 cm x 21,59 cm', widthMm: 139.7, heightMm: 215.9 },
    { id: 'tabloide', name: 'Tabloide (279,4 x 431,8 mm)', shortName: 'Tabloide', sub: '27,94 cm x 43,18 cm', widthMm: 279.4, heightMm: 431.8 },
    { id: 'a3', name: 'A3 (297 x 420 mm)', shortName: 'A3', sub: '29,7 cm x 42 cm', widthMm: 297, heightMm: 420 },
    { id: 'super-b', name: 'Super B (13 x 19 pol.; 329 x 483 mm)', shortName: 'Super B', sub: '32,9 cm x 48,3 cm', widthMm: 329, heightMm: 483 }
];

const workspaceZoomWrapper = document.getElementById('workspace-zoom-wrapper');
const btnZoomIn = document.getElementById('btn-zoom-in');
const btnZoomOut = document.getElementById('btn-zoom-out');
const btnZoomReset = document.getElementById('btn-zoom-reset');

let currentPageFormatId = 'free';
let currentZoom = 1;
const ZOOM_STEP = 0.1;
const MIN_ZOOM = 0.1;
let baseWorkspaceWidth = 0;
let baseWorkspaceHeight = 0;

function applyWorkspaceZoom() {
    if (!workspace || !workspaceZoomWrapper || !workspaceViewport) return;

    const percent = Math.round(currentZoom * 100);
    if (btnZoomReset) btnZoomReset.textContent = `${percent}%`;

    const isFree = currentPageFormatId === 'free';

    if (isFree && percent === 100) {
        workspaceViewport.classList.remove('zoomed-mode');
        workspaceZoomWrapper.style.width = '100%';
        workspaceZoomWrapper.style.height = '100%';
        workspace.style.width = '100%';
        workspace.style.height = '100%';
        workspace.style.transform = 'none';
        return;
    }

    if (isFree) {
        if (!baseWorkspaceWidth || !baseWorkspaceHeight) {
            baseWorkspaceWidth = workspace.clientWidth || workspaceViewport.clientWidth;
            baseWorkspaceHeight = workspace.clientHeight || workspaceViewport.clientHeight;
        }
        workspaceViewport.classList.add('zoomed-mode');
        workspace.style.width = baseWorkspaceWidth + 'px';
        workspace.style.height = baseWorkspaceHeight + 'px';
    } else {
        workspaceViewport.classList.remove('zoomed-mode');
    }

    const scaledW = Math.round(baseWorkspaceWidth * currentZoom);
    const scaledH = Math.round(baseWorkspaceHeight * currentZoom);

    workspaceZoomWrapper.style.width = scaledW + 'px';
    workspaceZoomWrapper.style.height = scaledH + 'px';
    workspace.style.transform = `scale(${currentZoom})`;
}

if (btnZoomIn) {
    btnZoomIn.addEventListener('click', () => {
        if (currentPageFormatId === 'free' && currentZoom === 1) {
            baseWorkspaceWidth = workspace.clientWidth;
            baseWorkspaceHeight = workspace.clientHeight;
        }
        currentZoom = Math.round((currentZoom + ZOOM_STEP) * 100) / 100;
        applyWorkspaceZoom();
    });
}

if (btnZoomOut) {
    btnZoomOut.addEventListener('click', () => {
        if (currentPageFormatId === 'free' && currentZoom === 1) {
            baseWorkspaceWidth = workspace.clientWidth;
            baseWorkspaceHeight = workspace.clientHeight;
        }
        currentZoom = Math.max(MIN_ZOOM, Math.round((currentZoom - ZOOM_STEP) * 100) / 100);
        applyWorkspaceZoom();
    });
}

if (btnZoomReset) {
    btnZoomReset.addEventListener('click', () => {
        currentZoom = 1;
        applyWorkspaceZoom();
    });
}

function applyPageFormat(formatId) {
    const fmt = PAGE_FORMATS.find(f => f.id === formatId) || PAGE_FORMATS[0];
    currentPageFormatId = fmt.id;
    if (pageSizeLabel) pageSizeLabel.textContent = fmt.shortName;

    if (!fmt.widthMm || !fmt.heightMm) {
        if (workspaceViewport) workspaceViewport.classList.remove('paper-mode');
        baseWorkspaceWidth = 0;
        baseWorkspaceHeight = 0;
        currentZoom = 1;
        applyWorkspaceZoom();
    } else {
        // Conversão padrão de impressão para tela (96 DPI: 1 mm = 3.779527559 px)
        const pxPerMm = 96 / 25.4;
        const pxW = Math.round(fmt.widthMm * pxPerMm);
        const pxH = Math.round(fmt.heightMm * pxPerMm);

        baseWorkspaceWidth = pxW;
        baseWorkspaceHeight = pxH;

        if (workspaceViewport) {
            workspaceViewport.classList.add('paper-mode');
            workspaceViewport.scrollTop = 0;
            workspaceViewport.scrollLeft = 0;
        }
        workspace.style.width = pxW + 'px';
        workspace.style.height = pxH + 'px';
        applyWorkspaceZoom();
    }

    renderPageSizeMenu();
    resizeCanvas();
}

function renderPageSizeMenu() {
    if (!pageSizeMenu) return;
    pageSizeMenu.innerHTML = '';
    PAGE_FORMATS.forEach(fmt => {
        const item = document.createElement('div');
        item.className = 'page-size-item' + (fmt.id === currentPageFormatId ? ' active' : '');
        item.innerHTML = `
            <div class="page-size-icon ${fmt.id === 'free' ? 'free-icon' : ''}"></div>
            <div class="page-size-info">
                <span class="page-size-title">${fmt.name}</span>
                <span class="page-size-sub">${fmt.sub}</span>
            </div>
        `;
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            applyPageFormat(fmt.id);
            pageSizeMenu.style.display = 'none';
        });
        pageSizeMenu.appendChild(item);
    });
}

if (btnPageSize && pageSizeMenu) {
    renderPageSizeMenu();
    btnPageSize.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = pageSizeMenu.style.display === 'block';
        pageSizeMenu.style.display = isOpen ? 'none' : 'block';
    });
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#page-size-dropdown')) {
            pageSizeMenu.style.display = 'none';
        }
    });
}

async function getCanvasImageWithBackground() {
    // Usa html2canvas para capturar o quadro inteiro (canvas + todas as ferramentas HTML/SVG de todos os anos)
    if (typeof html2canvas === 'function' && workspace) {
        try {
            const isCartesian = workspace.classList.contains('bg-cartesian');
            const scale = 2;
            const capturedCanvas = await html2canvas(workspace, {
                backgroundColor: isCartesian ? null : '#FFFFFF',
                useCORS: true,
                scale: scale,
                logging: false,
                ignoreElements: (el) => el.id === 'eraser-cursor' || el.id === 'measure-tooltip',
                onclone: (clonedDoc) => {
                    const clonedWs = clonedDoc.getElementById('workspace');
                    if (clonedWs) {
                        clonedWs.style.transform = 'none';
                        if (isCartesian) {
                            clonedWs.classList.remove('bg-cartesian');
                            clonedWs.style.setProperty('background-image', 'none', 'important');
                            clonedWs.style.setProperty('background-color', 'transparent', 'important');
                        }
                    }
                }
            });

            if (isCartesian) {
                const finalCanvas = document.createElement('canvas');
                finalCanvas.width = capturedCanvas.width;
                finalCanvas.height = capturedCanvas.height;
                const fCtx = finalCanvas.getContext('2d');

                const w = finalCanvas.width;
                const h = finalCanvas.height;
                const cx = w / 2;
                const cy = h / 2;
                const step = 40 * scale;

                // Fundo branco
                fCtx.fillStyle = '#FFFFFF';
                fCtx.fillRect(0, 0, w, h);

                // Grade cartesiana (#E5E7EB) alinhada ao centro
                fCtx.strokeStyle = '#E5E7EB';
                fCtx.lineWidth = 1 * scale;
                fCtx.beginPath();
                for (let x = cx; x <= w; x += step) { fCtx.moveTo(x, 0); fCtx.lineTo(x, h); }
                for (let x = cx - step; x >= 0; x -= step) { fCtx.moveTo(x, 0); fCtx.lineTo(x, h); }
                for (let y = cy; y <= h; y += step) { fCtx.moveTo(0, y); fCtx.lineTo(w, y); }
                for (let y = cy - step; y >= 0; y -= step) { fCtx.moveTo(0, y); fCtx.lineTo(w, y); }
                fCtx.stroke();

                // Eixos X e Y (#111827)
                fCtx.strokeStyle = '#111827';
                fCtx.lineWidth = 2 * scale;
                fCtx.beginPath();
                fCtx.moveTo(cx, 0); fCtx.lineTo(cx, h);
                fCtx.moveTo(0, cy); fCtx.lineTo(w, cy);
                fCtx.stroke();

                // Tracinhos e numeração dos eixos X e Y
                fCtx.fillStyle = '#374151';
                fCtx.font = `600 ${11 * scale}px sans-serif`;
                const tick = 4 * scale;
                const margin = 20 * scale;

                // Números do eixo X (positivos e negativos)
                fCtx.textAlign = 'center';
                fCtx.textBaseline = 'top';
                let n = 1;
                for (let x = cx + step; x <= w - margin; x += step, n++) {
                    fCtx.beginPath(); fCtx.moveTo(x, cy - tick); fCtx.lineTo(x, cy + tick); fCtx.stroke();
                    fCtx.fillText(String(n), x, cy + tick + 3 * scale);
                }
                n = -1;
                for (let x = cx - step; x >= margin; x -= step, n--) {
                    fCtx.beginPath(); fCtx.moveTo(x, cy - tick); fCtx.lineTo(x, cy + tick); fCtx.stroke();
                    fCtx.fillText(String(n), x, cy + tick + 3 * scale);
                }

                // Números do eixo Y (positivos acima, negativos abaixo)
                fCtx.textAlign = 'right';
                fCtx.textBaseline = 'middle';
                n = 1;
                for (let y = cy - step; y >= margin; y -= step, n++) {
                    fCtx.beginPath(); fCtx.moveTo(cx - tick, y); fCtx.lineTo(cx + tick, y); fCtx.stroke();
                    fCtx.fillText(String(n), cx - tick - 4 * scale, y);
                }
                n = -1;
                for (let y = cy + step; y <= h - margin; y += step, n--) {
                    fCtx.beginPath(); fCtx.moveTo(cx - tick, y); fCtx.lineTo(cx + tick, y); fCtx.stroke();
                    fCtx.fillText(String(n), cx - tick - 4 * scale, y);
                }

                // Origem (0) e rótulos x / y
                fCtx.textAlign = 'right';
                fCtx.textBaseline = 'top';
                fCtx.fillText('0', cx - 6 * scale, cy + 5 * scale);

                fCtx.font = `700 ${13 * scale}px sans-serif`;
                fCtx.fillStyle = '#111827';
                fCtx.textAlign = 'right';
                fCtx.textBaseline = 'bottom';
                fCtx.fillText('x', w - 8 * scale, cy - 6 * scale);
                fCtx.textAlign = 'left';
                fCtx.textBaseline = 'top';
                fCtx.fillText('y', cx + 8 * scale, 6 * scale);

                // Camada capturada (desenhos + ferramentas) por cima
                fCtx.drawImage(capturedCanvas, 0, 0);
                return finalCanvas.toDataURL('image/png');
            }

            return capturedCanvas.toDataURL('image/png');
        } catch (err) {
            console.warn('Fallback na captura do quadro:', err);
        }
    }

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width; 
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    
    // Desenha o fundo branco
    tempCtx.fillStyle = '#FFFFFF';
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    
    // Desenha o que já está carimbado no quadro (desenhos a lápis, retas, formas)
    tempCtx.drawImage(canvas, 0, 0);
    
    // NOVO: Encontra TODOS os cálculos flutuantes na tela e "fotografa-os" para a imagem final
    const canvasRect = canvas.getBoundingClientRect();
    const allCalcs = document.querySelectorAll('.math-calc-overlay');
    
    allCalcs.forEach(el => {
        tempCtx.globalAlpha = 1.0;
        tempCtx.globalCompositeOperation = 'source-over';
        tempCtx.setLineDash([]);
        tempCtx.textBaseline = 'top';
        tempCtx.textAlign = 'right';

        // Verifica a escala (caso o professor tenha redimensionado o objeto com a Mãozinha)
        const transform = window.getComputedStyle(el).transform;
        let scale = 1;
        if (transform !== 'none') {
            const matrix = new DOMMatrixReadOnly(transform);
            scale = matrix.a;
        }

        // Desenha os números e textos
        const allTextElements = el.querySelectorAll('.math-digit, .math-sign, .math-small-note');
        allTextElements.forEach(textEl => {
            if(textEl.innerText.trim() === '') return;
            const r = textEl.getBoundingClientRect();
            const x = r.right - canvasRect.left;
            const y = r.top - canvasRect.top;
            
            const computedStyle = window.getComputedStyle(textEl);
            const originalFontSize = parseFloat(computedStyle.fontSize);
            // Ajusta o tamanho da fonte consoante a escala do objeto
            tempCtx.font = `${computedStyle.fontWeight} ${originalFontSize * scale}px ${computedStyle.fontFamily}`;
            tempCtx.fillStyle = computedStyle.color;
            
            tempCtx.fillText(textEl.innerText, x, y);
            
            // Desenha os traços vermelhos de "cortar" números
            if (textEl.classList.contains('math-crossed')) {
                tempCtx.beginPath();
                tempCtx.moveTo(r.left - canvasRect.left, r.top - canvasRect.top + (r.height/2) + 2);
                tempCtx.lineTo(r.right - canvasRect.left, r.top - canvasRect.top + (r.height/2) - 2);
                tempCtx.strokeStyle = '#EF4444';
                tempCtx.lineWidth = 2 * scale;
                tempCtx.stroke();
            }
        });

        // Desenha as linhas horizontais azuis
        el.querySelectorAll('.math-grid-line, .math-div-subline').forEach(lineEl => {
            const lr = lineEl.getBoundingClientRect();
            tempCtx.beginPath();
            tempCtx.moveTo(lr.left - canvasRect.left, lr.top - canvasRect.top + 2);
            tempCtx.lineTo(lr.right - canvasRect.left, lr.top - canvasRect.top + 2);
            tempCtx.strokeStyle = '#60A5FA';
            tempCtx.lineWidth = 3 * scale;
            tempCtx.stroke();
        });

        // Desenha as linhas verticais da decomposição (MMC, MDC, Divisores)
        el.querySelectorAll('.math-vline').forEach(lineEl => {
            const lr = lineEl.getBoundingClientRect();
            tempCtx.beginPath();
            tempCtx.moveTo(lr.left - canvasRect.left + (lr.width / 2), lr.top - canvasRect.top);
            tempCtx.lineTo(lr.left - canvasRect.left + (lr.width / 2), lr.bottom - canvasRect.top);
            tempCtx.strokeStyle = window.getComputedStyle(lineEl).backgroundColor;
            tempCtx.lineWidth = lr.width;
            tempCtx.stroke();
        });

        // Desenha a Chave da divisão
        const chaveEl = el.querySelector('.math-chave');
        if (chaveEl) {
            const cr = chaveEl.getBoundingClientRect();
            tempCtx.beginPath();
            tempCtx.moveTo(cr.left - canvasRect.left, cr.top - canvasRect.top);
            tempCtx.lineTo(cr.left - canvasRect.left, cr.bottom - canvasRect.top);
            tempCtx.moveTo(cr.left - canvasRect.left, cr.bottom - canvasRect.top);
            tempCtx.lineTo(cr.right - canvasRect.left, cr.bottom - canvasRect.top);
            tempCtx.strokeStyle = '#60A5FA';
            tempCtx.lineWidth = 3 * scale;
            tempCtx.stroke();
        }
    });

    return tempCanvas.toDataURL('image/png');
}

// =========================================
// INSERIR IMAGEM E DESCARREGAR QUADRO
// =========================================
btnDownload.addEventListener('click', async () => {
    if (textInput) finalizeText(); 
    const link = document.createElement('a'); 
    link.download = 'quadro_resolucao.png';
    link.href = await getCanvasImageWithBackground(); 
    link.click();
});

btnImage.addEventListener('click', () => { imageUpload.click(); });
imageUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            let drawWidth = img.width; let drawHeight = img.height;
            const maxW = canvas.width * 0.8; const maxH = canvas.height * 0.8;
            if (drawWidth > maxW || drawHeight > maxH) {
                const ratio = Math.min(maxW / drawWidth, maxH / drawHeight);
                drawWidth *= ratio; drawHeight *= ratio;
            }
            const x = (canvas.width - drawWidth) / 2; const y = (canvas.height - drawHeight) / 2;
            ctx.globalAlpha = 1.0; ctx.globalCompositeOperation = 'source-over'; ctx.setLineDash([]);
            ctx.drawImage(img, x, y, drawWidth, drawHeight);
            updateContextStyle();
        }
        img.src = event.target.result;
    }
    reader.readAsDataURL(file);
    e.target.value = '';
});

function updateContextStyle() {
    ctx.strokeStyle = colorPicker.value; 
    ctx.fillStyle = colorPicker.value;
    ctx.lineCap = 'round'; 
    ctx.lineJoin = 'round';
    
    const baseWidth = parseInt(lineWidthPicker.value);

    if (lineStylePicker) {
        if (lineStylePicker.value === 'dashed') ctx.setLineDash([baseWidth * 3, baseWidth * 3]);
        else if (lineStylePicker.value === 'dotted') ctx.setLineDash([baseWidth, baseWidth * 2]);
        else ctx.setLineDash([]); 
    }
    
    if (currentTool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out'; 
        ctx.globalAlpha = 1.0; 
        ctx.setLineDash([]);
        
        // Multiplicador da Borracha
        const eraserSize = baseWidth * 4;
        ctx.lineWidth = eraserSize;
        
        // Lógica do Cursor Customizado
        canvas.classList.add('cursor-none');
        canvas.style.cursor = 'none'; // Garante que o cursor desaparece
        if (eraserCursor) {
            eraserCursor.style.width = `${eraserSize}px`;
            eraserCursor.style.height = `${eraserSize}px`;
        }
    } else {
        ctx.lineWidth = baseWidth;
        canvas.classList.remove('cursor-none');
        canvas.style.cursor = 'crosshair'; // Restaura o cursor normal
        if (eraserCursor) eraserCursor.style.display = 'none';
        
        if (currentTool === 'highlighter') {
            ctx.globalCompositeOperation = 'source-over'; 
            ctx.globalAlpha = 0.4; 
            ctx.setLineDash([]);
        } else {
            ctx.globalCompositeOperation = 'source-over'; 
            ctx.globalAlpha = 1.0; 
        }
    }
    document.documentElement.style.setProperty('--pencil-color', colorPicker.value);
}

colorPicker.addEventListener('input', updateContextStyle); colorPicker.addEventListener('change', updateContextStyle); 
lineWidthPicker.addEventListener('input', updateContextStyle); lineStylePicker.addEventListener('change', updateContextStyle);
btnClear.addEventListener('click', () => { if(confirm('Limpar o ecrã?')) { ctx.clearRect(0, 0, canvas.width, canvas.height); } });

function applyMagneticSnap(pos) {
    let bestSnap = null; let minDistance = 30;
    function closestPoint(p, a, b) {
        const ab = { x: b.x - a.x, y: b.y - a.y }; const ap = { x: p.x - a.x, y: p.y - a.y };
        let t = (ab.x * ab.x + ab.y * ab.y) === 0 ? 0 : (ap.x * ab.x + ap.y * ab.y) / (ab.x * ab.x + ab.y * ab.y);
        t = Math.max(0, Math.min(1, t)); return { x: a.x + t * ab.x, y: a.y + t * ab.y };
    }
    function dist(p1, p2) { return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2)); }

    for (let tool of activeTools) {
        if (!['tool-ruler', 'tool-protractor', 'tool-setsquare'].includes(tool.type)) continue;
        const A = tool.angle * Math.PI / 180, cx = tool.x + tool.width / 2, cy = tool.y + tool.height / 2;
        const dx = pos.x - cx, dy = pos.y - cy;
        const lx_c = dx * Math.cos(-A) - dy * Math.sin(-A), ly_c = dx * Math.sin(-A) + dy * Math.cos(-A);
        const p = { x: lx_c + tool.width / 2, y: ly_c + tool.height / 2 };
        let shapes = []; 

        if (tool.type === 'tool-ruler') {
            shapes.push(closestPoint(p, {x:0, y:0}, {x:tool.width, y:0})); shapes.push(closestPoint(p, {x:0, y:tool.height}, {x:tool.width, y:tool.height}));
            shapes.push(closestPoint(p, {x:0, y:0}, {x:0, y:tool.height})); shapes.push(closestPoint(p, {x:tool.width, y:0}, {x:tool.width, y:tool.height}));
        } else if (tool.type === 'tool-setsquare') {
            shapes.push(closestPoint(p, {x:0, y:0}, {x:0, y:tool.height})); shapes.push(closestPoint(p, {x:0, y:tool.height}, {x:tool.width, y:tool.height})); 
            shapes.push(closestPoint(p, {x:0, y:0}, {x:tool.width, y:tool.height})); 
        } else if (tool.type === 'tool-protractor') {
            shapes.push(closestPoint(p, {x:0, y:tool.height}, {x:tool.width, y:tool.height}));
            let ady = p.y - tool.height; if (ady > 0) ady = 0; 
            let angle = Math.atan2(ady, p.x - (tool.width / 2));
            shapes.push({ x: (tool.width / 2) + (tool.width / 2) * Math.cos(angle), y: tool.height + (tool.width / 2) * Math.sin(angle) });
        }

        let bestLocalSnap = null, localMinDist = Infinity;
        for (let sp of shapes) { let d = dist(p, sp); if (d < localMinDist) { localMinDist = d; bestLocalSnap = sp; } }
        if (bestLocalSnap && localMinDist < minDistance) {
            minDistance = localMinDist;
            const sdx = (bestLocalSnap.x - tool.width / 2) * Math.cos(A) - (bestLocalSnap.y - tool.height / 2) * Math.sin(A);
            const sdy = (bestLocalSnap.x - tool.width / 2) * Math.sin(A) + (bestLocalSnap.y - tool.height / 2) * Math.cos(A);
            bestSnap = { x: sdx + cx, y: sdy + cy };
        }
    }
    return bestSnap ? bestSnap : pos;
}

function spawnTextInput(x, y) {
    if (textInput) finalizeText(); 
    textPos = { x, y }; textInput = document.createElement('div'); textInput.contentEditable = true; textInput.className = 'text-input-overlay';
    textInput.style.left = `${x}px`; textInput.style.top = `${y}px`; textInput.style.color = colorPicker.value;
    textInput.style.fontSize = `${14 + parseInt(lineWidthPicker.value) * 2}px`;
    overlaysContainer.appendChild(textInput); setTimeout(() => textInput.focus(), 10);
}

function finalizeText() {
    if (!textInput) return; 
    const text = textInput.innerText.trim();
    
    if (text.length > 0) {
        const fontSize = parseInt(textInput.style.fontSize);
        ctx.globalAlpha = 1.0; 
        ctx.globalCompositeOperation = 'source-over'; 
        ctx.setLineDash([]);
        
        ctx.font = `${fontSize}px 'Poppins', sans-serif`; 
        ctx.fillStyle = textInput.style.color; 
        
        // Define o alinhamento pelo topo para facilitar o cálculo do offset
        ctx.textBaseline = 'top'; 
        
        const lines = text.split('\n');
        
        // A altura da linha exata baseada no CSS (line-height: 1.2)
        const lineHeight = fontSize * 1.2; 
        
        // Compensação matemática milimétrica:
        // 2px (borda superior CSS) + 15% do tamanho da fonte (compensa a diferença de renderização da caixa da fonte Poppins no DOM vs Canvas)
        const offsetY = 2 + (fontSize * 0.15);
        // Compensação X: 2px (borda) + 4px (padding-left)
        const offsetX = 6;

        lines.forEach((line, index) => { 
            ctx.fillText(line, textPos.x + offsetX, textPos.y + offsetY + (index * lineHeight)); 
        });
        
        updateContextStyle(); 
    }
    
    textInput.remove(); 
    textInput = null;
}

function updateMeasurementTooltip(pos, text) {
    if (!text) { measureTooltip.style.display = 'none'; return; }
    measureTooltip.style.display = 'block';
    measureTooltip.style.left = `${pos.x + 20}px`; measureTooltip.style.top = `${pos.y + 20}px`;
    measureTooltip.innerHTML = text;
}

function startDrawing(e) {
    updateContextStyle(); 
    let pos = getPos(e);
    
    // INSERIR ESTA LINHA AQUI:
    if (typeof activeCalcState !== 'undefined' && activeCalcState) finalizeCalc();

    if (currentTool === 'text') {
        if (textInput && e.target === textInput) return;
        if (textInput) finalizeText();
        spawnTextInput(pos.x, pos.y); return;
    }
    if (textInput) finalizeText();
    isDrawing = true; if (activeTools.length > 0 && currentTool !== 'eraser') pos = applyMagneticSnap(pos);
    startX = pos.x; startY = pos.y; lastX = pos.x; lastY = pos.y;
    if (currentTool !== 'pencil' && currentTool !== 'eraser' && currentTool !== 'highlighter') {
        snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    } else { 
        ctx.beginPath(); ctx.moveTo(lastX, lastY); 
    }
}

function draw(e) {
    if (currentTool === 'eraser' && !e.touches) {
        eraserCursor.style.display = 'block';
        const pos = getPos(e);
        eraserCursor.style.left = `${pos.x}px`;
        eraserCursor.style.top = `${pos.y}px`;
    }

    if (!isDrawing || currentTool === 'text') return;
    e.preventDefault(); let pos = getPos(e);
    if (activeTools.length > 0 && currentTool !== 'eraser') pos = applyMagneticSnap(pos);

    const PX_TO_CM = 40; let tooltipText = '';

    if (currentTool === 'pencil' || currentTool === 'eraser' || currentTool === 'highlighter') {
        ctx.beginPath(); ctx.moveTo(lastX, lastY); ctx.lineTo(pos.x, pos.y); ctx.stroke(); 
        lastX = pos.x; lastY = pos.y;
        updateMeasurementTooltip(null, null); 
    } else {
        ctx.putImageData(snapshot, 0, 0); ctx.beginPath();
        if (currentTool === 'line') { 
            ctx.moveTo(startX, startY); ctx.lineTo(pos.x, pos.y); 
            const dist = Math.sqrt(Math.pow(pos.x - startX, 2) + Math.pow(pos.y - startY, 2)) / PX_TO_CM;
            let angle = Math.atan2(startY - pos.y, pos.x - startX) * (180 / Math.PI);
            if (angle < 0) angle += 360;
            tooltipText = `<i class="fas fa-ruler"></i> ${dist.toFixed(1)} cm &nbsp; | &nbsp; <i class="fas fa-angle-right"></i> ${Math.round(angle)}°`;
        } 
        else if (currentTool === 'rect') { 
            ctx.rect(startX, startY, pos.x - startX, pos.y - startY); 
            const w = Math.abs(pos.x - startX) / PX_TO_CM; const h = Math.abs(pos.y - startY) / PX_TO_CM;
            tooltipText = `L: ${w.toFixed(1)} cm &nbsp; x &nbsp; A: ${h.toFixed(1)} cm`;
        } 
        else if (currentTool === 'circle') { 
            const radiusPx = Math.sqrt(Math.pow(pos.x - startX, 2) + Math.pow(pos.y - startY, 2));
            ctx.arc(startX, startY, radiusPx, 0, 2 * Math.PI); 
            tooltipText = `r = ${(radiusPx / PX_TO_CM).toFixed(1)} cm`;
        } 
        else if (currentTool === 'triangle') { 
            ctx.moveTo(startX + (pos.x - startX) / 2, startY); 
            ctx.lineTo(pos.x, pos.y); 
            ctx.lineTo(startX, pos.y); 
            ctx.closePath(); 
            
            // Desenha a linha de altura (tracejada para melhor visualização em tempo real)
            const midX = startX + (pos.x - startX) / 2;
            ctx.moveTo(midX, startY);
            ctx.lineTo(midX, pos.y);
            
            const w = Math.abs(pos.x - startX) / PX_TO_CM; 
            const h = Math.abs(pos.y - startY) / PX_TO_CM;
            tooltipText = `b = ${w.toFixed(1)} cm &nbsp; | &nbsp; h = ${h.toFixed(1)} cm`;
        }
        ctx.stroke();
        updateMeasurementTooltip(pos, tooltipText);
        
        lastX = pos.x; lastY = pos.y;
    }
}

function stopDrawing() {
    if (isDrawing && currentTool !== 'text') {
        if (currentTool === 'pencil' || currentTool === 'eraser' || currentTool === 'highlighter') {
            ctx.closePath();
        } 
        else if (currentTool === 'line') {
            const PX_TO_CM = 40;
            const dist = Math.sqrt(Math.pow(lastX - startX, 2) + Math.pow(lastY - startY, 2)) / PX_TO_CM;
            
            if (dist >= 0.5) { 
                ctx.save();
                const midX = startX + (lastX - startX) / 2;
                const midY = startY + (lastY - startY) / 2;
                let angle = Math.atan2(lastY - startY, lastX - startX);
                
                if (angle > Math.PI / 2 || angle < -Math.PI / 2) {
                    angle += Math.PI;
                }

                ctx.translate(midX, midY);
                ctx.rotate(angle);
                
                const fontSize = Math.max(14, 10 + parseInt(lineWidthPicker.value) * 2);
                ctx.font = `600 ${fontSize}px 'Poppins', sans-serif`;
                ctx.fillStyle = colorPicker.value;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                
                ctx.fillText(`${dist.toFixed(1)} cm`, 0, -8);
                ctx.restore();
            }
        }
        else if (currentTool === 'rect') {
            const PX_TO_CM = 40;
            const wPx = Math.abs(lastX - startX);
            const hPx = Math.abs(lastY - startY);
            const wCm = wPx / PX_TO_CM;
            const hCm = hPx / PX_TO_CM;
            
            if (wCm >= 0.5 && hCm >= 0.5) { 
                ctx.save();
                const fontSize = Math.max(14, 10 + parseInt(lineWidthPicker.value) * 2);
                ctx.font = `600 ${fontSize}px 'Poppins', sans-serif`;
                ctx.fillStyle = colorPicker.value;
                
                const minX = Math.min(startX, lastX);
                const maxX = Math.max(startX, lastX);
                const minY = Math.min(startY, lastY);
                
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.fillText(`${wCm.toFixed(1)} cm`, minX + wPx / 2, minY - 8);
                
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillText(`${hCm.toFixed(1)} cm`, maxX + 8, minY + hPx / 2);
                
                ctx.restore();
            }
        }
        else if (currentTool === 'circle') {
            const PX_TO_CM = 40;
            const radiusPx = Math.sqrt(Math.pow(lastX - startX, 2) + Math.pow(lastY - startY, 2));
            const rawRCm = radiusPx / PX_TO_CM;
            
            if (rawRCm >= 0.5) { 
                ctx.save();
                const fontSize = Math.max(14, 10 + parseInt(lineWidthPicker.value) * 2);
                ctx.font = `600 ${fontSize}px 'Poppins', sans-serif`;
                ctx.fillStyle = colorPicker.value;
                ctx.strokeStyle = colorPicker.value;
                ctx.lineWidth = 2; 
                
                const rCm = parseFloat(rawRCm.toFixed(1));
                
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillText(`r = ${rCm.toFixed(1)} cm`, startX + radiusPx + 8, startY);
                
                const diameterCm = rCm * 2;
                const bottomY = startY + radiusPx + 25;
                
                ctx.beginPath();
                ctx.moveTo(startX - radiusPx, bottomY);
                ctx.lineTo(startX + radiusPx, bottomY);
                ctx.stroke();
                
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.fillText(`${diameterCm.toFixed(1)} cm`, startX, bottomY - 5);
                
                ctx.restore();
            }
        }
        else if (currentTool === 'triangle') {
            const PX_TO_CM = 40;
            const wPx = Math.abs(lastX - startX);
            const hPx = Math.abs(lastY - startY);
            const wCm = wPx / PX_TO_CM;
            const hCm = hPx / PX_TO_CM;
            
            if (wCm >= 0.5 && hCm >= 0.5) {
                ctx.save();
                const fontSize = Math.max(14, 10 + parseInt(lineWidthPicker.value) * 2);
                ctx.font = `600 ${fontSize}px 'Poppins', sans-serif`;
                ctx.fillStyle = colorPicker.value;
                ctx.strokeStyle = colorPicker.value;
                ctx.lineWidth = 2;
                
                const minX = Math.min(startX, lastX);
                const midX = minX + wPx / 2;
                const topY = Math.min(startY, lastY);
                const bottomY = Math.max(startY, lastY);
                
                // 1. Linha de Altura (tracejada leve)
                ctx.beginPath();
                ctx.setLineDash([5, 5]);
                ctx.moveTo(midX, topY);
                ctx.lineTo(midX, bottomY);
                ctx.stroke();
                ctx.setLineDash([]);
                
                // 2. Texto da Altura (Rotacionado)
                ctx.save();
                ctx.translate(midX + 8, topY + hPx / 2);
                ctx.rotate(Math.PI / 2);
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.fillText(`${hCm.toFixed(1)} cm`, 0, 0);
                ctx.restore();
                
                // 3. Linha de Base (abaixo do triângulo)
                const baseLineY = bottomY + 25;
                ctx.beginPath();
                ctx.moveTo(minX, baseLineY);
                ctx.lineTo(minX + wPx, baseLineY);
                ctx.stroke();
                
                // 4. Texto da Base (Centrado acima da linha de base)
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.fillText(`${wCm.toFixed(1)} cm`, midX, baseLineY - 5);
                
                ctx.restore();
            }
        }
        
        isDrawing = false; 
        updateMeasurementTooltip(null, null); 
    }
}
function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: (e.touches ? e.touches[0].clientX : e.clientX) - rect.left, y: (e.touches ? e.touches[0].clientY : e.clientY) - rect.top };
}

canvas.addEventListener('mousedown', startDrawing); 
canvas.addEventListener('mousemove', draw); 
window.addEventListener('mouseup', stopDrawing);

// Transição suave para esconder o cursor customizado da borracha
canvas.addEventListener('mouseleave', () => {
    if (eraserCursor) eraserCursor.style.display = 'none';
});
canvas.addEventListener('mouseenter', (e) => {
    if (currentTool === 'eraser') {
        eraserCursor.style.display = 'block';
    }
});

canvas.addEventListener('touchstart', startDrawing, {passive: false}); canvas.addEventListener('touchmove', draw, {passive: false}); window.addEventListener('touchend', stopDrawing);

// =========================================
// SISTEMA DE PASTAS E SLIDES
// =========================================
const btnNewLesson = document.getElementById('btn-new-lesson');
const sidebarRecording = document.getElementById('sidebar-recording');
const btnCaptureScene = document.getElementById('btn-capture-scene');
const btnSaveLesson = document.getElementById('btn-save-lesson');
const btnCancelLesson = document.getElementById('btn-cancel-lesson');
const sceneCounter = document.getElementById('scene-counter');
const stepByStepContainer = document.getElementById('step-by-step-container');

const modalSave = document.getElementById('modal-save-lesson');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnConfirmSave = document.getElementById('btn-confirm-save');
const inputLessonName = document.getElementById('input-lesson-name');
const inputFolderName = document.getElementById('input-folder-name');
const lessonsList = document.getElementById('lessons-list');

// Apresentação UI
const presentationMode = document.getElementById('presentation-mode');
const presentationImage = document.getElementById('presentation-image');
const btnClosePresentation = document.getElementById('btn-close-presentation');
const btnPrevScene = document.getElementById('btn-prev-scene');
const btnNextScene = document.getElementById('btn-next-scene');
const presentationCounter = document.getElementById('presentation-counter');

let isRecording = false;
let currentLessonScenes = [];
let savedLessons = []; // Array principal das aulas salvas
let activePresentation = null;
let currentSlideIndex = 0;
let currentFolderView = null; // null = visualiza Pastas | "nomeDaPasta" = visualiza Aulas

stepByStepContainer.addEventListener('wheel', (evt) => {
    if (evt.deltaY !== 0) {
        evt.preventDefault();
        stepByStepContainer.scrollLeft += evt.deltaY;
    }
});

btnNewLesson.addEventListener('click', () => {
    isRecording = true;
    currentLessonScenes = [];
    sceneCounter.textContent = '0 cenas capturadas';
    btnNewLesson.style.display = 'none'; 
    sidebarRecording.style.display = 'block';
});

btnCaptureScene.addEventListener('click', async () => {
    if (textInput) finalizeText();
    const sceneDataUrl = await getCanvasImageWithBackground();
    currentLessonScenes.push(sceneDataUrl);
    sceneCounter.textContent = `${currentLessonScenes.length} cena(s) capturada(s)`;
    
    const originalText = btnCaptureScene.innerHTML;
    btnCaptureScene.innerHTML = '<i class="fas fa-check"></i> Capturado!';
    setTimeout(() => { btnCaptureScene.innerHTML = originalText; }, 1000);
});

btnCancelLesson.addEventListener('click', () => {
    if(confirm('Tem certeza que deseja descartar as cenas capturadas?')) {
        resetRecordingUI();
    }
});

function resetRecordingUI() {
    isRecording = false;
    currentLessonScenes = [];
    sidebarRecording.style.display = 'none';
    btnNewLesson.style.display = 'flex'; 
    inputLessonName.value = '';
    inputFolderName.value = '';
    modalSave.style.display = 'none';
}

btnSaveLesson.addEventListener('click', () => {
    if (currentLessonScenes.length === 0) {
        alert('Capture pelo menos 1 cena antes de salvar a aula!');
        return;
    }
    modalSave.style.display = 'flex';
});

btnCloseModal.addEventListener('click', () => {
    modalSave.style.display = 'none';
});

btnConfirmSave.addEventListener('click', () => {
    const name = inputLessonName.value.trim() || 'Aula sem Nome';
    let folderInput = inputFolderName.value.trim();
    if (!folderInput) folderInput = 'Geral';
    
    // Captura o ano que está atualmente selecionado
    const selectedYear = document.getElementById('year-selector') ? document.getElementById('year-selector').value : '6ano';
    
    // Filtra para garantir que procura pastas apenas no ano atual
    const existingLesson = savedLessons.find(l => l.folder.toLowerCase() === folderInput.toLowerCase() && l.year === selectedYear);
    const finalFolder = existingLesson ? existingLesson.folder : folderInput;
    
    const newLesson = {
        id: Date.now(),
        name: name,
        folder: finalFolder,
        year: selectedYear, // Associa a aula ao ano em que foi guardada
        scenes: [...currentLessonScenes]
    };
    
    savedLessons.push(newLesson);
    currentFolderView = finalFolder;
    
    renderLessonsSidebar();
    resetRecordingUI();
});

function renderLessonsSidebar() {
    lessonsList.innerHTML = '';
    
    // Verifica o ano atual e filtra a lista para mostrar apenas as aulas desse ano
    const selectedYear = document.getElementById('year-selector') ? document.getElementById('year-selector').value : '6ano';
    const yearLessons = savedLessons.filter(l => l.year === selectedYear);
    
    if (currentFolderView === null) {
        const foldersMap = {};
        
        // Mapear pastas apenas das aulas do ano selecionado
        yearLessons.forEach(lesson => {
            if (!foldersMap[lesson.folder]) { foldersMap[lesson.folder] = []; }
            foldersMap[lesson.folder].push(lesson);
        });

        Object.keys(foldersMap).forEach(folderName => {
            const lessonsInFolder = foldersMap[folderName];
            const folderCard = document.createElement('div');
            folderCard.className = 'lesson-card folder-card';
            folderCard.title = `Abrir pasta: ${folderName}`;
            
            folderCard.innerHTML = `
                <div class="lesson-icon"><i class="fas fa-folder"></i></div>
                <div class="lesson-name" title="${folderName}">${folderName}</div>
                <div class="lesson-meta">${lessonsInFolder.length} aula(s)</div>
            `;
            
            folderCard.addEventListener('click', () => {
                currentFolderView = folderName;
                renderLessonsSidebar();
            });
            
            lessonsList.appendChild(folderCard);
        });

    } 
    else {
        const backCard = document.createElement('div');
        backCard.className = 'lesson-card back-card';
        backCard.title = "Voltar para Pastas";
        backCard.innerHTML = `
            <div class="lesson-icon"><i class="fas fa-arrow-left"></i></div>
            <div class="lesson-name">Voltar</div>
        `;
        backCard.addEventListener('click', () => {
            currentFolderView = null; 
            renderLessonsSidebar();
        });
        lessonsList.appendChild(backCard);

        // Mapear aulas da pasta atual do ano selecionado
        const folderLessons = yearLessons.filter(l => l.folder === currentFolderView).reverse();

        folderLessons.forEach(lesson => {
            const card = document.createElement('div');
            card.className = 'lesson-card';
            card.title = "Duplo clique para apresentar";

            card.innerHTML = `
                <div class="lesson-icon"><i class="fas fa-play-circle"></i></div>
                <div class="lesson-name" title="${lesson.name}">${lesson.name}</div>
                <div class="lesson-meta">${lesson.scenes.length} slides</div>
            `;
            
            card.addEventListener('dblclick', () => {
                startPresentation(lesson);
            });
            
            lessonsList.appendChild(card);
        });
    }
}

function startPresentation(lesson) {
    if (!lesson.scenes || lesson.scenes.length === 0) return;
    activePresentation = lesson;
    currentSlideIndex = 0;
    presentationMode.style.display = 'flex';
    updatePresentationView();
}

function updatePresentationView() {
    if (!activePresentation) return;
    const total = activePresentation.scenes.length;
    presentationImage.src = activePresentation.scenes[currentSlideIndex];
    presentationCounter.textContent = `Cena ${currentSlideIndex + 1} / ${total}`;
    
    btnPrevScene.style.display = currentSlideIndex > 0 ? 'block' : 'none';
    btnNextScene.style.display = currentSlideIndex < total - 1 ? 'block' : 'none';
}

btnNextScene.addEventListener('click', () => {
    if (activePresentation && currentSlideIndex < activePresentation.scenes.length - 1) {
        currentSlideIndex++; updatePresentationView();
    }
});

btnPrevScene.addEventListener('click', () => {
    if (activePresentation && currentSlideIndex > 0) {
        currentSlideIndex--; updatePresentationView();
    }
});

btnClosePresentation.addEventListener('click', () => {
    presentationMode.style.display = 'none'; activePresentation = null;
});

window.addEventListener('keydown', (e) => {
    if (presentationMode.style.display === 'flex') {
        if (e.key === 'Escape') {
            presentationMode.style.display = 'none'; activePresentation = null;
        } else if (e.key === 'ArrowRight') btnNextScene.click();
        else if (e.key === 'ArrowLeft') btnPrevScene.click();
    }
});

// =========================================
// SISTEMA GERAL MATEMÁTICO E INSTRUMENTOS
// =========================================
class MathTool {
    constructor(type, htmlContent) {
        this.type = type;
        this.width = (type === 'tool-ruler') ? 1230 : (type === 'tool-setsquare') ? 600 : 400;
        this.height = (type === 'tool-ruler') ? 100 : (type === 'tool-protractor') ? 200 : 600;
        this.el = document.createElement('div');
        this.el.className = `math-tool ${type}`;
        this.el.innerHTML = `${htmlContent}<div class="close-handle" title="Fechar"><i class="fas fa-times"></i></div>`;
        this.x = Math.max(20, (workspace.clientWidth / 2) - (this.width / 2));
        this.y = workspace.clientHeight / 2 - 100;
        this.angle = 0;
        this.updateTransform();
        overlaysContainer.appendChild(this.el);
        this.bindEvents();
        activeTools.push(this);
    }

    remove() {
        if (this._cleanup) this._cleanup();
        this.el.remove();
        const index = activeTools.indexOf(this);
        if (index > -1) activeTools.splice(index, 1);
    }

    updateTransform() {
        this.el.style.left = `${this.x}px`;
        this.el.style.top = `${this.y}px`;
        this.el.style.transform = `rotate(${this.angle}deg)`;
    }

    getWorkspacePos(e) {
        const pos = this.getEventPos(e);
        const rect = overlaysContainer.getBoundingClientRect();
        const scale = (overlaysContainer.offsetWidth > 0) ? (rect.width / overlaysContainer.offsetWidth) : 1;
        return {
            x: (pos.clientX - rect.left) / scale,
            y: (pos.clientY - rect.top) / scale
        };
    }

    worldToLocal(wx, wy) {
        const cx = this.x + this.width / 2;
        const cy = this.y + this.height / 2;
        const dx = wx - cx;
        const dy = wy - cy;
        const rad = -this.angle * Math.PI / 180;
        return {
            x: dx * Math.cos(rad) - dy * Math.sin(rad) + this.width / 2,
            y: dx * Math.sin(rad) + dy * Math.cos(rad) + this.height / 2
        };
    }

    localToWorld(lx, ly) {
        const cx = this.x + this.width / 2;
        const cy = this.y + this.height / 2;
        const dx = lx - this.width / 2;
        const dy = ly - this.height / 2;
        const rad = this.angle * Math.PI / 180;
        return {
            x: cx + (dx * Math.cos(rad) - dy * Math.sin(rad)),
            y: cy + (dx * Math.sin(rad) + dy * Math.cos(rad))
        };
    }

    getInteractionZone(lx, ly) {
        if (this.type === 'tool-ruler') {
            const tipZone = 160;
            if (lx <= tipZone) return { mode: 'rotate', pivot: { x: this.width - 20, y: this.height / 2 } };
            if (lx >= this.width - tipZone) return { mode: 'rotate', pivot: { x: 20, y: this.height / 2 } };
            return { mode: 'move' };
        }
        if (this.type === 'tool-protractor') {
            const cx = this.width / 2;
            const cy = this.height;
            const distFromBaseCenter = Math.hypot(lx - cx, ly - cy);
            if (distFromBaseCenter > 135) {
                return { mode: 'rotate', pivot: { x: cx, y: cy } };
            }
            return { mode: 'move' };
        }
        if (this.type === 'tool-setsquare') {
            if (Math.hypot(lx - 0, ly - 0) < 200) {
                return { mode: 'rotate', pivot: { x: 0, y: this.height } };
            }
            if (Math.hypot(lx - this.width, ly - this.height) < 200) {
                return { mode: 'rotate', pivot: { x: 0, y: this.height } };
            }
            if (Math.hypot(lx - 0, ly - this.height) < 135) {
                return { mode: 'rotate', pivot: { x: this.width, y: this.height } };
            }
            return { mode: 'move' };
        }
        return { mode: 'move' };
    }

    bindEvents() {
        const closeBtn = this.el.querySelector('.close-handle');
        closeBtn.addEventListener('mousedown', (e) => { e.stopPropagation(); this.remove(); });
        closeBtn.addEventListener('touchstart', (e) => { e.stopPropagation(); this.remove(); });

        let mode = null; // 'move' | 'rotate'
        let startX = 0, startY = 0, startMouseX = 0, startMouseY = 0;
        let pivotLocal = null, pivotWorld = null, startAngle = 0, startPointerAngle = 0;

        const onStart = (e) => {
            if (e.target.closest('.close-handle')) return;
            e.stopPropagation();
            const wPos = this.getWorkspacePos(e);
            const lPos = this.worldToLocal(wPos.x, wPos.y);
            const zone = this.getInteractionZone(lPos.x, lPos.y);
            mode = zone.mode;

            if (mode === 'move') {
                startMouseX = wPos.x;
                startMouseY = wPos.y;
                startX = this.x;
                startY = this.y;
            } else if (mode === 'rotate') {
                pivotLocal = zone.pivot;
                pivotWorld = this.localToWorld(pivotLocal.x, pivotLocal.y);
                startAngle = this.angle;
                startPointerAngle = Math.atan2(wPos.y - pivotWorld.y, wPos.x - pivotWorld.x);
                this.el.style.cursor = 'grabbing';
            }
        };

        const onMove = (e) => {
            if (!mode) return;
            e.preventDefault();
            const wPos = this.getWorkspacePos(e);

            if (mode === 'move') {
                this.x = startX + (wPos.x - startMouseX);
                this.y = startY + (wPos.y - startMouseY);
                this.updateTransform();
            } else if (mode === 'rotate') {
                const currentPointerAngle = Math.atan2(wPos.y - pivotWorld.y, wPos.x - pivotWorld.x);
                const deltaDeg = (currentPointerAngle - startPointerAngle) * (180 / Math.PI);
                this.angle = startAngle + deltaDeg;

                const rad = this.angle * Math.PI / 180;
                const dx = pivotLocal.x - this.width / 2;
                const dy = pivotLocal.y - this.height / 2;
                const newCenterX = pivotWorld.x - (dx * Math.cos(rad) - dy * Math.sin(rad));
                const newCenterY = pivotWorld.y - (dx * Math.sin(rad) + dy * Math.cos(rad));

                this.x = newCenterX - this.width / 2;
                this.y = newCenterY - this.height / 2;
                this.updateTransform();
            }
        };

        const onEnd = () => {
            if (!mode) return;
            mode = null;
            this.el.style.cursor = '';
        };

        const onHover = (e) => {
            if (mode) return;
            const wPos = this.getWorkspacePos(e);
            const lPos = this.worldToLocal(wPos.x, wPos.y);
            const zone = this.getInteractionZone(lPos.x, lPos.y);
            this.el.style.cursor = (zone.mode === 'rotate') ? 'grab' : 'move';
        };

        this.el.addEventListener('mousedown', onStart);
        this.el.addEventListener('mousemove', onHover);
        this.el.addEventListener('touchstart', onStart, { passive: false });
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onEnd);
        window.addEventListener('touchmove', onMove, { passive: false });
        window.addEventListener('touchend', onEnd);

        this._cleanup = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onEnd);
            window.removeEventListener('touchmove', onMove);
            window.removeEventListener('touchend', onEnd);
        };
    }

    getEventPos(e) {
        return {
            clientX: e.touches ? e.touches[0].clientX : e.clientX,
            clientY: e.touches ? e.touches[0].clientY : e.clientY
        };
    }
}

class CompassTool {
    constructor() {
        this.type = 'tool-compass'; this.el = document.createElement('div'); this.el.className = 'math-tool tool-compass';
        this.el.innerHTML = `<div class="compass-arm"></div><div class="compass-pin" title="Ponta Seca"></div><div class="compass-pencil-container"><div class="compass-tooltip">r = 3.8 cm</div><div class="compass-draw-handle" title="Segure aqui para Girar"><i class="fas fa-pencil-alt"></i></div><div class="compass-pencil-body" title="Ajustar Raio"></div><div class="compass-pencil-tip"></div><div class="compass-pencil-graphite"></div></div><div class="close-handle compass-close" title="Fechar"><i class="fas fa-times"></i></div>`;
        this.x = workspace.clientWidth / 2; this.y = workspace.clientHeight / 2; this.angle = 0; this.radius = 150; 
        this.arm = this.el.querySelector('.compass-arm'); this.pencil = this.el.querySelector('.compass-pencil-container'); this.tooltip = this.el.querySelector('.compass-tooltip');
        this.updateTransform(); overlaysContainer.appendChild(this.el); this.bindEvents();
    }
    remove() { this.el.remove(); }
    updateTransform() { this.el.style.left = `${this.x}px`; this.el.style.top = `${this.y}px`; this.el.style.transform = `rotate(${this.angle}rad)`; this.arm.style.width = `${this.radius}px`; this.pencil.style.left = `${this.radius}px`; }
    updateTooltipText() { this.tooltip.textContent = `r = ${(this.radius / 40).toFixed(1)} cm`; }
    getEventPos(e) { return { clientX: e.touches ? e.touches[0].clientX : e.clientX, clientY: e.touches ? e.touches[0].clientY : e.clientY }; }
    bindEvents() {
        const pin = this.el.querySelector('.compass-pin'); const pencilBody = this.el.querySelector('.compass-pencil-body'); const drawHandle = this.el.querySelector('.compass-draw-handle'); const closeBtn = this.el.querySelector('.close-handle');
        closeBtn.addEventListener('mousedown', () => this.remove()); closeBtn.addEventListener('touchstart', () => this.remove());

        let isDraggingPin = false;
        const onPinDragStart = (e) => { isDraggingPin = true; e.stopPropagation(); };
        const onPinDragMove = (e) => { if (!isDraggingPin) return; const pos = this.getEventPos(e); const rect = overlaysContainer.getBoundingClientRect(); this.x = pos.clientX - rect.left; this.y = pos.clientY - rect.top; this.updateTransform(); };
        const onPinDragEnd = () => { isDraggingPin = false; };
        pin.addEventListener('mousedown', onPinDragStart); window.addEventListener('mousemove', onPinDragMove); window.addEventListener('mouseup', onPinDragEnd);
        pin.addEventListener('touchstart', onPinDragStart, {passive: false}); window.addEventListener('touchmove', onPinDragMove, {passive: false}); window.addEventListener('touchmove', onPinDragEnd);

        let isAdjusting = false, startAdjustAngleOffset = 0;
        const onAdjustStart = (e) => { isAdjusting = true; e.stopPropagation(); this.tooltip.classList.add('show'); this.updateTooltipText(); const pos = this.getEventPos(e); const rect = overlaysContainer.getBoundingClientRect(); startAdjustAngleOffset = Math.atan2(pos.clientY - rect.top - this.y, pos.clientX - rect.left - this.x) - this.angle; };
        const onAdjustMove = (e) => { if (!isAdjusting) return; const pos = this.getEventPos(e); const rect = overlaysContainer.getBoundingClientRect(); const dx = pos.clientX - rect.left - this.x; const dy = pos.clientY - rect.top - this.y; this.radius = Math.max(30, Math.sqrt(dx * dx + dy * dy)); this.updateTooltipText(); this.angle = Math.atan2(dy, dx) - startAdjustAngleOffset; this.updateTransform(); };
        const onAdjustEnd = () => { if(isAdjusting) { isAdjusting = false; this.tooltip.classList.remove('show'); } };
        pencilBody.addEventListener('mousedown', onAdjustStart); window.addEventListener('mousemove', onAdjustMove); window.addEventListener('mouseup', onAdjustEnd);
        pencilBody.addEventListener('touchstart', onAdjustStart, {passive: false}); window.addEventListener('touchmove', onAdjustMove, {passive: false}); window.addEventListener('touchmove', onAdjustEnd);

        let isDrawingArc = false, startDrawMouseAngle = 0, startCompassAngle = 0, lastCompassX = 0, lastCompassY = 0;
        const onDrawStart = (e) => { 
            isDrawingArc = true; e.stopPropagation(); this.tooltip.classList.add('show'); this.updateTooltipText(); 
            const pos = this.getEventPos(e); const rect = overlaysContainer.getBoundingClientRect(); 
            startDrawMouseAngle = Math.atan2(pos.clientY - rect.top - this.y, pos.clientX - rect.left - this.x); startCompassAngle = this.angle; 
            updateContextStyle(); lastCompassX = this.x + Math.cos(this.angle) * this.radius; lastCompassY = this.y + Math.sin(this.angle) * this.radius;
        };
        const onDrawMove = (e) => { 
            if (!isDrawingArc) return; e.preventDefault(); 
            const pos = this.getEventPos(e); const rect = overlaysContainer.getBoundingClientRect(); 
            this.angle = startCompassAngle + (Math.atan2(pos.clientY - rect.top - this.y, pos.clientX - rect.left - this.x) - startDrawMouseAngle); this.updateTransform(); 
            let curX = this.x + Math.cos(this.angle) * this.radius; let curY = this.y + Math.sin(this.angle) * this.radius;
            ctx.beginPath(); ctx.moveTo(lastCompassX, lastCompassY); ctx.lineTo(curX, curY); ctx.stroke(); 
            lastCompassX = curX; lastCompassY = curY;
        };
        const onDrawEnd = () => { if(isDrawingArc) { isDrawingArc = false; this.tooltip.classList.remove('show'); } };
        drawHandle.addEventListener('mousedown', onDrawStart); window.addEventListener('mousemove', onDrawMove); window.addEventListener('mouseup', onDrawEnd);
        drawHandle.addEventListener('touchstart', onDrawStart, {passive: false}); window.addEventListener('touchmove', onDrawMove, {passive: false}); window.addEventListener('touchmove', onDrawEnd);
    }
}

function generateRulerSVG() {
    const cmWidth = 40, totalCm = 30, paddingX = 15; let svg = `<svg width="100%" height="100%" style="pointer-events: none;" xmlns="http://www.w3.org/2000/svg">`;
    for (let i = 0; i <= totalCm; i++) { let x = paddingX + (i * cmWidth); svg += `<line x1="${x}" y1="0" x2="${x}" y2="22" stroke="var(--tool-text)" stroke-width="2" />`; svg += `<text x="${x}" y="38" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="var(--tool-text)" text-anchor="middle">${i}</text>`; if (i < totalCm) { for (let j = 1; j < 10; j++) { let mmX = x + j * (cmWidth / 10); let tickHeight = (j === 5) ? 14 : 7; svg += `<line x1="${mmX}" y1="0" x2="${mmX}" y2="${tickHeight}" stroke="var(--tool-text)" stroke-width="1" />`; } } }
    svg += `</svg>`; return svg;
}

function generateProtractorSVG() {
    const cx = 198, cy = 196, radius = 196; let svg = `<svg width="100%" height="100%" style="pointer-events: none;" xmlns="http://www.w3.org/2000/svg">`;
    svg += `<line x1="${cx - 15}" y1="${cy}" x2="${cx + 15}" y2="${cy}" stroke="var(--tool-text)" stroke-width="2"/><line x1="${cx}" y1="${cy - 15}" x2="${cx}" y2="${cy}" stroke="var(--tool-text)" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="4" fill="var(--tool-text)"/><circle cx="${cx}" cy="${cy}" r="1.5" fill="var(--tool-bg)"/><path d="M ${cx - 110} ${cy} A 110 110 0 0 1 ${cx + 110} ${cy}" fill="none" stroke="var(--tool-text)" stroke-width="1" stroke-dasharray="4 4" opacity="0.4"/>`;
    for (let i = 0; i <= 180; i++) { const angleRad = (180 - i) * Math.PI / 180; const cosA = Math.cos(angleRad), sinA = Math.sin(angleRad); let tickLength = 7, strokeWidth = 1; if (i % 10 === 0) { tickLength = 20; strokeWidth = 2; const tx_out = cx + (radius - 32) * cosA, ty_out = cy - (radius - 32) * sinA; const tx_in = cx + (radius - 58) * cosA, ty_in = cy - (radius - 58) * sinA; let rotation = i - 90; svg += `<text x="${tx_out}" y="${ty_out}" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="var(--tool-text)" text-anchor="middle" dominant-baseline="middle" transform="rotate(${rotation}, ${tx_out}, ${ty_out})">${i}</text><text x="${tx_in}" y="${ty_in}" font-family="Arial, sans-serif" font-size="10" fill="var(--tool-border)" text-anchor="middle" dominant-baseline="middle" transform="rotate(${rotation}, ${tx_in}, ${ty_in})">${180 - i}</text>`; } else if (i % 5 === 0) { tickLength = 14; strokeWidth = 1.5; } svg += `<line x1="${cx + radius * cosA}" y1="${cy - radius * sinA}" x2="${cx + (radius - tickLength) * cosA}" y2="${cy - (radius - tickLength) * sinA}" stroke="var(--tool-text)" stroke-width="${strokeWidth}" />`; }
    svg += `</svg>`; return svg;
}

function generateSetSquareSVG() {
    const size = 600, cmWidth = 40, totalCm = 15;
    let svg = `<svg width="100%" height="100%" style="pointer-events: none;" xmlns="http://www.w3.org/2000/svg">`;
    svg += `<polygon points="0,0 0,${size} ${size},${size}" fill="var(--tool-bg)" stroke="var(--tool-border)" stroke-width="2"/><polygon points="70,190 70,530 410,530" fill="transparent" stroke="var(--tool-border)" stroke-width="2"/>`;
    for (let i = 0; i <= totalCm; i++) {
        let x = i * cmWidth;
        svg += `<line x1="${x}" y1="${size}" x2="${x}" y2="${size - 22}" stroke="var(--tool-text)" stroke-width="2" />`;
        if (i > 0 && i < totalCm) svg += `<text x="${x}" y="${size - 28}" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="var(--tool-text)" text-anchor="middle">${i}</text>`;
        if (i < totalCm) {
            for (let j = 1; j < 10; j++) {
                let tickHeight = (j === 5) ? 14 : 7;
                svg += `<line x1="${x + j * (cmWidth / 10)}" y1="${size}" x2="${x + j * (cmWidth / 10)}" y2="${size - tickHeight}" stroke="var(--tool-text)" stroke-width="1" />`;
            }
        }
    }
    for (let i = 0; i <= totalCm; i++) {
        let y = size - (i * cmWidth);
        svg += `<line x1="0" y1="${y}" x2="22" y2="${y}" stroke="var(--tool-text)" stroke-width="2" />`;
        if (i > 0 && i < totalCm) svg += `<text x="28" y="${y + 4}" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="var(--tool-text)" text-anchor="start">${i}</text>`;
        if (i < totalCm) {
            for (let j = 1; j < 10; j++) {
                let tickWidth = (j === 5) ? 14 : 7;
                svg += `<line x1="0" y1="${y - j * (cmWidth / 10)}" x2="${tickWidth}" y2="${y - j * (cmWidth / 10)}" stroke="var(--tool-text)" stroke-width="1" />`;
            }
        }
    }
    svg += `</svg>`;
    return svg;
}

document.getElementById('btn-add-ruler').addEventListener('click', () => new MathTool('tool-ruler', generateRulerSVG()));
document.getElementById('btn-add-protractor').addEventListener('click', () => new MathTool('tool-protractor', generateProtractorSVG()));
document.getElementById('btn-add-setsquare').addEventListener('click', () => new MathTool('tool-setsquare', generateSetSquareSVG()));
document.getElementById('btn-add-compass').addEventListener('click', () => new CompassTool());

setTimeout(resizeCanvas, 100);

// =========================================
// ASSISTENTE MATEMÁTICO INTELIGENTE
// =========================================
const btnCreateSum = document.getElementById('btn-create-sum');
const btnCreateSub = document.getElementById('btn-create-sub');
const btnCreateDiv = document.getElementById('btn-create-div');
const btnCreateMul = document.getElementById('btn-create-mul');
const btnCreatePow = document.getElementById('btn-create-pow');
const btnCreateRoot = document.getElementById('btn-create-root');
const btnTheoryMultiples = document.getElementById('btn-theory-multiples');
const btnTheoryDivisors = document.getElementById('btn-theory-divisors');
const btnTheoryDivisibility = document.getElementById('btn-theory-divisibility'); 
const btnTheoryPrimes = document.getElementById('btn-theory-primes'); 
const btnTheoryMmc = document.getElementById('btn-theory-mmc'); 
const btnTheoryMdc = document.getElementById('btn-theory-mdc'); 
const btn6AnoU1Romano = document.getElementById('btn-6ano-u1-romano');
const btn6AnoU1Decimal = document.getElementById('btn-6ano-u1-decimal');
const btn6AnoU1Graficos = document.getElementById('btn-6ano-u1-graficos');
const btn6AnoU2Aprox = document.getElementById('btn-6ano-u2-aprox');
const calcButtonsContainer = document.getElementById('calc-buttons-container');
const btn6AnoU2Expr = document.getElementById('btn-6ano-u2-expr');
const btn7AnoU2Expr = document.getElementById('btn-7ano-u2-expr');
const btn7AnoU5Expr = document.getElementById('btn-7ano-u5-expr');
const btn7AnoU5Igualdade = document.getElementById('btn-7ano-u5-igualdade');
const btn7AnoU5Eq1grau = document.getElementById('btn-7ano-u5-eq1grau');
const btn7AnoU5Problemas = document.getElementById('btn-7ano-u5-problemas');
const btn7AnoU6AngClass = document.getElementById('btn-7ano-u6-ang-class');
const btn7AnoU6AngRel = document.getElementById('btn-7ano-u6-ang-rel');
const btn7AnoU6Transversal = document.getElementById('btn-7ano-u6-transversal');
const btn7AnoU6Triangulos = document.getElementById('btn-7ano-u6-triangulos');
const btn7AnoU6Poligonos = document.getElementById('btn-7ano-u6-poligonos');
const btn7AnoU6Circ = document.getElementById('btn-7ano-u6-circ');
const btn7AnoU6Construcoes = document.getElementById('btn-7ano-u6-construcoes');
const btn7AnoU5RaizEq = document.getElementById('btn-7ano-u5-raiz-eq');
const btn7AnoU7Razao = document.getElementById('btn-7ano-u7-razao');
const btn7AnoU7Proporcao = document.getElementById('btn-7ano-u7-proporcao');
const btn7AnoU7Regra3Simples = document.getElementById('btn-7ano-u7-regra3-simples');
const btn7AnoU7Regra3Comp = document.getElementById('btn-7ano-u7-regra3-comp');
const btn7AnoU8Porcentagem = document.getElementById('btn-7ano-u8-porcentagem');
const btn7AnoU8Prob = document.getElementById('btn-7ano-u8-prob');
const btn7AnoU8Estat = document.getElementById('btn-7ano-u8-estat');
const btn7AnoU9AreaRet = document.getElementById('btn-7ano-u9-area-ret');
const btn7AnoU9AreaPolig = document.getElementById('btn-7ano-u9-area-polig');
const btn8AnoU1DizimasSimples = document.getElementById('btn-8ano-u1-dizimas-simples');
const btn8AnoU1DizimasComp = document.getElementById('btn-8ano-u1-dizimas-comp');
const btn8AnoU1Porc = document.getElementById('btn-8ano-u1-porc');
const btn8AnoU1Juros = document.getElementById('btn-8ano-u1-juros');
const btn8AnoU2Pot = document.getElementById('btn-8ano-u2-pot');
const btn8AnoU2PropPot = document.getElementById('btn-8ano-u2-prop-pot');
const btn8AnoU2Notacao = document.getElementById('btn-8ano-u2-notacao');
const btn8AnoU2Quadrados = document.getElementById('btn-8ano-u2-quadrados');
const btn8AnoU2RaizExata = document.getElementById('btn-8ano-u2-raiz-exata');
const btn8AnoU2RaizEnesima = document.getElementById('btn-8ano-u2-raiz-enesima');
const btn8AnoU2ExpFrac = document.getElementById('btn-8ano-u2-pot-frac');
const btn8AnoU3Angulos = document.getElementById('btn-8ano-u3-angulos');
const btn8AnoU3TriangElem = document.getElementById('btn-8ano-u3-triang-elem');
const btn8AnoU3Cevianas = document.getElementById('btn-8ano-u3-cevianas');
const btn8AnoU3Congruencia = document.getElementById('btn-8ano-u3-congruencia');
const btn7AnoU9Volume = document.getElementById('btn-7ano-u9-volume');
const btn8AnoU1Reais = document.getElementById('btn-8ano-u1-reais');
const btn7AnoU9Unidades = document.getElementById('btn-7ano-u9-unidades');
const btn8AnoU4Exp = document.getElementById('btn-8ano-u4-exp');
const btn8AnoU4Monomios = document.getElementById('btn-8ano-u4-monomios');
const btn8AnoU4Polinomios = document.getElementById('btn-8ano-u4-polinomios');
const btn8AnoU5Eq1 = document.getElementById('btn-8ano-u5-eq1');
const btn8AnoU5EqFrac = document.getElementById('btn-8ano-u5-eq-frac');
const btn8AnoU5Eq2Incog = document.getElementById('btn-8ano-u5-eq2-incog');
const btn8AnoU5Sistemas = document.getElementById('btn-8ano-u5-sistemas');
const btn8AnoU5Eq2Grau = document.getElementById('btn-8ano-u5-eq2-grau');
const btn8AnoPoligonos = document.getElementById('btn-8ano-u6-poligonos') || document.getElementById('btn-8ano-poligonos');
const btn8AnoAngIntExt = document.getElementById('btn-8ano-u6-ang-int-ext') || document.getElementById('btn-8ano-ang-int-ext');
const btn8AnoU6Quad = document.getElementById('btn-8ano-u6-quad');
const btn8AnoU6Transf = document.getElementById('btn-8ano-u6-transf');
const btn8AnoU7Contagem = document.getElementById('btn-8ano-u7-contagem');
const btn8AnoU7Prob = document.getElementById('btn-8ano-u7-prob');
const btn8AnoU7Estatistica = document.getElementById('btn-8ano-u7-estatistica');
const btn8AnoU7Medidas = document.getElementById('btn-8ano-u7-medidas');
const btn8AnoU8Area = document.getElementById('btn-8ano-u8-area');
const btn6AnoU3Ponto = document.getElementById('btn-6ano-u3-ponto');
const btn8AnoU9Regra3Comp = document.getElementById('btn-8ano-u9-regra3-comp');
const btn8AnoU9Regra3Simples = document.getElementById('btn-8ano-u9-regra3-simples');
const btn8AnoU9Razoes = document.getElementById('btn-8ano-u9-razoes');
const btn8AnoU9Grandezas = document.getElementById('btn-8ano-u9-grandezas');
const btn8AnoU8Capacidade = document.getElementById('btn-8ano-u8-capacidade');
const btn8AnoU8Volume = document.getElementById('btn-8ano-u8-volume');
const btn2EmU4Conceitos = document.getElementById('btn-2em-u4-conceitos');
const btn6AnoU3Solidos = document.getElementById('btn-6ano-u3-solidos');
const btnConceitoFracao = document.getElementById('btn-6ano-u5-conceito');
const btn6AnoU5Equiv = document.getElementById('btn-6ano-u5-equiv');
const btn6AnoU5AdSub = document.getElementById('btn-6ano-u5-ad-sub');
const btn6AnoU5Misto = document.getElementById('btn-6ano-u5-misto');
const btn6AnoU5MultDiv = document.getElementById('btn-6ano-u5-mult');
const btn6AnoU6Rep = document.getElementById('btn-6ano-u6-rep');
const btn6AnoU6Porc = document.getElementById('btn-6ano-u6-porc');
const btn6AnoU7Angulos = document.getElementById('btn-6ano-u7-angulos');
const btn6AnoU7Retas = document.getElementById('btn-6ano-u7-retas');
const btn6AnoU7Poligonos = document.getElementById('btn-6ano-u7-poligonos');
const btn6AnoU7Plano = document.getElementById('btn-6ano-u7-plano');
const btn7AnoU3Plano = document.getElementById('btn-7ano-u3-plano');
const btn6AnoU8Comp = document.getElementById('btn-6ano-u8-comp');
const btn6AnoU8Area = document.getElementById('btn-6ano-u8-area');
const btn6AnoU8Graf = document.getElementById('btn-6ano-u8-graf');
const btn6AnoU9Massa = document.getElementById('btn-6ano-u9-massa');
const btn6AnoU9TempoTemp = document.getElementById('btn-6ano-u9-tempo-temp');
const btn6AnoU9Volume = document.getElementById('btn-6ano-u9-volume');
const btn6AnoU9Capacidade = document.getElementById('btn-6ano-u9-capacidade');
const btn7AnoU1Seq = document.getElementById('btn-7ano-u1-seq');
const btn7AnoU1Divisores = document.getElementById('btn-7ano-u1-divisores');
const btn7AnoU1Criterios = document.getElementById('btn-7ano-u1-criterios');
const btn7AnoU1Multiplos = document.getElementById('btn-7ano-u1-multiplos');
const btn7AnoU1Primos = document.getElementById('btn-7ano-u1-primos');
const btn7AnoU1Fatoracao = document.getElementById('btn-7ano-u1-fatoracao');
const btn7AnoU1Mdc = document.getElementById('btn-7ano-u1-mdc');
const btn7AnoU1Mmc = document.getElementById('btn-7ano-u1-mmc');
const btn7AnoU2Reta = document.getElementById('btn-7ano-u2-reta');
const btn7AnoU2Modulo = document.getElementById('btn-7ano-u2-modulo');
const btn7AnoU2Algebrica = document.getElementById('btn-7ano-u2-algebrica');
const btn7AnoU2Potencia = document.getElementById('btn-7ano-u2-potencia');
const btn7AnoU2Raiz = document.getElementById('btn-7ano-u2-raiz');
const btn7AnoU3Simetria = document.getElementById('btn-7ano-u3-simetria');
const btn7AnoU3Ampliacao = document.getElementById('btn-7ano-u3-ampliacao');
const btn7AnoU4Conceito = document.getElementById('btn-7ano-u4-conceito');
const btn7AnoU4Adicao = document.getElementById('btn-7ano-u4-adicao');
const btn7AnoU4MultDiv = document.getElementById('btn-7ano-u4-mult-div');
const btn7AnoU4PotRaiz = document.getElementById('btn-7ano-u4-pot-raiz');
const btn7AnoU4Medias = document.getElementById('btn-7ano-u4-medias');
const btn9AnoU1Pi = document.getElementById('btn-9ano-u1-pi');
const btn9AnoU1OpReais = document.getElementById('btn-9ano-u1-op-reais');
const btn9AnoU1PotNat = document.getElementById('btn-9ano-u1-pot-nat');
const btn9AnoU1PotInt = document.getElementById('btn-9ano-u1-pot-int');
const btn9AnoU1Notacao = document.getElementById('btn-9ano-u1-notacao');
const btn9AnoU1RaizN = document.getElementById('btn-9ano-u1-raiz-n');
const btn9AnoU1PropRad = document.getElementById('btn-9ano-u1-prop-rad');
const btn9AnoU1SimpRad = document.getElementById('btn-9ano-u1-simp-rad');
const btn9AnoU1FatorExt = document.getElementById('btn-9ano-u1-fator-ext');
const btn9AnoU1AdicRad = document.getElementById('btn-9ano-u1-adic-rad');
const btn9AnoU1MultMesmo = document.getElementById('btn-9ano-u1-mult-mesmo');
const btn9AnoU1RedRad = document.getElementById('btn-9ano-u1-red-rad');
const btn9AnoU1MultDif = document.getElementById('btn-9ano-u1-mult-dif');
const btn9AnoU1PotRad = document.getElementById('btn-9ano-u1-pot-rad');
const btn9AnoU1Racionaliza = document.getElementById('btn-9ano-u1-racionaliza');
const btn9AnoU1ExpFrac = document.getElementById('btn-9ano-u1-exp-frac');
const btn9AnoU2QuadSoma = document.getElementById('btn-9ano-u2-quad-soma');
const btn9AnoU2QuadDif = document.getElementById('btn-9ano-u2-quad-dif');
const btn9AnoU2ProdSomaDif = document.getElementById('btn-9ano-u2-prod-soma-dif');
const btn9AnoU2Cubo = document.getElementById('btn-9ano-u2-cubo');
const btn9AnoU2FatorEvid = document.getElementById('btn-9ano-u2-fator-evid');
const btn9AnoU2FatorAgrup = document.getElementById('btn-9ano-u2-fator-agrup');
const btn9AnoU2FatorDifQuad = document.getElementById('btn-9ano-u2-fator-dif-quad');
const btn9AnoU2FatorTqp = document.getElementById('btn-9ano-u2-fator-tqp');
const btn9AnoU2FatorCubos = document.getElementById('btn-9ano-u2-fator-cubos');
const btn9AnoU2FatorEq = document.getElementById('btn-9ano-u2-fator-eq');
const btn9AnoU3Conceito = document.getElementById('btn-9ano-u3-conceito');
const btn9AnoU3Incompletas = document.getElementById('btn-9ano-u3-incompletas');
const btn9AnoU3Completas = document.getElementById('btn-9ano-u3-completas');
const btn9AnoU3SomaRaizes = document.getElementById('btn-9ano-u3-soma-raizes');
const btn9AnoU3ProdRaizes = document.getElementById('btn-9ano-u3-prod-raizes');
const btn9AnoU3MontarEq = document.getElementById('btn-9ano-u3-montar-eq');
const btn9AnoU3Biquadrada = document.getElementById('btn-9ano-u3-biquadrada');
const btn9AnoU3Irracionais = document.getElementById('btn-9ano-u3-irracionais');
const btn9AnoU4Transversais = document.getElementById('btn-9ano-u4-transversais');
const btn9AnoU4AltColat = document.getElementById('btn-9ano-u4-alt-colat');
const btn9AnoU4PosReta = document.getElementById('btn-9ano-u4-pos-reta');
const btn9AnoU4AngCentral = document.getElementById('btn-9ano-u4-ang-central');
const btn9AnoU4AngInscrito = document.getElementById('btn-9ano-u4-ang-inscrito');
const btn9AnoU4AngFora = document.getElementById('btn-9ano-u4-ang-fora');
const btn9AnoU5RazaoSeg = document.getElementById('btn-9ano-u5-razao-seg');
const btn9AnoU5Feixe = document.getElementById('btn-9ano-u5-feixe');
const btn9AnoU5Tales = document.getElementById('btn-9ano-u5-tales');
const btn9AnoU5TalesTri = document.getElementById('btn-9ano-u5-tales-tri');
const btn9AnoU5Bissetriz = document.getElementById('btn-9ano-u5-bissetriz');
const btn9AnoU5PoligSemelh = document.getElementById('btn-9ano-u5-polig-semelh');
const btn9AnoU5TriSemelh = document.getElementById('btn-9ano-u5-tri-semelh');
const btn9AnoU6PorcJuros = document.getElementById('btn-9ano-u6-porc-juros');
const btn9AnoU6Eventos = document.getElementById('btn-9ano-u6-eventos');
const btn9AnoU6Graficos = document.getElementById('btn-9ano-u6-graficos');
const btn9AnoU6Pesquisa = document.getElementById('btn-9ano-u6-pesquisa');
const btn9AnoU7Pitagoras = document.getElementById('btn-9ano-u7-pitagoras');
const btn9AnoU7AplicPitagoras = document.getElementById('btn-9ano-u7-aplic-pitagoras');
const btn9AnoU7RelTriang = document.getElementById('btn-9ano-u7-rel-triang');
const btn9AnoU7CompArco = document.getElementById('btn-9ano-u7-comp-arco');
const btn9AnoU7Cordas = document.getElementById('btn-9ano-u7-cordas');
const btn9AnoU7SecTang = document.getElementById('btn-9ano-u7-sec-tang');
const btn9AnoU8PoligIns = document.getElementById('btn-9ano-u8-polig-ins');
const btn9AnoU8ConstPolig = document.getElementById('btn-9ano-u8-const-polig');
const btn9AnoU8AreaPolig = document.getElementById('btn-9ano-u8-area-polig');
const btn9AnoU8AreaCirc = document.getElementById('btn-9ano-u8-area-circ');
const btn9AnoU8ProjOrt = document.getElementById('btn-9ano-u8-proj-ort');
const btn9AnoU8Volume = document.getElementById('btn-9ano-u8-volume');
const btn9AnoU9Dominio = document.getElementById('btn-9ano-u9-dominio');
const btn9AnoU9FuncAfim = document.getElementById('btn-9ano-u9-func-afim');
const btn9AnoU9ZeroAfim = document.getElementById('btn-9ano-u9-zero-afim');
const btn9AnoU9FuncQuad = document.getElementById('btn-9ano-u9-func-quad');
const btn9AnoU9ZeroQuad = document.getElementById('btn-9ano-u9-zero-quad');
const btn9AnoU9Vertice = document.getElementById('btn-9ano-u9-vertice');
const btn1EmU1Conjuntos = document.getElementById('btn-1em-u1-conjuntos');
const btn1EmU1OpConjuntos = document.getElementById('btn-1em-u1-op-conjuntos');
const btn1EmU1ConjNum = document.getElementById('btn-1em-u1-conj-num');
const btn1EmU1Intervalos = document.getElementById('btn-1em-u1-intervalos');
const btn1EmU1OpInterv = document.getElementById('btn-1em-u1-op-interv');
const btn1EmU1Venn = document.getElementById('btn-1em-u1-venn');
const btn1EmU2Cartesiano = document.getElementById('btn-1em-u2-cartesiano');
const btn1EmU2Conceito = document.getElementById('btn-1em-u2-conceito');
const btn1EmU2Graficos = document.getElementById('btn-1em-u2-graficos');
const btn1EmU2Crescimento = document.getElementById('btn-1em-u2-crescimento');
const btn1EmU2Raizes = document.getElementById('btn-1em-u2-raizes');
const btn1EmU2Tipos = document.getElementById('btn-1em-u2-tipos');
const btn1EmU2Composta = document.getElementById('btn-1em-u2-composta');
const btn1EmU2Inversa = document.getElementById('btn-1em-u2-inversa');
const btn1EmU3AfimGraf = document.getElementById('btn-1em-u3-afim-graf');
const btn1EmU3AfimSinal = document.getElementById('btn-1em-u3-afim-sinal');
const btn1EmU3Ineq1 = document.getElementById('btn-1em-u3-ineq1');
const btn1EmU3QuadGraf = document.getElementById('btn-1em-u3-quad-graf');
const btn1EmU3Vertice = document.getElementById('btn-1em-u3-vertice');
const btn1EmU3QuadSinal = document.getElementById('btn-1em-u3-quad-sinal');
const btn1EmU3Ineq2 = document.getElementById('btn-1em-u3-ineq2');
const btn1EmU3AfimLei = document.getElementById('btn-1em-u3-afim-lei');
const btn1EmU3Modular = document.getElementById('btn-1em-u3-modular');
const btn1EmU4Revisao = document.getElementById('btn-1em-u4-revisao');
const btn1EmU4EqExp = document.getElementById('btn-1em-u4-eq-exp');
const btn1EmU4FuncExp = document.getElementById('btn-1em-u4-func-exp');
const btn1EmU4Aplic = document.getElementById('btn-1em-u4-aplic');
const btn1EmU4IneqExp = document.getElementById('btn-1em-u4-ineq-exp');
const btn1EmU5Def = document.getElementById('btn-1em-u5-def');
const btn1EmU5Prop = document.getElementById('btn-1em-u5-prop');
const btn1EmU5Mudanca = document.getElementById('btn-1em-u5-mudanca');
const btn1EmU5EqLog = document.getElementById('btn-1em-u5-eq-log');
const btn1EmU5FuncLog = document.getElementById('btn-1em-u5-func-log');
const btn1EmU5AplicLog = document.getElementById('btn-1em-u5-aplic-log');
const btn1EmU5IneqLog = document.getElementById('btn-1em-u5-ineq-log');
const btn1EmU6Seq = document.getElementById('btn-1em-u6-seq');
const btn1EmU6PaTermo = document.getElementById('btn-1em-u6-pa-termo');
const btn1EmU6PaSoma = document.getElementById('btn-1em-u6-pa-soma');
const btn1EmU6PgTermo = document.getElementById('btn-1em-u6-pg-termo');
const btn1EmU6PgSomaFin = document.getElementById('btn-1em-u6-pg-soma-fin');
const btn1EmU6PgSomaInf = document.getElementById('btn-1em-u6-pg-soma-inf');
const btn1EmU7Rev = document.getElementById('btn-1em-u7-rev');
const btn1EmU7JurosSimples = document.getElementById('btn-1em-u7-juros-simples');
const btn1EmU7JurosComp = document.getElementById('btn-1em-u7-juros-comp');
const btn1EmU7EdFin = document.getElementById('btn-1em-u7-ed-fin');
const btn1EmU8TrigRet = document.getElementById('btn-1em-u8-trig-ret');
const btn1EmU8AngNotaveis = document.getElementById('btn-1em-u8-ang-notaveis');
const btn1EmU8LeiSen = document.getElementById('btn-1em-u8-lei-sen');
const btn1EmU8LeiCos = document.getElementById('btn-1em-u8-lei-cos');
const btn1EmU8AreaIrreg = document.getElementById('btn-1em-u8-area-irreg');
const btn2EmU1Arcos = document.getElementById('btn-2em-u1-arcos');
const btn2EmU1Ciclo = document.getElementById('btn-2em-u1-ciclo');
const btn2EmU1Razoes = document.getElementById('btn-2em-u1-razoes');
const btn2EmU1RelFund = document.getElementById('btn-2em-u1-rel-fund');
const btn2EmU1RedQuad = document.getElementById('btn-2em-u1-reducao');
const btn2EmU1Identidades = document.getElementById('btn-2em-u1-identidades');
const btn2EmU2Seno = document.getElementById('btn-2em-u2-seno');
const btn2EmU2Cos = document.getElementById('btn-2em-u2-cos');
const btn2EmU2Tan = document.getElementById('btn-2em-u2-tan');
const btn2EmU2Transf = document.getElementById('btn-2em-u2-transf');
const btn2EmU2Sec = document.getElementById('btn-2em-u2-sec');
const btn2EmU3Adic = document.getElementById('btn-2em-u3-adic');
const btn2EmU3Duplo = document.getElementById('btn-2em-u3-duplo');
const btn2EmU3Eq = document.getElementById('btn-2em-u3-eq');
const btn2EmU3Ineq = document.getElementById('btn-2em-u3-ineq');
const btn2EmU4Posicoes = document.getElementById('btn-2em-u4-posicoes');
const btn2EmU4Poliedros = document.getElementById('btn-2em-u4-poliedros');
const btn2EmU4Euler = document.getElementById('btn-2em-u4-euler');
const btn2EmU4Platao = document.getElementById('btn-2em-u4-platao');
const btn2EmU5Prismas = document.getElementById('btn-2em-u5-prismas');
const btn2EmU5Cubo = document.getElementById('btn-2em-u5-cubo');
const btn2EmU5Piramides = document.getElementById('btn-2em-u5-piramides');
const btn2EmU5Tronco = document.getElementById('btn-2em-u5-tronco');
const btn2EmU6Cilindros = document.getElementById('btn-2em-u6-cilindros');
const btn2EmU6Cones = document.getElementById('btn-2em-u6-cones');
const btn2EmU6TroncoCone = document.getElementById('btn-2em-u6-tronco-cone');
const btn2EmU6Esferas = document.getElementById('btn-2em-u6-esfera');
const btn2EmU6Partes = document.getElementById('btn-2em-u6-partes');
const btn2EmU7MatrizesDef = document.getElementById('btn-2em-u7-matrizes');
const btn2EmU7OpMat = document.getElementById('btn-2em-u7-op-mat');
const btn2EmU7MultMat = document.getElementById('btn-2em-u7-mult-mat');
const btn2EmU7Inversa = document.getElementById('btn-2em-u7-inversa');
const btn2EmU7DetSar = document.getElementById('btn-2em-u7-det-sar');
const btn2EmU7Laplace = document.getElementById('btn-2em-u7-laplace');
const btn2EmU8Intro = document.getElementById('btn-2em-u8-intro');
const btn2EmU8Gauss = document.getElementById('btn-2em-u8-gauss');
const btn2EmU8Cramer = document.getElementById('btn-2em-u8-cramer');
const btn2EmU8Discussao = document.getElementById('btn-2em-u8-discussao');
const btn2EmU9Pfc = document.getElementById('btn-2em-u9-pfc');
const btn2EmU9Perm = document.getElementById('btn-2em-u9-perm');
const btn2EmU9Arr = document.getElementById('btn-2em-u9-arr');
const btn2EmU9ProbCond = document.getElementById('btn-2em-u9-prob-cond');
const btn2EmU9ProbAv = document.getElementById('btn-2em-u9-prob-av');
const btn2EmU9Binomio = document.getElementById('btn-2em-u9-binomio');
const btn2EmU9ProbUniao = document.getElementById('btn-2em-u9-prob-uniao');
const btn2EmU9ProbBinomial = document.getElementById('btn-2em-u9-prob-binomial');
const btn3EmU1RevAfimQuad = document.getElementById('btn-3em-u1-rev-afim-quad');
const btn3EmU1Exponencial = document.getElementById('btn-3em-u1-exponencial');
const btn3EmU1Logaritmica = document.getElementById('btn-3em-u1-logaritmica');
const btn3EmU1Trigonometricas = document.getElementById('btn-3em-u1-trigonometricas');
const btn3EmU1Variacao = document.getElementById('btn-3em-u1-variacao');
const btn3EmU2Perimetros = document.getElementById('btn-3em-u2-perimetros');
const btn3EmU2QuadRetTri = document.getElementById('btn-3em-u2-quad-ret-tri');
const btn3EmU2TrapPara = document.getElementById('btn-3em-u2-trap-para');
const btn3EmU2Circulo = document.getElementById('btn-3em-u2-circulo');
const btn3EmU3Ponto = document.getElementById('btn-3em-u3-ponto');
const btn3EmU3Reta2Pontos = document.getElementById('btn-3em-u3-reta-2pontos');
const btn3EmU3RetaInclinacao = document.getElementById('btn-3em-u3-reta-inclinacao');
const btn3EmU3DistPontos = document.getElementById('btn-3em-u3-dist-pontos');
const btn3EmU3PosRetas = document.getElementById('btn-3em-u3-pos-retas');
const btn3EmU3DistPontoReta = document.getElementById('btn-3em-u3-dist-ponto-reta');
const btn3EmU3CircunfEq = document.getElementById('btn-3em-u3-circunf-eq');
const btn3EmU3CircunfPos = document.getElementById('btn-3em-u3-circunf-pos');
const btn3EmU3Conicas = document.getElementById('btn-3em-u3-conicas');
const btn3EmU4PosRetas = document.getElementById('btn-3em-u4-pos-retas');
const btn3EmU4PosRetaPlano = document.getElementById('btn-3em-u4-pos-reta-plano');
const btn3EmU4PosPlanos = document.getElementById('btn-3em-u4-pos-planos');
const btn3EmU4Projecoes = document.getElementById('btn-3em-u4-projecoes');
const btn3EmU5Areas = document.getElementById('btn-3em-u5-areas');
const btn3EmU5VolPrismas = document.getElementById('btn-3em-u5-vol-prismas');
const btn3EmU5VolPiramides = document.getElementById('btn-3em-u5-vol-piramides');
const btn3EmU5Tronco = document.getElementById('btn-3em-u5-tronco');
const btn3EmU6Cilindros = document.getElementById('btn-3em-u6-cilindros');
const btn3EmU6Cones = document.getElementById('btn-3em-u6-cones');
const btn3EmU6Esferas = document.getElementById('btn-3em-u6-esferas');
const btn3EmU6TroncoCone = document.getElementById('btn-3em-u6-tronco-cone');
const btn3EmU6InscCirc = document.getElementById('btn-3em-u6-insc-circ');
const btn3EmU7Conceitos = document.getElementById('btn-3em-u7-conceitos');
const btn3EmU7JurosSimples = document.getElementById('btn-3em-u7-juros-simples');
const btn3EmU7JurosComp = document.getElementById('btn-3em-u7-juros-comp');
const btn3EmU7Amortizacao = document.getElementById('btn-3em-u7-amortizacao');
const btn3EmU8PopAmostra = document.getElementById('btn-3em-u8-pop-amostra');
const btn3EmU8DistGraf = document.getElementById('btn-3em-u8-dist-graf');
const btn3EmU8TendCentral = document.getElementById('btn-3em-u8-tend-central');
const btn3EmU8Dispersao = document.getElementById('btn-3em-u8-dispersao');
const btn3EmU9Fatorial = document.getElementById('btn-3em-u9-fatorial');
const btn3EmU9ArranjoComb = document.getElementById('btn-3em-u9-arranjo-comb');
const btn3EmU9Permutacao = document.getElementById('btn-3em-u9-permutacao');
const btn3EmU9ComplexosAlg = document.getElementById('btn-3em-u9-complexos-alg');
const btn3EmU9ComplexosTrig = document.getElementById('btn-3em-u9-complexos-trig');
const btn3EmU10PolinomiosOp = document.getElementById('btn-3em-u10-polinomios-op');
const btn3EmU10PolinomiosDiv = document.getElementById('btn-3em-u10-polinomios-div');
const btn3EmU10PolinomiosEq = document.getElementById('btn-3em-u10-polinomios-eq');

let activeCalcState = null;

if (calcButtonsContainer) {
    calcButtonsContainer.addEventListener('wheel', (evt) => {
        if (evt.deltaY !== 0) {
            evt.preventDefault();
            calcButtonsContainer.scrollLeft += evt.deltaY;
        }
    });
}

// Ativar o scroll do rato para a Teoria dos Números
const theoryButtonsContainer = document.getElementById('theory-buttons-container');

if (theoryButtonsContainer) {
    theoryButtonsContainer.addEventListener('wheel', (evt) => {
        if (evt.deltaY !== 0) {
            evt.preventDefault();
            theoryButtonsContainer.scrollLeft += evt.deltaY;
        }
    });
}

// Ativar o scroll do rato para Frações e Decimais
const fractionsButtonsContainer = document.getElementById('fractions-buttons-container');

if (fractionsButtonsContainer) {
    fractionsButtonsContainer.addEventListener('wheel', (evt) => {
        if (evt.deltaY !== 0) {
            evt.preventDefault();
            fractionsButtonsContainer.scrollLeft += evt.deltaY;
        }
    });
}

// Ativar o scroll do rato para Porcentagem
const percentageButtonsContainer = document.getElementById('percentage-buttons-container');

if (percentageButtonsContainer) {
    percentageButtonsContainer.addEventListener('wheel', (evt) => {
        if (evt.deltaY !== 0) {
            evt.preventDefault();
            percentageButtonsContainer.scrollLeft += evt.deltaY;
        }
    });
}

// Ativar o scroll do rato para Geometria
const geometryButtonsContainer = document.getElementById('geometry-buttons-container');

if (geometryButtonsContainer) {
    geometryButtonsContainer.addEventListener('wheel', (evt) => {
        if (evt.deltaY !== 0) {
            evt.preventDefault();
            geometryButtonsContainer.scrollLeft += evt.deltaY;
        }
    });
}

// Ativar o scroll do rato para Grandezas e Medidas
const measuresButtonsContainer = document.getElementById('measures-buttons-container');

if (measuresButtonsContainer) {
    measuresButtonsContainer.addEventListener('wheel', (evt) => {
        if (evt.deltaY !== 0) {
            evt.preventDefault();
            measuresButtonsContainer.scrollLeft += evt.deltaY;
        }
    });
}

// Ativar o scroll do rato para Estatística e Probabilidade
const statsButtonsContainer = document.getElementById('stats-buttons-container');

if (statsButtonsContainer) {
    statsButtonsContainer.addEventListener('wheel', (evt) => {
        if (evt.deltaY !== 0) {
            evt.preventDefault();
            statsButtonsContainer.scrollLeft += evt.deltaY;
        }
    });
}

// Ativar o scroll do rato para Sistemas de Numeração
const numSystemsButtonsContainer = document.getElementById('num-systems-buttons-container');

if (numSystemsButtonsContainer) {
    numSystemsButtonsContainer.addEventListener('wheel', (evt) => {
        if (evt.deltaY !== 0) {
            evt.preventDefault();
            numSystemsButtonsContainer.scrollLeft += evt.deltaY;
        }
    });
}

// Ativar o scroll do rato para Plano Cartesiano
const cartesianButtonsContainer = document.getElementById('cartesian-buttons-container');

if (cartesianButtonsContainer) {
    cartesianButtonsContainer.addEventListener('wheel', (evt) => {
        if (evt.deltaY !== 0) {
            evt.preventDefault();
            cartesianButtonsContainer.scrollLeft += evt.deltaY;
        }
    });
}

// Ativar o scroll do rato para Álgebra e Sequências
const algebraButtonsContainer = document.getElementById('algebra-buttons-container');

if (algebraButtonsContainer) {
    algebraButtonsContainer.addEventListener('wheel', (evt) => {
        if (evt.deltaY !== 0) {
            evt.preventDefault();
            algebraButtonsContainer.scrollLeft += evt.deltaY;
        }
    });
}

// ==========================================
// SCROLL DO 6º ANO (NOVA ESTRUTURA)
// ==========================================
const scrollContainers6Ano = [
    'u1-6ano-container', 'u2-6ano-container', 'u3-6ano-container',
    'u4-6ano-container', 'u5-6ano-container', 'u6-6ano-container',
    'u7-6ano-container', 'u8-6ano-container', 'u9-6ano-container'
];

scrollContainers6Ano.forEach(id => {
    const container = document.getElementById(id);
    if (container) {
        container.addEventListener('wheel', (evt) => {
            if (evt.deltaY !== 0) {
                evt.preventDefault();
                container.scrollLeft += evt.deltaY;
            }
        });
    }
});

// ==========================================
// INSERIR AQUI: SCROLL DO 7º ANO
// ==========================================
// Ativar o scroll do rato para as Unidades do 7º Ano
const scrollContainers7Ano = [
    'u1-7ano-container', 'u2-7ano-container', 'u3-7ano-container',
    'u4-7ano-container', 'u5-7ano-container', 'u6-7ano-container',
    'u7-7ano-container', 'u8-7ano-container', 'u9-7ano-container'
];

scrollContainers7Ano.forEach(id => {
    const container = document.getElementById(id);
    if (container) {
        container.addEventListener('wheel', (evt) => {
            if (evt.deltaY !== 0) {
                evt.preventDefault();
                container.scrollLeft += evt.deltaY;
            }
        });
    }
});

// ==========================================
// INSERIR AQUI: SCROLL DO 8º ANO
// ==========================================
// Ativar o scroll do rato para as Unidades do 8º Ano
const scrollContainers8Ano = [
    'u1-8ano-container', 'u2-8ano-container', 'u3-8ano-container',
    'u4-8ano-container', 'u5-8ano-container', 'u6-8ano-container',
    'u7-8ano-container', 'u8-8ano-container', 'u9-8ano-container'
];

scrollContainers8Ano.forEach(id => {
    const container = document.getElementById(id);
    if (container) {
        container.addEventListener('wheel', (evt) => {
            if (evt.deltaY !== 0) {
                evt.preventDefault();
                container.scrollLeft += evt.deltaY;
            }
        });
    }
});

// ==========================================
// INSERIR AQUI: SCROLL DO 9º ANO
// ==========================================
// Ativar o scroll do rato para as Unidades do 9º Ano
const scrollContainers9Ano = [
    'u1-9ano-container', 'u2-9ano-container', 'u3-9ano-container',
    'u4-9ano-container', 'u5-9ano-container', 'u6-9ano-container',
    'u7-9ano-container', 'u8-9ano-container', 'u9-9ano-container'
];

scrollContainers9Ano.forEach(id => {
    const container = document.getElementById(id);
    if (container) {
        container.addEventListener('wheel', (evt) => {
            if (evt.deltaY !== 0) {
                evt.preventDefault();
                container.scrollLeft += evt.deltaY;
            }
        });
    }
});

// ==========================================
// INSERIR AQUI: SCROLL DO 1º ANO (ENSINO MÉDIO)
// ==========================================
// Ativar o scroll do rato para as Unidades do 1º EM
const scrollContainers1EM = [
    'u1-1em-container', 'u2-1em-container', 'u3-1em-container',
    'u4-1em-container', 'u5-1em-container', 'u6-1em-container',
    'u7-1em-container', 'u8-1em-container'
];

scrollContainers1EM.forEach(id => {
    const container = document.getElementById(id);
    if (container) {
        container.addEventListener('wheel', (evt) => {
            if (evt.deltaY !== 0) {
                evt.preventDefault();
                container.scrollLeft += evt.deltaY;
            }
        });
    }
});

// ==========================================
// INSERIR AQUI: SCROLL DO 2º ANO (ENSINO MÉDIO)
// ==========================================
// Ativar o scroll do rato para as Unidades do 2º EM
const scrollContainers2EM = [
    'u1-2em-container', 'u2-2em-container', 'u3-2em-container',
    'u4-2em-container', 'u5-2em-container', 'u6-2em-container',
    'u7-2em-container', 'u8-2em-container', 'u9-2em-container'
];

scrollContainers2EM.forEach(id => {
    const container = document.getElementById(id);
    if (container) {
        container.addEventListener('wheel', (evt) => {
            if (evt.deltaY !== 0) {
                evt.preventDefault();
                container.scrollLeft += evt.deltaY;
            }
        });
    }
});
// ==========================================

// ==========================================
// INSERIR AQUI: SCROLL DO 3º ANO (ENSINO MÉDIO)
// ==========================================
// Ativar o scroll do rato para as Unidades do 3º EM
const scrollContainers3EM = [
    'u1-3em-container', 'u2-3em-container', 'u3-3em-container',
    'u4-3em-container', 'u5-3em-container', 'u6-3em-container',
    'u7-3em-container', 'u8-3em-container', 'u9-3em-container',
    'u10-3em-container'
];

scrollContainers3EM.forEach(id => {
    const container = document.getElementById(id);
    if (container) {
        container.addEventListener('wheel', (evt) => {
            if (evt.deltaY !== 0) {
                evt.preventDefault();
                container.scrollLeft += evt.deltaY;
            }
        });
    }
});
// ==========================================

if (btnCreateSum) btnCreateSum.addEventListener('click', () => initCalc('+'));
if (btnCreateSub) btnCreateSub.addEventListener('click', () => initCalc('-'));
if (btnCreateDiv) btnCreateDiv.addEventListener('click', () => initCalc('/'));
if (btnCreateMul) btnCreateMul.addEventListener('click', () => initCalc('*'));
if (btnCreatePow) btnCreatePow.addEventListener('click', () => initCalc('^'));
if (btnCreateRoot) btnCreateRoot.addEventListener('click', () => initCalc('√'));
if (btnTheoryMultiples) btnTheoryMultiples.addEventListener('click', () => initCalc('multiples'));
if (btnTheoryDivisors) btnTheoryDivisors.addEventListener('click', () => initCalc('divisors'));
if (btnTheoryDivisibility) btnTheoryDivisibility.addEventListener('click', () => initCalc('divisibility'));
if (btnTheoryPrimes) btnTheoryPrimes.addEventListener('click', () => initCalc('primes'));
if (btnTheoryMmc) btnTheoryMmc.addEventListener('click', () => initCalc('mmc'));
if (btnTheoryMdc) btnTheoryMdc.addEventListener('click', () => initCalc('mdc')); 
if (btn6AnoU1Romano) btn6AnoU1Romano.addEventListener('click', () => initCalc('roman'));
if (btn6AnoU1Decimal) btn6AnoU1Decimal.addEventListener('click', () => initCalc('decimal'));
if (btn6AnoU1Graficos) btn6AnoU1Graficos.addEventListener('click', () => initCalc('graf-coluna'));
if (btn6AnoU2Aprox) btn6AnoU2Aprox.addEventListener('click', () => initCalc('arredondamento'));
if (btn6AnoU2Expr) btn6AnoU2Expr.addEventListener('click', () => initCalc('expressao'));
if (btn7AnoU2Expr) btn7AnoU2Expr.addEventListener('click', () => initCalc('expressao'));
if (btn7AnoU5Expr) btn7AnoU5Expr.addEventListener('click', () => initCalc('expr-algebricas-7ano'));
if (btn7AnoU5Igualdade) btn7AnoU5Igualdade.addEventListener('click', () => initCalc('igualdade-7ano'));
if (btn7AnoU5Eq1grau) btn7AnoU5Eq1grau.addEventListener('click', () => initCalc('eq1grau-7ano'));
if (btn7AnoU5Problemas) btn7AnoU5Problemas.addEventListener('click', () => initCalc('prob-eq-7ano'));
if (btn7AnoU6AngClass) btn7AnoU6AngClass.addEventListener('click', () => initCalc('classif-angulos-7ano'));
if (btn7AnoU6AngRel) btn7AnoU6AngRel.addEventListener('click', () => initCalc('rel-angulos-7ano'));
if (btn7AnoU6Transversal) btn7AnoU6Transversal.addEventListener('click', () => initCalc('transversais-7ano'));
if (btn7AnoU6Triangulos) btn7AnoU6Triangulos.addEventListener('click', () => initCalc('triangulos-7ano'));
if (btn7AnoU6Poligonos) btn7AnoU6Poligonos.addEventListener('click', () => initCalc('poligonos-reg-7ano'));
if (btn7AnoU6Circ) btn7AnoU6Circ.addEventListener('click', () => initCalc('circunferencia-7ano'));
if (btn7AnoU6Construcoes) btn7AnoU6Construcoes.addEventListener('click', () => initCalc('construcoes-7ano'));
if (btn7AnoU5RaizEq) btn7AnoU5RaizEq.addEventListener('click', () => initCalc('raiz-eq-7ano'));
if (btn7AnoU7Razao) btn7AnoU7Razao.addEventListener('click', () => initCalc('razao-7ano'));
if (btn7AnoU7Proporcao) btn7AnoU7Proporcao.addEventListener('click', () => initCalc('proporcao-7ano'));
if (btn7AnoU7Regra3Simples) btn7AnoU7Regra3Simples.addEventListener('click', () => initCalc('regra3-simples-7ano'));
if (btn7AnoU7Regra3Comp) btn7AnoU7Regra3Comp.addEventListener('click', () => initCalc('regra3-comp-7ano'));
if (btn7AnoU8Porcentagem) btn7AnoU8Porcentagem.addEventListener('click', () => initCalc('porcentagem-7ano'));
if (btn7AnoU8Prob) btn7AnoU8Prob.addEventListener('click', () => initCalc('probabilidade-7ano'));
if (btn7AnoU8Estat) btn7AnoU8Estat.addEventListener('click', () => initCalc('estatistica-7ano'));
if (btn7AnoU9AreaRet) btn7AnoU9AreaRet.addEventListener('click', () => initCalc('area-ret-7ano'));
if (btn7AnoU9AreaPolig) btn7AnoU9AreaPolig.addEventListener('click', () => initCalc('area-polig-7ano'));
if (btn8AnoU1DizimasSimples) btn8AnoU1DizimasSimples.addEventListener('click', () => initCalc('dizima-simples-8ano'));
if (btn8AnoU1DizimasComp) btn8AnoU1DizimasComp.addEventListener('click', () => initCalc('dizima-composta-8ano'));
if (btn8AnoU1Porc) btn8AnoU1Porc.addEventListener('click', () => initCalc('porcentagem-8ano'));
if (btn8AnoU1Juros) btn8AnoU1Juros.addEventListener('click', () => initCalc('juros-simples-8ano'));
if (btn8AnoU2Pot) btn8AnoU2Pot.addEventListener('click', () => initCalc('potencia-8ano'));
if (btn8AnoU2PropPot) btn8AnoU2PropPot.addEventListener('click', () => initCalc('prop-pot-8ano'));
if (btn8AnoU2Notacao) btn8AnoU2Notacao.addEventListener('click', () => initCalc('notacao-8ano'));
if (btn8AnoU2Quadrados) btn8AnoU2Quadrados.addEventListener('click', () => initCalc('quad-perfeitos-8ano'));
if (btn8AnoU2RaizExata) btn8AnoU2RaizExata.addEventListener('click', () => initCalc('raiz-quadrada-8ano'));
if (btn8AnoU2RaizEnesima) btn8AnoU2RaizEnesima.addEventListener('click', () => initCalc('raiz-enesima-8ano'));
if (btn8AnoU2ExpFrac) btn8AnoU2ExpFrac.addEventListener('click', () => initCalc('exp-frac-8ano'));
if (btn8AnoU3Angulos) btn8AnoU3Angulos.addEventListener('click', () => initCalc('tipos-angulos-8ano'));
if (btn8AnoU3TriangElem) btn8AnoU3TriangElem.addEventListener('click', () => initCalc('triangulos-elem-8ano'));
if (btn8AnoU3Cevianas) btn8AnoU3Cevianas.addEventListener('click', () => initCalc('cevianas-8ano'));
if (btn8AnoU3Congruencia) btn8AnoU3Congruencia.addEventListener('click', () => initCalc('congruencia-8ano'));
if (btn7AnoU9Volume) btn7AnoU9Volume.addEventListener('click', () => initCalc('volume-7ano'));
if (btn7AnoU9Unidades) btn7AnoU9Unidades.addEventListener('click', () => initCalc('unid-volume-7ano'));
if (btn8AnoU1Reais) btn8AnoU1Reais.addEventListener('click', () => initCalc('reais-8ano'));
if (btn8AnoU4Exp) btn8AnoU4Exp.addEventListener('click', () => initCalc('expr-algebricas-8ano'));
if (btn8AnoU4Monomios) btn8AnoU4Monomios.addEventListener('click', () => initCalc('monomios-8ano'));
if (btn8AnoU4Polinomios) btn8AnoU4Polinomios.addEventListener('click', () => initCalc('polinomios-8ano'));
if (btn8AnoU5Eq1) btn8AnoU5Eq1.addEventListener('click', () => initCalc('eq1grau-8ano'));
if (btn8AnoU5EqFrac) btn8AnoU5EqFrac.addEventListener('click', () => initCalc('eq-frac-8ano'));
if (btn8AnoU5Eq2Incog) btn8AnoU5Eq2Incog.addEventListener('click', () => initCalc('eq2-incog-8ano'));
if (btn8AnoU5Sistemas) btn8AnoU5Sistemas.addEventListener('click', () => initCalc('sistemas-8ano'));
if (btn8AnoU5Eq2Grau) btn8AnoU5Eq2Grau.addEventListener('click', () => initCalc('eq2grau-8ano'));
if (btn8AnoPoligonos) btn8AnoPoligonos.addEventListener('click', () => initCalc('poligonos-8ano'));
if (btn8AnoAngIntExt) btn8AnoAngIntExt.addEventListener('click', () => initCalc('ang-int-ext-8ano'));
if (btn8AnoU6Quad) btn8AnoU6Quad.addEventListener('click', () => initCalc('quadrilateros-8ano'));
if (btn8AnoU6Transf) btn8AnoU6Transf.addEventListener('click', () => initCalc('transf-8ano'));
if (btn8AnoU7Contagem) btn8AnoU7Contagem.addEventListener('click', () => initCalc('contagem-8ano'));
if (btn8AnoU7Prob) btn8AnoU7Prob.addEventListener('click', () => initCalc('probabilidade-8ano'));
if (btn8AnoU7Estatistica) btn8AnoU7Estatistica.addEventListener('click', () => initCalc('estatistica-8ano'));
if (btn8AnoU7Medidas) btn8AnoU7Medidas.addEventListener('click', () => initCalc('medidas-8ano'));
if (btn8AnoU8Area) btn8AnoU8Area.addEventListener('click', () => initCalc('areaplanas-8ano'));
if (btn6AnoU3Ponto) btn6AnoU3Ponto.addEventListener('click', () => initCalc('geo-basica'));
if (btn8AnoU9Regra3Simples) btn8AnoU9Regra3Simples.addEventListener('click', () => initCalc('regra3-simples-8ano'));
if (btn8AnoU9Regra3Comp) btn8AnoU9Regra3Comp.addEventListener('click', () => initCalc('regra3-comp-8ano'));
if (btn8AnoU9Razoes) btn8AnoU9Razoes.addEventListener('click', () => initCalc('razoes-esp-8ano'));
if (btn8AnoU9Grandezas) btn8AnoU9Grandezas.addEventListener('click', () => initCalc('grandezas-8ano'));
if (btn8AnoU8Capacidade) btn8AnoU8Capacidade.addEventListener('click', () => initCalc('capacidade-8ano'));
if (btn8AnoU8Volume) btn8AnoU8Volume.addEventListener('click', () => initCalc('volume-8ano'));
if (btn2EmU4Conceitos) btn2EmU4Conceitos.addEventListener('click', () => initCalc('conceitos-espacial-2em'));
if (btn6AnoU3Solidos) btn6AnoU3Solidos.addEventListener('click', () => initCalc('solidos-3d'));
if (btnConceitoFracao) btnConceitoFracao.addEventListener('click', () => initCalc('fracao'));
if (btn6AnoU5Equiv) btn6AnoU5Equiv.addEventListener('click', () => initCalc('equiv'));
if (btn6AnoU5AdSub) btn6AnoU5AdSub.addEventListener('click', () => initCalc('frac-add-sub'));
if (btn6AnoU5Misto) btn6AnoU5Misto.addEventListener('click', () => initCalc('numero-misto'));
if (btn6AnoU5MultDiv) btn6AnoU5MultDiv.addEventListener('click', () => initCalc('frac-mult-div'));
if (btn6AnoU6Rep) btn6AnoU6Rep.addEventListener('click', () => initCalc('reta-decimal'));
if (btn6AnoU6Porc) btn6AnoU6Porc.addEventListener('click', () => initCalc('porcentagem'));
if (btn6AnoU7Angulos) btn6AnoU7Angulos.addEventListener('click', () => initCalc('angulos'));
if (btn6AnoU7Retas) btn6AnoU7Retas.addEventListener('click', () => initCalc('retas-pos'));
if (btn6AnoU7Poligonos) btn6AnoU7Poligonos.addEventListener('click', () => initCalc('poligonos-triang'));
if (btn6AnoU7Plano) btn6AnoU7Plano.addEventListener('click', () => initCalc('cartesiano'));
if (btn7AnoU3Plano) btn7AnoU3Plano.addEventListener('click', () => initCalc('cartesiano-7ano'));
if (btn6AnoU8Comp) btn6AnoU8Comp.addEventListener('click', () => initCalc('perimetro'));
if (btn6AnoU8Area) btn6AnoU8Area.addEventListener('click', () => initCalc('area-superficie'));
if (btn6AnoU8Graf) btn6AnoU8Graf.addEventListener('click', () => initCalc('graf-segmento'));
if (btn6AnoU9Massa) btn6AnoU9Massa.addEventListener('click', () => initCalc('massa-conversao'));
if (btn6AnoU9TempoTemp) btn6AnoU9TempoTemp.addEventListener('click', () => initCalc('tempo-temp'));
if (btn6AnoU9Volume) btn6AnoU9Volume.addEventListener('click', () => initCalc('volume'));
if (btn6AnoU9Capacidade) btn6AnoU9Capacidade.addEventListener('click', () => initCalc('capacidade-conversao'));
if (btn7AnoU1Seq) btn7AnoU1Seq.addEventListener('click', () => initCalc('sequencias-7ano'));
if (btn7AnoU1Divisores) btn7AnoU1Divisores.addEventListener('click', () => initCalc('divisores-7ano'));
if (btn7AnoU1Criterios) btn7AnoU1Criterios.addEventListener('click', () => initCalc('criterios-7ano'));
if (btn7AnoU1Multiplos) btn7AnoU1Multiplos.addEventListener('click', () => initCalc('multiplos-7ano'));
if (btn7AnoU1Primos) btn7AnoU1Primos.addEventListener('click', () => initCalc('primes-7ano'));
if (btn7AnoU1Fatoracao) btn7AnoU1Fatoracao.addEventListener('click', () => initCalc('fatoracao-7ano'));
if (btn7AnoU1Mdc) btn7AnoU1Mdc.addEventListener('click', () => initCalc('mdc-7ano'));
if (btn7AnoU1Mmc) btn7AnoU1Mmc.addEventListener('click', () => initCalc('mmc-7ano'));
if (btn7AnoU2Reta) btn7AnoU2Reta.addEventListener('click', () => initCalc('reta-z-7ano'));
if (btn7AnoU2Modulo) btn7AnoU2Modulo.addEventListener('click', () => initCalc('modulo-7ano'));
if (btn7AnoU2Algebrica) btn7AnoU2Algebrica.addEventListener('click', () => initCalc('algebrica-7ano'));
if (btn7AnoU2Potencia) btn7AnoU2Potencia.addEventListener('click', () => initCalc('potencia-z-7ano'));
if (btn7AnoU2Raiz) btn7AnoU2Raiz.addEventListener('click', () => initCalc('raiz-z-7ano'));
if (btn7AnoU3Simetria) btn7AnoU3Simetria.addEventListener('click', () => initCalc('simetria-7ano'));
if (btn7AnoU3Ampliacao) btn7AnoU3Ampliacao.addEventListener('click', () => initCalc('ampliacao-7ano'));
if (btn7AnoU4Conceito) btn7AnoU4Conceito.addEventListener('click', () => initCalc('conceitos-reta-7ano'));
if (btn7AnoU4Adicao) btn7AnoU4Adicao.addEventListener('click', () => initCalc('adicao-racionais-7ano'));
if (btn7AnoU4MultDiv) btn7AnoU4MultDiv.addEventListener('click', () => initCalc('mult-div-racionais-7ano'));
if (btn7AnoU4PotRaiz) btn7AnoU4PotRaiz.addEventListener('click', () => initCalc('pot-raiz-racionais-7ano'));
if (btn7AnoU4Medias) btn7AnoU4Medias.addEventListener('click', () => initCalc('medias-7ano'));
if (btn9AnoU1Pi) btn9AnoU1Pi.addEventListener('click', () => initCalc('pi-9ano'));
if (btn9AnoU1OpReais) btn9AnoU1OpReais.addEventListener('click', () => initCalc('op-reais-9ano'));
if (btn9AnoU1PotNat) btn9AnoU1PotNat.addEventListener('click', () => initCalc('prop-pot-9ano'));
if (btn9AnoU1PotInt) btn9AnoU1PotInt.addEventListener('click', () => initCalc('pot-int-9ano'));
if (btn9AnoU1Notacao) btn9AnoU1Notacao.addEventListener('click', () => initCalc('notacao-9ano'));
if (btn9AnoU1RaizN) btn9AnoU1RaizN.addEventListener('click', () => initCalc('raiz-n-9ano'));
if (btn9AnoU1PropRad) btn9AnoU1PropRad.addEventListener('click', () => initCalc('prop-rad-9ano'));
if (btn9AnoU1SimpRad) btn9AnoU1SimpRad.addEventListener('click', () => initCalc('simp-rad-9ano'));
if (btn9AnoU1FatorExt) btn9AnoU1FatorExt.addEventListener('click', () => initCalc('fator-ext-9ano'));
if (btn9AnoU1AdicRad) btn9AnoU1AdicRad.addEventListener('click', () => initCalc('adic-rad-9ano'));
if (btn9AnoU1MultMesmo) btn9AnoU1MultMesmo.addEventListener('click', () => initCalc('mult-mesmo-9ano'));
if (btn9AnoU1RedRad) btn9AnoU1RedRad.addEventListener('click', () => initCalc('red-rad-9ano'));
if (btn9AnoU1MultDif) btn9AnoU1MultDif.addEventListener('click', () => initCalc('mult-dif-9ano'));
if (btn9AnoU1PotRad) btn9AnoU1PotRad.addEventListener('click', () => initCalc('pot-rad-9ano'));
if (btn9AnoU1Racionaliza) btn9AnoU1Racionaliza.addEventListener('click', () => initCalc('racionaliza-9ano'));
if (btn9AnoU1ExpFrac) btn9AnoU1ExpFrac.addEventListener('click', () => initCalc('exp-racional-9ano'));
if (btn9AnoU2QuadSoma) btn9AnoU2QuadSoma.addEventListener('click', () => initCalc('quad-soma-9ano'));
if (btn9AnoU2QuadDif) btn9AnoU2QuadDif.addEventListener('click', () => initCalc('quad-dif-9ano'));
if (btn9AnoU2ProdSomaDif) btn9AnoU2ProdSomaDif.addEventListener('click', () => initCalc('prod-soma-dif-9ano'));
if (btn9AnoU2Cubo) btn9AnoU2Cubo.addEventListener('click', () => initCalc('cubo-soma-dif-9ano'));
if (btn9AnoU2FatorEvid) btn9AnoU2FatorEvid.addEventListener('click', () => initCalc('fator-evid-9ano'));
if (btn9AnoU2FatorAgrup) btn9AnoU2FatorAgrup.addEventListener('click', () => initCalc('fator-agrup-9ano'));
if (btn9AnoU2FatorDifQuad) btn9AnoU2FatorDifQuad.addEventListener('click', () => initCalc('dif-quad-9ano'));
if (btn9AnoU2FatorTqp) btn9AnoU2FatorTqp.addEventListener('click', () => initCalc('tqp-9ano'));
if (btn9AnoU2FatorCubos) btn9AnoU2FatorCubos.addEventListener('click', () => initCalc('soma-dif-cubos-9ano'));
if (btn9AnoU2FatorEq) btn9AnoU2FatorEq.addEventListener('click', () => initCalc('fator-eq-9ano'));
if (btn9AnoU3Conceito) btn9AnoU3Conceito.addEventListener('click', () => initCalc('conceito-forma-9ano'));
if (btn9AnoU3Incompletas) btn9AnoU3Incompletas.addEventListener('click', () => initCalc('eq-incompletas-9ano'));
if (btn9AnoU3Completas) btn9AnoU3Completas.addEventListener('click', () => initCalc('eq-completas-9ano'));
if (btn9AnoU3SomaRaizes) btn9AnoU3SomaRaizes.addEventListener('click', () => initCalc('soma-raizes-9ano'));
if (btn9AnoU3ProdRaizes) btn9AnoU3ProdRaizes.addEventListener('click', () => initCalc('prod-raizes-9ano'));
if (btn9AnoU3MontarEq) btn9AnoU3MontarEq.addEventListener('click', () => initCalc('montar-eq-9ano'));
if (btn9AnoU3Biquadrada) btn9AnoU3Biquadrada.addEventListener('click', () => initCalc('biquadrada-9ano'));
if (btn9AnoU3Irracionais) btn9AnoU3Irracionais.addEventListener('click', () => initCalc('eq-irracionais-9ano'));
if (btn9AnoU4Transversais) btn9AnoU4Transversais.addEventListener('click', () => initCalc('transversais1-9ano'));
if (btn9AnoU4AltColat) btn9AnoU4AltColat.addEventListener('click', () => initCalc('transversais2-9ano'));
if (btn9AnoU4PosReta) btn9AnoU4PosReta.addEventListener('click', () => initCalc('pos-reta-9ano'));
if (btn9AnoU4AngCentral) btn9AnoU4AngCentral.addEventListener('click', () => initCalc('ang-central-9ano'));
if (btn9AnoU4AngInscrito) btn9AnoU4AngInscrito.addEventListener('click', () => initCalc('ang-inscrito-9ano'));
if (btn9AnoU4AngFora) btn9AnoU4AngFora.addEventListener('click', () => initCalc('vertice-ext-9ano'));
if (btn9AnoU5RazaoSeg) btn9AnoU5RazaoSeg.addEventListener('click', () => initCalc('razao-seg-9ano'));
if (btn9AnoU5Feixe) btn9AnoU5Feixe.addEventListener('click', () => initCalc('feixe-paralelas-9ano'));
if (btn9AnoU5Tales) btn9AnoU5Tales.addEventListener('click', () => initCalc('teorema-tales-9ano'));
if (btn9AnoU5TalesTri) btn9AnoU5TalesTri.addEventListener('click', () => initCalc('tales-tri-9ano'));
if (btn9AnoU5Bissetriz) btn9AnoU5Bissetriz.addEventListener('click', () => initCalc('bissetriz-9ano'));
if (btn9AnoU5PoligSemelh) btn9AnoU5PoligSemelh.addEventListener('click', () => initCalc('polig-semelh-9ano'));
if (btn9AnoU5TriSemelh) btn9AnoU5TriSemelh.addEventListener('click', () => initCalc('tri-semelh-9ano'));
if (btn9AnoU6PorcJuros) btn9AnoU6PorcJuros.addEventListener('click', () => initCalc('porc-juros-9ano'));
if (btn9AnoU6Eventos) btn9AnoU6Eventos.addEventListener('click', () => initCalc('eventos-prob-9ano'));
if (btn9AnoU6Graficos) btn9AnoU6Graficos.addEventListener('click', () => initCalc('analise-graficos-9ano'));
if (btn9AnoU6Pesquisa) btn9AnoU6Pesquisa.addEventListener('click', () => initCalc('plan-pesquisa-9ano'));
if (btn9AnoU7Pitagoras) btn9AnoU7Pitagoras.addEventListener('click', () => initCalc('teo-pitagoras-9ano'));
if (btn9AnoU7AplicPitagoras) btn9AnoU7AplicPitagoras.addEventListener('click', () => initCalc('aplic-pitagoras-9ano'));
if (btn9AnoU7RelTriang) btn9AnoU7RelTriang.addEventListener('click', () => initCalc('rel-triang-9ano'));
if (btn9AnoU7CompArco) btn9AnoU7CompArco.addEventListener('click', () => initCalc('comp-arco-9ano'));
if (btn9AnoU7Cordas) btn9AnoU7Cordas.addEventListener('click', () => initCalc('rel-cordas-9ano'));
if (btn9AnoU7SecTang) btn9AnoU7SecTang.addEventListener('click', () => initCalc('sec-tang-9ano'));
if (btn9AnoU8PoligIns) btn9AnoU8PoligIns.addEventListener('click', () => initCalc('polig-ins-9ano'));
if (btn9AnoU8ConstPolig) btn9AnoU8ConstPolig.addEventListener('click', () => initCalc('const-polig-9ano'));
if (btn9AnoU8AreaPolig) btn9AnoU8AreaPolig.addEventListener('click', () => initCalc('area-polig-9ano'));
if (btn9AnoU8AreaCirc) btn9AnoU8AreaCirc.addEventListener('click', () => initCalc('area-circ-9ano'));
if (btn9AnoU8ProjOrt) btn9AnoU8ProjOrt.addEventListener('click', () => initCalc('proj-ort-9ano'));
if (btn9AnoU8Volume) btn9AnoU8Volume.addEventListener('click', () => initCalc('volume-9ano'));
if (btn9AnoU9Dominio) btn9AnoU9Dominio.addEventListener('click', () => initCalc('dominio-9ano'));
if (btn9AnoU9FuncAfim) btn9AnoU9FuncAfim.addEventListener('click', () => initCalc('func-afim-9ano'));
if (btn9AnoU9ZeroAfim) btn9AnoU9ZeroAfim.addEventListener('click', () => initCalc('zero-afim-9ano'));
if (btn9AnoU9FuncQuad) btn9AnoU9FuncQuad.addEventListener('click', () => initCalc('func-quad-9ano'));
if (btn9AnoU9ZeroQuad) btn9AnoU9ZeroQuad.addEventListener('click', () => initCalc('zero-quad-9ano'));
if (btn9AnoU9Vertice) btn9AnoU9Vertice.addEventListener('click', () => initCalc('vertice-9ano'));
if (btn1EmU1Conjuntos) btn1EmU1Conjuntos.addEventListener('click', () => initCalc('conjuntos-1em'));
if (btn1EmU1OpConjuntos) btn1EmU1OpConjuntos.addEventListener('click', () => initCalc('op-conjuntos-1em'));
if (btn1EmU1ConjNum) btn1EmU1ConjNum.addEventListener('click', () => initCalc('conj-num-1em'));
if (btn1EmU1Intervalos) btn1EmU1Intervalos.addEventListener('click', () => initCalc('intervalos-1em'));
if (btn1EmU1OpInterv) btn1EmU1OpInterv.addEventListener('click', () => initCalc('op-interv-1em'));
if (btn1EmU1Venn) btn1EmU1Venn.addEventListener('click', () => initCalc('venn-1em'));
if (btn1EmU2Cartesiano) btn1EmU2Cartesiano.addEventListener('click', () => initCalc('prod-cartesiano-1em'));
if (btn1EmU2Conceito) btn1EmU2Conceito.addEventListener('click', () => initCalc('conceito-funcao-1em'));
if (btn1EmU2Graficos) btn1EmU2Graficos.addEventListener('click', () => initCalc('analise-grafica-1em'));
if (btn1EmU2Crescimento) btn1EmU2Crescimento.addEventListener('click', () => initCalc('crescimento-1em'));
if (btn1EmU2Raizes) btn1EmU2Raizes.addEventListener('click', () => initCalc('raizes-1em'));
if (btn1EmU2Tipos) btn1EmU2Tipos.addEventListener('click', () => initCalc('tipos-funcoes-1em'));
if (btn1EmU2Composta) btn1EmU2Composta.addEventListener('click', () => initCalc('func-composta-1em'));
if (btn1EmU2Inversa) btn1EmU2Inversa.addEventListener('click', () => initCalc('func-inversa-1em'));
if (btn1EmU3AfimGraf) btn1EmU3AfimGraf.addEventListener('click', () => initCalc('afim-graf-1em'));
if (btn1EmU3AfimSinal) btn1EmU3AfimSinal.addEventListener('click', () => initCalc('afim-sinal-1em'));
if (btn1EmU3Ineq1) btn1EmU3Ineq1.addEventListener('click', () => initCalc('ineq1-1em'));
if (btn1EmU3QuadGraf) btn1EmU3QuadGraf.addEventListener('click', () => initCalc('quad-graf-1em'));
if (btn1EmU3Vertice) btn1EmU3Vertice.addEventListener('click', () => initCalc('vertice-parabola-1em'));
if (btn1EmU3QuadSinal) btn1EmU3QuadSinal.addEventListener('click', () => initCalc('quad-sinal-1em'));
if (btn1EmU3Ineq2) btn1EmU3Ineq2.addEventListener('click', () => initCalc('ineq2-1em'));
if (btn1EmU3AfimLei) btn1EmU3AfimLei.addEventListener('click', () => initCalc('afim-lei-1em'));
if (btn1EmU3Modular) btn1EmU3Modular.addEventListener('click', () => initCalc('modular-1em'));
if (btn1EmU4Revisao) btn1EmU4Revisao.addEventListener('click', () => initCalc('rev-potencias-1em'));
if (btn1EmU4EqExp) btn1EmU4EqExp.addEventListener('click', () => initCalc('eq-exp-1em'));
if (btn1EmU4FuncExp) btn1EmU4FuncExp.addEventListener('click', () => initCalc('func-exp-1em'));
if (btn1EmU4Aplic) btn1EmU4Aplic.addEventListener('click', () => initCalc('aplic-exp-1em'));
if (btn1EmU4IneqExp) btn1EmU4IneqExp.addEventListener('click', () => initCalc('ineq-exp-1em'));
if (btn1EmU5Def) btn1EmU5Def.addEventListener('click', () => initCalc('log-def-1em'));
if (btn1EmU5Prop) btn1EmU5Prop.addEventListener('click', () => initCalc('log-prop-1em'));
if (btn1EmU5Mudanca) btn1EmU5Mudanca.addEventListener('click', () => initCalc('log-mudanca-1em'));
if (btn1EmU5EqLog) btn1EmU5EqLog.addEventListener('click', () => initCalc('eq-log-1em'));
if (btn1EmU5FuncLog) btn1EmU5FuncLog.addEventListener('click', () => initCalc('func-log-1em'));
if (btn1EmU5AplicLog) btn1EmU5AplicLog.addEventListener('click', () => initCalc('aplic-log-1em'));
if (btn1EmU5IneqLog) btn1EmU5IneqLog.addEventListener('click', () => initCalc('ineq-log-1em'));
if (btn1EmU6Seq) btn1EmU6Seq.addEventListener('click', () => initCalc('seq-num-1em'));
if (btn1EmU6PaTermo) btn1EmU6PaTermo.addEventListener('click', () => initCalc('pa-termo-1em'));
if (btn1EmU6PaSoma) btn1EmU6PaSoma.addEventListener('click', () => initCalc('pa-soma-1em'));
if (btn1EmU6PgTermo) btn1EmU6PgTermo.addEventListener('click', () => initCalc('pg-termo-1em'));
if (btn1EmU6PgSomaFin) btn1EmU6PgSomaFin.addEventListener('click', () => initCalc('pg-soma-fin-1em'));
if (btn1EmU6PgSomaInf) btn1EmU6PgSomaInf.addEventListener('click', () => initCalc('pg-soma-inf-1em'));
if (btn1EmU7Rev) btn1EmU7Rev.addEventListener('click', () => initCalc('rev-porc-1em'));
if (btn1EmU7JurosSimples) btn1EmU7JurosSimples.addEventListener('click', () => initCalc('juros-simples-1em'));
if (btn1EmU7JurosComp) btn1EmU7JurosComp.addEventListener('click', () => initCalc('juros-comp-1em'));
if (btn1EmU7EdFin) btn1EmU7EdFin.addEventListener('click', () => initCalc('ed-fin-1em'));
if (btn1EmU8TrigRet) btn1EmU8TrigRet.addEventListener('click', () => initCalc('trig-ret-1em'));
if (btn1EmU8AngNotaveis) btn1EmU8AngNotaveis.addEventListener('click', () => initCalc('ang-notaveis-1em'));
if (btn1EmU8LeiSen) btn1EmU8LeiSen.addEventListener('click', () => initCalc('lei-sen-1em'));
if (btn1EmU8LeiCos) btn1EmU8LeiCos.addEventListener('click', () => initCalc('lei-cos-1em'));
if (btn1EmU8AreaIrreg) btn1EmU8AreaIrreg.addEventListener('click', () => initCalc('area-irreg-1em'));
if (btn2EmU1Arcos) btn2EmU1Arcos.addEventListener('click', () => initCalc('arcos-angulos-2em'));
if (btn2EmU1Ciclo) btn2EmU1Ciclo.addEventListener('click', () => initCalc('ciclo-trig-2em'));
if (btn2EmU1Razoes) btn2EmU1Razoes.addEventListener('click', () => initCalc('razoes-ciclo-2em'));
if (btn2EmU1RelFund) btn2EmU1RelFund.addEventListener('click', () => initCalc('rel-fund-2em'));
if (btn2EmU1RedQuad) btn2EmU1RedQuad.addEventListener('click', () => initCalc('red-quad-2em'));
if (btn2EmU1Identidades) btn2EmU1Identidades.addEventListener('click', () => initCalc('identidades-trig-2em'));
if (btn2EmU2Seno) btn2EmU2Seno.addEventListener('click', () => initCalc('func-seno-2em'));
if (btn2EmU2Cos) btn2EmU2Cos.addEventListener('click', () => initCalc('func-cos-2em'));
if (btn2EmU2Tan) btn2EmU2Tan.addEventListener('click', () => initCalc('func-tan-2em'));
if (btn2EmU2Transf) btn2EmU2Transf.addEventListener('click', () => initCalc('transf-graf-2em'));
if (btn2EmU2Sec) btn2EmU2Sec.addEventListener('click', () => initCalc('sec-csc-cot-2em'));
if (btn2EmU3Adic) btn2EmU3Adic.addEventListener('click', () => initCalc('adic-arcos-2em'));
if (btn2EmU3Duplo) btn2EmU3Duplo.addEventListener('click', () => initCalc('arco-duplo-2em'));
if (btn2EmU3Eq) btn2EmU3Eq.addEventListener('click', () => initCalc('eq-trig-2em'));
if (btn2EmU3Ineq) btn2EmU3Ineq.addEventListener('click', () => initCalc('ineq-trig-2em'));
if (btn2EmU4Posicoes) btn2EmU4Posicoes.addEventListener('click', () => initCalc('posicoes-espacial-2em'));
if (btn2EmU4Poliedros) btn2EmU4Poliedros.addEventListener('click', () => initCalc('poliedros-2em'));
if (btn2EmU4Euler) btn2EmU4Euler.addEventListener('click', () => initCalc('euler-2em'));
if (btn2EmU4Platao) btn2EmU4Platao.addEventListener('click', () => initCalc('platao-2em'));
if (btn2EmU5Prismas) btn2EmU5Prismas.addEventListener('click', () => initCalc('prismas-2em'));
if (btn2EmU5Cubo) btn2EmU5Cubo.addEventListener('click', () => initCalc('cubo-paralelepipedo-2em'));
if (btn2EmU5Piramides) btn2EmU5Piramides.addEventListener('click', () => initCalc('piramides-2em'));
if (btn2EmU5Tronco) btn2EmU5Tronco.addEventListener('click', () => initCalc('tronco-piramide-2em'));
if (btn2EmU6Cilindros) btn2EmU6Cilindros.addEventListener('click', () => initCalc('cilindros-2em'));
if (btn2EmU6Cones) btn2EmU6Cones.addEventListener('click', () => initCalc('cones-2em'));
if (btn2EmU6TroncoCone) btn2EmU6TroncoCone.addEventListener('click', () => initCalc('tronco-cone-2em'));
if (btn2EmU6Esferas) btn2EmU6Esferas.addEventListener('click', () => initCalc('esferas-2em'));
if (btn2EmU6Partes) btn2EmU6Partes.addEventListener('click', () => initCalc('partes-esfera-2em'));
if (btn2EmU7MatrizesDef) btn2EmU7MatrizesDef.addEventListener('click', () => initCalc('matrizes-def-2em'));
if (btn2EmU7OpMat) btn2EmU7OpMat.addEventListener('click', () => initCalc('op-mat-2em'));
if (btn2EmU7MultMat) btn2EmU7MultMat.addEventListener('click', () => initCalc('mult-mat-2em'));
if (btn2EmU7Inversa) btn2EmU7Inversa.addEventListener('click', () => initCalc('inversa-2em'));
if (btn2EmU7DetSar) btn2EmU7DetSar.addEventListener('click', () => initCalc('det-sar-2em'));
if (btn2EmU7Laplace) btn2EmU7Laplace.addEventListener('click', () => initCalc('laplace-2em'));
if (btn2EmU8Intro) btn2EmU8Intro.addEventListener('click', () => initCalc('sist-lin-intro-2em'));
if (btn2EmU8Gauss) btn2EmU8Gauss.addEventListener('click', () => initCalc('gauss-2em'));
if (btn2EmU8Cramer) btn2EmU8Cramer.addEventListener('click', () => initCalc('cramer-2em'));
if (btn2EmU8Discussao) btn2EmU8Discussao.addEventListener('click', () => initCalc('discussao-2em'));
if (btn2EmU9Pfc) btn2EmU9Pfc.addEventListener('click', () => initCalc('pfc-2em'));
if (btn2EmU9Perm) btn2EmU9Perm.addEventListener('click', () => initCalc('perm-2em'));
if (btn2EmU9Arr) btn2EmU9Arr.addEventListener('click', () => initCalc('arr-comb-2em'));
if (btn2EmU9ProbCond) btn2EmU9ProbCond.addEventListener('click', () => initCalc('prob-cond-2em'));
if (btn2EmU9ProbAv) btn2EmU9ProbAv.addEventListener('click', () => initCalc('prob-av-2em'));
if (btn2EmU9Binomio) btn2EmU9Binomio.addEventListener('click', () => initCalc('binomio-2em'));
if (btn2EmU9ProbUniao) btn2EmU9ProbUniao.addEventListener('click', () => initCalc('prob-uniao-2em'));
if (btn2EmU9ProbBinomial) btn2EmU9ProbBinomial.addEventListener('click', () => initCalc('prob-binomial-2em'));
if (btn3EmU1RevAfimQuad) btn3EmU1RevAfimQuad.addEventListener('click', () => initCalc('rev-afim-quad-3em'));
if (btn3EmU1Exponencial) btn3EmU1Exponencial.addEventListener('click', () => initCalc('exponencial-3em'));
if (btn3EmU1Logaritmica) btn3EmU1Logaritmica.addEventListener('click', () => initCalc('logaritmica-3em'));
if (btn3EmU1Trigonometricas) btn3EmU1Trigonometricas.addEventListener('click', () => initCalc('trigonometricas-3em'));
if (btn3EmU1Variacao) btn3EmU1Variacao.addEventListener('click', () => initCalc('variacao-3em'));
if (btn3EmU2Perimetros) btn3EmU2Perimetros.addEventListener('click', () => initCalc('perimetros-3em'));
if (btn3EmU2QuadRetTri) btn3EmU2QuadRetTri.addEventListener('click', () => initCalc('quad-ret-tri-3em'));
if (btn3EmU2TrapPara) btn3EmU2TrapPara.addEventListener('click', () => initCalc('trap-para-3em'));
if (btn3EmU2Circulo) btn3EmU2Circulo.addEventListener('click', () => initCalc('circulo-3em'));
if (btn3EmU3Ponto) btn3EmU3Ponto.addEventListener('click', () => initCalc('ponto-3em'));
if (btn3EmU3Reta2Pontos) btn3EmU3Reta2Pontos.addEventListener('click', () => initCalc('reta-2pontos-3em'));
if (btn3EmU3RetaInclinacao) btn3EmU3RetaInclinacao.addEventListener('click', () => initCalc('reta-inclinacao-3em'));
if (btn3EmU3DistPontos) btn3EmU3DistPontos.addEventListener('click', () => initCalc('dist-pontos-3em'));
if (btn3EmU3PosRetas) btn3EmU3PosRetas.addEventListener('click', () => initCalc('pos-retas-3em'));
if (btn3EmU3DistPontoReta) btn3EmU3DistPontoReta.addEventListener('click', () => initCalc('dist-ponto-reta-3em'));
if (btn3EmU3CircunfEq) btn3EmU3CircunfEq.addEventListener('click', () => initCalc('circunf-eq-3em'));
if (btn3EmU3CircunfPos) btn3EmU3CircunfPos.addEventListener('click', () => initCalc('circunf-pos-3em'));
if (btn3EmU3Conicas) btn3EmU3Conicas.addEventListener('click', () => initCalc('conicas-3em'));
if (btn3EmU4PosRetas) btn3EmU4PosRetas.addEventListener('click', () => initCalc('pos-retas-espaco-3em'));
if (btn3EmU4PosRetaPlano) btn3EmU4PosRetaPlano.addEventListener('click', () => initCalc('pos-reta-plano-3em'));
if (btn3EmU4PosPlanos) btn3EmU4PosPlanos.addEventListener('click', () => initCalc('pos-planos-3em'));
if (btn3EmU4Projecoes) btn3EmU4Projecoes.addEventListener('click', () => initCalc('projecoes-3em'));
if (btn3EmU5Areas) btn3EmU5Areas.addEventListener('click', () => initCalc('areas-3em'));
if (btn3EmU5VolPrismas) btn3EmU5VolPrismas.addEventListener('click', () => initCalc('vol-prismas-3em'));
if (btn3EmU5VolPiramides) btn3EmU5VolPiramides.addEventListener('click', () => initCalc('vol-piramides-3em'));
if (btn3EmU5Tronco) btn3EmU5Tronco.addEventListener('click', () => initCalc('tronco-3em'));
if (btn3EmU6Cilindros) btn3EmU6Cilindros.addEventListener('click', () => initCalc('cilindros-3em'));
if (btn3EmU6Cones) btn3EmU6Cones.addEventListener('click', () => initCalc('cones-3em'));
if (btn3EmU6Esferas) btn3EmU6Esferas.addEventListener('click', () => initCalc('esferas-3em'));
if (btn3EmU6TroncoCone) btn3EmU6TroncoCone.addEventListener('click', () => initCalc('tronco-cone-3em'));
if (btn3EmU6InscCirc) btn3EmU6InscCirc.addEventListener('click', () => initCalc('insc-circ-3em'));
if (btn3EmU7Conceitos) btn3EmU7Conceitos.addEventListener('click', () => initCalc('conceitos-fin-3em'));
if (btn3EmU7JurosSimples) btn3EmU7JurosSimples.addEventListener('click', () => initCalc('juros-simples-3em'));
if (btn3EmU7JurosComp) btn3EmU7JurosComp.addEventListener('click', () => initCalc('juros-comp-3em'));
if (btn3EmU7Amortizacao) btn3EmU7Amortizacao.addEventListener('click', () => initCalc('amortizacao-3em'));
if (btn3EmU8PopAmostra) btn3EmU8PopAmostra.addEventListener('click', () => initCalc('pop-amostra-3em'));
if (btn3EmU8DistGraf) btn3EmU8DistGraf.addEventListener('click', () => initCalc('dist-graf-3em'));
if (btn3EmU8TendCentral) btn3EmU8TendCentral.addEventListener('click', () => initCalc('tend-central-3em'));
if (btn3EmU8Dispersao) btn3EmU8Dispersao.addEventListener('click', () => initCalc('dispersao-3em'));
if (btn3EmU9Fatorial) btn3EmU9Fatorial.addEventListener('click', () => initCalc('fatorial-3em'));
if (btn3EmU9ArranjoComb) btn3EmU9ArranjoComb.addEventListener('click', () => initCalc('arranjo-comb-3em'));
if (btn3EmU9Permutacao) btn3EmU9Permutacao.addEventListener('click', () => initCalc('permutacao-3em'));
if (btn3EmU9ComplexosAlg) btn3EmU9ComplexosAlg.addEventListener('click', () => initCalc('complexos-alg-3em'));
if (btn3EmU9ComplexosTrig) btn3EmU9ComplexosTrig.addEventListener('click', () => initCalc('complexos-trig-3em'));
if (btn3EmU10PolinomiosOp) btn3EmU10PolinomiosOp.addEventListener('click', () => initCalc('polinomios-op-3em'));
if (btn3EmU10PolinomiosDiv) btn3EmU10PolinomiosDiv.addEventListener('click', () => initCalc('polinomios-div-3em'));
if (btn3EmU10PolinomiosEq) btn3EmU10PolinomiosEq.addEventListener('click', () => initCalc('polinomios-eq-3em'));


// Função auxiliar para calcular o romano correto
function convertToRoman(num) {
    const rules = {M:1000, CM:900, D:500, CD:400, C:100, XC:90, L:50, XL:40, X:10, IX:9, V:5, IV:4, I:1};
    let res = '';
    for (let key in rules) {
        while (num >= rules[key]) {
            res += key;
            num -= rules[key];
        }
    }
    return res;
}

function initCalc(operator) {
    if (activeCalcState) finalizeCalc();
    if (textInput) finalizeText();

    activeCalcState = { operator: operator, el: null };

    if (operator === '/') {
        activeCalcState.dividend = '';
        activeCalcState.divisor = '';
        activeCalcState.quotient = '';
        activeCalcState.steps = []; 
        activeCalcState.activePart = 'dividend'; 
    } else if (operator === '^') {
        activeCalcState.baseVal = '';
        activeCalcState.expVal = '';
        activeCalcState.resultVal = '';
        activeCalcState.activePart = 'base'; 
    } else if (operator === '√') {
        activeCalcState.indexVal = ''; 
        activeCalcState.radicandVal = '';
        activeCalcState.resultVal = '';
        activeCalcState.activePart = 'radicand'; 
    } else if (operator === 'multiples') {
        activeCalcState.baseVal = '';
        activeCalcState.phase = 1; 
        activeCalcState.answers = ['', '', '', '', '', '', '', '', '', '']; 
        activeCalcState.activePart = 'base';
    } else if (operator === 'divisors') { 
        activeCalcState.baseVal = '';
        activeCalcState.phase = 1; 
        activeCalcState.activePart = 'base';
        activeCalcState.grid = null; 
    } else if (operator === 'divisibility') { 
        activeCalcState.baseVal = '';
        activeCalcState.phase = 1; 
        activeCalcState.activePart = 'base';
        activeCalcState.correctSet = [];
        activeCalcState.answers = [];
    } else if (operator === 'primes') { 
        activeCalcState.baseVal = '';
        activeCalcState.phase = 1; 
        activeCalcState.activePart = 'base';
        activeCalcState.correctSet = [];
        activeCalcState.answers = [];
    } else if (operator === 'mmc') { 
        activeCalcState.baseVal = '';
        activeCalcState.phase = 1; 
        activeCalcState.activePart = 'base';
        activeCalcState.grid = null; 
   } else if (operator === 'mdc') { 
        activeCalcState.baseVal = '';
        activeCalcState.phase = 1; 
        activeCalcState.activePart = 'base';
        activeCalcState.grid = null;
   } else if (operator === 'roman') { 
      	 activeCalcState.baseVal = '';
       	activeCalcState.phase = 1; 
        activeCalcState.activePart = 'base';
        activeCalcState.decomposed = [];
        activeCalcState.expectedParts = [];
       	activeCalcState.userParts = [];
        activeCalcState.userFinal = '';
        activeCalcState.expectedFinal = '';
    } else if (operator === 'decimal') { 
        	activeCalcState.baseVal = '';
       	 activeCalcState.phase = 1; 
        	activeCalcState.activePart = 'base';
        	activeCalcState.digits = [];
        	activeCalcState.addAnswers = [];
       	 activeCalcState.multAnswers = [];
    }   else if (operator === 'graf-coluna') {
        		activeCalcState.baseVal = '';
        		activeCalcState.phase = 1;
       		 activeCalcState.activePart = 'title';
       		 activeCalcState.chartTitle = '';
        		activeCalcState.categoriesStr = '';
        		activeCalcState.valuesStr = '';
        		activeCalcState.parsedCats = [];
        		activeCalcState.parsedVals = [];
       		 activeCalcState.scaleAnswers = [];
        		activeCalcState.scaleExpected = [];
        		activeCalcState.colAnswers = [];
    } else if (operator === 'graf-segmento') {
        activeCalcState.baseVal = '';
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'title';
        activeCalcState.chartTitle = '';
        activeCalcState.categoriesStr = '';
        activeCalcState.valuesStr = '';
        activeCalcState.parsedCats = [];
        activeCalcState.parsedVals = [];
        activeCalcState.scaleAnswers = [];
        activeCalcState.scaleExpected = [];
    }         else if (operator === 'arredondamento') {
        		activeCalcState.baseVal = '';
        		activeCalcState.phase = 1;
        		activeCalcState.activePart = 'input'; 
        		activeCalcState.targetIndex = 0; 
       		 activeCalcState.ruleAns = '';
        		activeCalcState.finalAns = '';
        		activeCalcState.expectedRule = '';
        		activeCalcState.expectedFinal = '';
   } else if (operator === 'geo-basica') {
        		activeCalcState.baseVal = '';
        		activeCalcState.phase = 1;
        		activeCalcState.geoTypes = ['Ponto', 'Semirreta', 'Segmento', 'Plano'];
       		 activeCalcState.geoSelected = 0;
        		activeCalcState.activePart = 'type';

	} else if (operator === 'expr-algebricas-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.mode = 'menu'; // 'menu', 'num', 'simp'
        activeCalcState.baseExpr = '';
        activeCalcState.varValues = '';
        activeCalcState.substExpr = '';
        activeCalcState.steps = [''];
        activeCalcState.expectedResult = null;
        activeCalcState.activePart = 'menu_num';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleExprAlgebricas8AnoKeydown === 'function') handleExprAlgebricas8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'monomios-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.m1 = '';
        activeCalcState.op = '+';
        activeCalcState.m2 = '';
        activeCalcState.steps = [''];
        activeCalcState.activePart = 'm1';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleMonomios8AnoKeydown === 'function') handleMonomios8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'polinomios-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.p1 = '';
        activeCalcState.op = '+';
        activeCalcState.p2 = '';
        activeCalcState.steps = [''];
        activeCalcState.activePart = 'p1';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePolinomios8AnoKeydown === 'function') handlePolinomios8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'eq1grau-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseEq = '';
        activeCalcState.varName = 'x';
        activeCalcState.steps = [''];
        activeCalcState.expectedRoot = null;
        activeCalcState.activePart = 'baseEq';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEq1Grau8AnoKeydown === 'function') handleEq1Grau8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'eq-frac-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseEq = '';
        activeCalcState.varName = 'x';
        activeCalcState.ceSteps = [''];
        activeCalcState.ceInput = '';
        activeCalcState.ceValues = [];
        activeCalcState.roots = [];
        activeCalcState.steps = [''];
        activeCalcState.solSetAns = '';
        activeCalcState.activePart = 'baseEq';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEqFrac8AnoKeydown === 'function') handleEqFrac8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'eq2-incog-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseEq = '';
        activeCalcState.vars = []; // Guardará as duas letras detetadas (ex: ['x', 'y'])
        activeCalcState.pairs = [
            { v1: '', v2: '', correct: null },
            { v1: '', v2: '', correct: null },
            { v1: '', v2: '', correct: null }
        ];
        activeCalcState.errorMsg = '';
        activeCalcState.activePart = 'baseEq';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEq2Incog8AnoKeydown === 'function') handleEq2Incog8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'sistemas-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.eq1 = '';
        activeCalcState.eq2 = '';
        activeCalcState.activePart = 'eq1';
        activeCalcState.sys = null;
        activeCalcState.substInput = '';
        activeCalcState.steps = [''];
        activeCalcState.coefA = '';
        activeCalcState.coefB = '';
        activeCalcState.coefC = '';
        activeCalcState.deltaVal = '';
        activeCalcState.root1Val = '';
        activeCalcState.root2Val = '';
        activeCalcState.pairedX1 = '';
        activeCalcState.pairedX2 = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleSistemas8AnoKeydown === 'function') handleSistemas8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'eq2grau-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseEq = '';
        activeCalcState.activePart = 'baseEq';
        activeCalcState.parsed = null;
        
        // Passo 1 (Coeficientes)
        activeCalcState.in_a = '';
        activeCalcState.in_b = '';
        activeCalcState.in_c = '';
        
        // Passo 2 (Discriminante)
        activeCalcState.d_b2 = '';
        activeCalcState.d_4ac = '';
        activeCalcState.d_val = '';
        
        // Passo 3 (Bhaskara)
        activeCalcState.bh_oppB = '';
        activeCalcState.bh_sqd = '';
        activeCalcState.bh_2a = '';
        
        // Passo 4 (Raízes)
        activeCalcState.r_x1 = '';
        activeCalcState.r_x2 = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEq2Grau8AnoKeydown === 'function') handleEq2Grau8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'poligonos-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'galeria'; // 'galeria', 'identificar', 'desafio'
        activeCalcState.selectedPoly = 0; // 0: Triângulo ... 9: Dodecágono
        activeCalcState.quizIdx = 0;
        activeCalcState.in_lados = '';
        activeCalcState.in_nome = '';
        activeCalcState.in_diagonais = '';
        activeCalcState.in_soma = '';
        activeCalcState.activePart = 'in_lados';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePoligonos8AnoKeydown === 'function') handlePoligonos8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'ang-int-ext-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'internos'; // 'internos' ou 'externos'
        activeCalcState.selectedPoly = 2; // Inicia por defeito no Pentágono (índice 2)
        activeCalcState.activePart = 'si_t';
        
        // Passos da Soma dos Ângulos Internos
        activeCalcState.si_t = '';       // n - 2 (número de triângulos)
        activeCalcState.si_total = '';   // (n - 2) * 180
        activeCalcState.si_ai = '';      // Si / n

        // Passos da Soma dos Ângulos Externos
        activeCalcState.se_total = '';   // 360
        activeCalcState.se_ae = '';      // 360 / n
        activeCalcState.se_rel = '';     // 180 - ae

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAngIntExt8AnoKeydown === 'function') handleAngIntExt8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'quadrilateros-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'galeria';
        activeCalcState.selectedQuad = 0;
        activeCalcState.activePart = 'calc_area';
        activeCalcState.calc_area = '';
        activeCalcState.calc_perim = '';
        activeCalcState.ang_soma = '';
        activeCalcState.ang_x = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleQuadrilateros8AnoKeydown === 'function') handleQuadrilateros8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'transf-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'reflexao'; // 'reflexao', 'translacao', 'rotacao'
        activeCalcState.refType = 'y'; // 'y' (eixo y), 'x' (eixo x), 'origem'
        activeCalcState.transVetor = { dx: 3, dy: 2 };
        activeCalcState.rotAng = 90; // 90, 180, 270
        activeCalcState.in_ax = ''; activeCalcState.in_ay = '';
        activeCalcState.in_bx = ''; activeCalcState.in_by = '';
        activeCalcState.in_cx = ''; activeCalcState.in_cy = '';
        activeCalcState.activePart = 'in_ax';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTransf8AnoKeydown === 'function') handleTransf8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'contagem-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'arvore'; // 'arvore', 'multiplicativo', 'senhas'
        activeCalcState.scenarioIdx = 0;
        activeCalcState.codeIdx = 0;
        activeCalcState.activePart = 'in_d1';
        
        // Entradas da Aba 1 (Árvore e Cenários)
        activeCalcState.in_d1 = '';
        activeCalcState.in_d2 = '';
        activeCalcState.in_d3 = '';
        activeCalcState.in_total = '';

        // Entradas da Aba 2 (Multiplicativo Dinâmico)
        activeCalcState.m_n1 = '3';
        activeCalcState.m_n2 = '4';
        activeCalcState.m_n3 = '2';
        activeCalcState.m_total = '';

        // Entradas da Aba 3 (Senhas e Códigos)
        activeCalcState.in_c1 = '';
        activeCalcState.in_c2 = '';
        activeCalcState.in_c3 = '';
        activeCalcState.in_c4 = '';
        activeCalcState.in_ctotal = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleContagem8AnoKeydown === 'function') handleContagem8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'probabilidade-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'experimento'; // 'experimento', 'calculadora', 'escala'
        activeCalcState.scenIdx = 0;
        activeCalcState.activePart = 'in_fav';
        
        // Entradas da Aba 1 (Experimento Clássico)
        activeCalcState.in_fav = '';
        activeCalcState.in_tot = '';
        activeCalcState.in_snum = '';
        activeCalcState.in_sden = '';
        activeCalcState.in_dec = '';
        activeCalcState.in_porc = '';

        // Entradas da Aba 2 (Calculadora Livre de Laplace)
        activeCalcState.c_fav = '1';
        activeCalcState.c_tot = '4';
        activeCalcState.c_porc = '';

        // Entradas da Aba 3 (Classificação da Probabilidade)
        activeCalcState.e_qIdx = 0;
        activeCalcState.e_tipo = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProbabilidade8AnoKeydown === 'function') handleProbabilidade8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'estatistica-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'variaveis'; // 'variaveis', 'tabela', 'graficos'
        activeCalcState.v_exIdx = 0;
        activeCalcState.v_selected = '';
        activeCalcState.activePart = 'tab_fi_0';
        
        // Entradas da Tabela de Frequências (4 linhas)
        activeCalcState.tab_fi = ['', '', '', ''];
        activeCalcState.tab_fr = ['', '', '', ''];
        activeCalcState.tab_fp = ['', '', '', ''];
        activeCalcState.tab_ang = ['', '', '', ''];

        // Gráfico ativo na Aba 3
        activeCalcState.chartType = 'pizza'; // 'pizza' ou 'colunas'

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEstatistica8AnoKeydown === 'function') handleEstatistica8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'medidas-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'guiado'; // 'guiado', 'livre', 'conceitos'
        activeCalcState.scenIdx = 0;
        activeCalcState.activePart = 'in_soma';
        
        // Entradas da Aba 1 (Modo Guiado)
        activeCalcState.in_soma = '';
        activeCalcState.in_media = '';
        activeCalcState.in_moda = '';
        activeCalcState.in_mediana = '';
        activeCalcState.in_amp = '';

        // Entradas da Aba 2 (Modo Livre)
        activeCalcState.rawInput = '6, 8, 9, 8, 12, 11';
        activeCalcState.free_soma = '';
        activeCalcState.free_media = '';
        activeCalcState.free_moda = '';
        activeCalcState.free_mediana = '';
        activeCalcState.free_amp = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleMedidas8AnoKeydown === 'function') handleMedidas8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'areaplanas-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'circulo'; // 'circulo', 'partes', 'poligonos'
        activeCalcState.activePart = 'c_r';
        
        // Aba 1: Círculo
        activeCalcState.c_r = '5';
        activeCalcState.in_c_d = '';
        activeCalcState.in_c_c = '';
        activeCalcState.in_c_a = '';

        // Aba 2: Coroa e Setor
        activeCalcState.cs_tipo = 'coroa'; // 'coroa' ou 'setor'
        activeCalcState.cs_R = '10'; // Raio Maior (Coroa) ou Raio (Setor)
        activeCalcState.cs_r = '6';  // Raio Menor (Coroa)
        activeCalcState.cs_ang = '60'; // Ângulo (Setor)
        activeCalcState.in_cs_1 = '';
        activeCalcState.in_cs_2 = '';
        activeCalcState.in_cs_f = '';

        // Aba 3: Polígonos
        activeCalcState.p_tipo = 'triangulo'; // 'triangulo', 'trapezio', 'losango'
        activeCalcState.p_v1 = '12'; // Base (Tri), Base Maior (Trap), Diag. Maior (Los)
        activeCalcState.p_v2 = '8';  // Altura (Tri), Base Menor (Trap), Diag. Menor (Los)
        activeCalcState.p_v3 = '6';  // Altura (Trap)
        activeCalcState.in_p_area = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAreaPlanas8AnoKeydown === 'function') handleAreaPlanas8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'grandezas-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.x1 = '';
        activeCalcState.y1 = '';
        activeCalcState.x2 = '';
        activeCalcState.y2 = '';
        activeCalcState.relType = 'DP'; // 'DP' (Diretamente) ou 'IP' (Inversamente)
        activeCalcState.k1Ans = '';
        activeCalcState.k2Ans = '';
        activeCalcState.isPropAns = '';
        activeCalcState.activePart = 'x1';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleGrandezas8AnoKeydown === 'function') handleGrandezas8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'razoes-esp-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'velocidade'; // 'velocidade', 'densidade', 'escala'
        
        activeCalcState.val1 = ''; // Distância, População, d(mapa)
        activeCalcState.val2 = ''; // Tempo, Área, D(real)
        
        activeCalcState.resSub1 = '';
        activeCalcState.resSub2 = '';
        activeCalcState.resFinal = '';
        
        activeCalcState.activePart = 'val1';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRazoesEsp8AnoKeydown === 'function') handleRazoesEsp8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'regra3-simples-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.title1 = '';
        activeCalcState.title2 = '';
        activeCalcState.v1 = '';
        activeCalcState.v2 = '';
        activeCalcState.v3 = '';
        activeCalcState.relType = 'DP'; 
        
        activeCalcState.eqCoef = '';
        activeCalcState.eqF1 = '';
        activeCalcState.eqF2 = '';
        activeCalcState.divTop = '';
        activeCalcState.divBot = '';
        activeCalcState.finalAns = '';
        
        activeCalcState.activePart = 'title1';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRegra3Simples8AnoKeydown === 'function') handleRegra3Simples8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'regra3-comp-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.cols = [
            { title: '', v1: '', v2: '', rel: 'DP' },
            { title: '', v1: '', v2: '', rel: 'DP' },
            { title: '', v1: '', v2: '', rel: 'DP' }
        ];
        activeCalcState.xColIdx = -1;
        activeCalcState.xRowIdx = -1;
        
        activeCalcState.eqRightTop = '';
        activeCalcState.eqRightBot = '';
        activeCalcState.finalAns = '';
        
        activeCalcState.activePart = 'col-0-title';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRegra3Comp8AnoKeydown === 'function') handleRegra3Comp8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'capacidade-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'escala'; // 'escala' ou 'ponte'
        
        // Escala
        activeCalcState.unitsEscala = ['kL', 'hL', 'daL', 'L', 'dL', 'cL', 'mL'];
        activeCalcState.fromIdx = 3; // L
        activeCalcState.toIdx = 6;   // mL
        
        // Ponte Vol-Cap
        activeCalcState.bridgeIdx = 0;
        activeCalcState.bridges = [
            { name: 'm³ para Litros (L)', from: 'm³', to: 'L', op: '×', factor: 1000 },
            { name: 'Litros (L) para m³', from: 'L', to: 'm³', op: '÷', factor: 1000 },
            { name: 'dm³ para Litros (L)', from: 'dm³', to: 'L', op: '×', factor: 1 },
            { name: 'cm³ para mililitros (mL)', from: 'cm³', to: 'mL', op: '×', factor: 1 }
        ];

        activeCalcState.valInput = '';
        activeCalcState.valRes = '';
        activeCalcState.activePart = 'valInput';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCapacidade8AnoKeydown === 'function') handleCapacidade8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'volume-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.shapes = ['Cubo', 'Paralelepípedo', 'Cilindro'];
        activeCalcState.shapeIdx = 0;
        activeCalcState.units = ['cm', 'dm', 'm'];
        activeCalcState.unitIdx = 0;
        
        activeCalcState.v1 = ''; 
        activeCalcState.v2 = ''; 
        activeCalcState.v3 = ''; 
        
        activeCalcState.ab_1 = '';
        activeCalcState.ab_2 = '';
        activeCalcState.ab_res = '';
        
        activeCalcState.v_ab = '';
        activeCalcState.v_h = '';
        activeCalcState.v_res = '';
        
        activeCalcState.activePart = 'v1';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleVolume8AnoKeydown === 'function') handleVolume8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'expressao') {
        activeCalcState.baseVal = '';
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'base';
        activeCalcState.lines = [];
        activeCalcState.expectedResult = null;
        activeCalcState.isMath = true;
	
	} else if (operator === 'solidos-3d') {
        		activeCalcState.baseVal = '';
        		activeCalcState.phase = 1;
        		activeCalcState.solids = ['Cubo', 'Cilindro', 'Esfera', 'Pirâmide', 'Cone', 'Paralelepípedo', 'Meia Esfera', 'Prisma Hexagonal', 'Prisma Triangular', 'Octaedro', 		'Dodecaedro', 	'Icosaedro', 'Toroide', 'Anel'];
        		activeCalcState.solidSelected = 0;
	} else if (operator === 'fracao') {
        activeCalcState.topVal = '';
        activeCalcState.bottomVal = '';
        activeCalcState.phase = 1;
        activeCalcState.activeRow = 'top'; // Usa activeRow para navegar entre cima/baixo na fase 1
        activeCalcState.activePart = 'top'; // CRUCIAL: define a parte que recebe foco!
        activeCalcState.fracModels = ['Círculo', 'Barra', 'Reta Numérica', 'Numérica'];
        activeCalcState.fracSelected = 0;

    } else if (operator === 'reta-decimal') {
        activeCalcState.phase = 1;
        activeCalcState.leftVal = '';
        activeCalcState.rightVal = '';
        activeCalcState.activePart = 'leftVal';
        activeCalcState.points = []; // Pontos salvos pelo aluno
        activeCalcState.currentPoint = null; // Ponto sendo marcado agora
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handleRetaDecimalKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'frac-mult-div') {
        activeCalcState.phase = 1;
        activeCalcState.f1Top = ''; activeCalcState.f1Bot = '';
        activeCalcState.f2Top = ''; activeCalcState.f2Bot = '';
        activeCalcState.op = '*'; 
        activeCalcState.activePart = 'f1Top';
        
        activeCalcState.p2T1 = ''; activeCalcState.p2T2 = '';
        activeCalcState.p2B1 = ''; activeCalcState.p2B2 = '';
        
        activeCalcState.resTop = ''; activeCalcState.resBot = '';
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handleFracMultDivKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'numero-misto') {
        activeCalcState.phase = 1;
        activeCalcState.intVal = ''; activeCalcState.topVal = ''; activeCalcState.botVal = '';
        activeCalcState.activePart = 'intVal';
        
        activeCalcState.p2Int = ''; activeCalcState.p2Bot1 = '';
        activeCalcState.p2Top = ''; activeCalcState.p2Bot2 = '';
        
        activeCalcState.resTop = ''; activeCalcState.resBot = '';
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handleMistoKeydown(e);
                }, true);
            }
        }, 50);
    
    } else if (operator === 'frac-add-sub') {
        activeCalcState.phase = 1;
        activeCalcState.f1Top = ''; activeCalcState.f1Bot = '';
        activeCalcState.f2Top = ''; activeCalcState.f2Bot = '';
        activeCalcState.op = '+'; 
        activeCalcState.activePart = 'f1Top';
        
        activeCalcState.wing1 = ''; activeCalcState.wing2 = ''; activeCalcState.newBot = '';
        activeCalcState.resTop = ''; activeCalcState.resBot = '';
        
        // Truque de isolamento
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handleFracAddSubKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'equiv') {
        activeCalcState.topVal = '';
        activeCalcState.bottomVal = '';
        activeCalcState.phase = 1;
        activeCalcState.activeRow = 'top';
        activeCalcState.activePart = 'top';
        activeCalcState.leftChain = []; 
        activeCalcState.rightChain = []; 
        
        // TRUQUE DE ISOLAMENTO: Captura o teclado só para esta função, ignorando o sistema global
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation(); // Impede que o sistema global feche a conta ao pressionar Enter
                    handleEquivKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'porcentagem') {
        activeCalcState.phase = 1;
        activeCalcState.method = 'tradicional';
        activeCalcState.percVal = '';
        activeCalcState.baseVal = '';
        activeCalcState.activePart = 'percVal';
        activeCalcState.p2Top = '';
        activeCalcState.res = '';
        activeCalcState.crossedZeros = { perc: [], base: [], bot: [] };
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handlePorcentagemKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'angulos') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.options = ['Agudo', 'Reto', 'Obtuso', 'Raso', 'Côncavo', 'Completo', 'Nulo'];
        activeCalcState.selectedIndex = 0;
        activeCalcState.activePart = 'baseVal';
        activeCalcState.isCorrect = null;

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handleAngulosKeydown(e);
                }, true);
            }
        }, 50);
    
    } else if (operator === 'retas-pos') {
        activeCalcState.phase = 1;
        activeCalcState.line1 = 'r';
        activeCalcState.line2 = 's';
        activeCalcState.activePart = 'line1';
        activeCalcState.relations = ['Paralelas', 'Perpendiculares', 'Concorrentes'];
        activeCalcState.relIdx = 0;
        activeCalcState.showProof = false;

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handleRetasPosKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'poligonos-triang') {
        activeCalcState.phase = 1;
        activeCalcState.mode = 'menu'; // 'menu', 'poly', 'tri'
        activeCalcState.menuIdx = 0;
        
        // Estado Polígonos
        activeCalcState.polySidesInput = '';
        activeCalcState.polyNameIdx = 0;
        activeCalcState.polyAnsSides = '';
        activeCalcState.polyAnsVerts = '';
        activeCalcState.polyPart = 'sidesInput'; // sidesInput, name, ansSides, ansVerts
        activeCalcState.polyNames = ['Triângulo', 'Quadrilátero', 'Pentágono', 'Hexágono', 'Heptágono', 'Octógono', 'Eneágono', 'Decágono'];
        
        // Estado Triângulos
        activeCalcState.triSelected = 0;
        activeCalcState.triSideIdx = 0;
        activeCalcState.triAngIdx = 0;
        activeCalcState.triPart = 'select'; // select, classSides, classAngles
        activeCalcState.triSideNames = ['Equilátero', 'Isósceles', 'Escaleno'];
        activeCalcState.triAngNames = ['Acutângulo', 'Retângulo', 'Obtusângulo'];
        activeCalcState.triData = [
            { s: 'Equilátero', a: 'Acutângulo', pts: '100,20 20,150 180,150' },
            { s: 'Isósceles', a: 'Retângulo', pts: '40,40 40,160 160,160', ret: true, rx: 40, ry: 140 },
            { s: 'Isósceles', a: 'Obtusângulo', pts: '100,40 20,150 180,150', obt: true }, // Falso obtuso visual, apenas representativo
            { s: 'Escaleno', a: 'Retângulo', pts: '40,20 40,160 180,160', ret: true, rx: 40, ry: 140 },
            { s: 'Escaleno', a: 'Obtusângulo', pts: '20,150 120,40 180,150', obt: true }
        ];
        // Corrige o visual do isósceles obtusângulo
        activeCalcState.triData[2].pts = '100,100 10,160 190,160';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handlePoligonosTriangKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'cartesiano') {
        activeCalcState.phase = 1;
        activeCalcState.pts = [{name: 'A', x: '', y: ''}];
        activeCalcState.fator = '1';
        activeCalcState.activePart = 'pt-0-x';
        activeCalcState.studentPts = [];
        activeCalcState.gridClicks = [];
        activeCalcState.targetPtIdx = 0;

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handleCartesianoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'cartesiano-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.pts = [{name: 'A', x: '', y: ''}];
        activeCalcState.reflOptions = ['Nenhuma', 'Eixo x', 'Eixo y', 'Origem'];
        activeCalcState.reflIdx = 0;
        activeCalcState.activePart = 'pt-0-x';
        activeCalcState.studentPts = [];
        activeCalcState.gridClicks = [];
        activeCalcState.targetPtIdx = 0;

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCartesiano7AnoKeydown === 'function') handleCartesiano7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'area-superficie') {
        activeCalcState.phase = 1;
        activeCalcState.shapes = ['Retângulo', 'Quadrado', 'Triângulo'];
        activeCalcState.shapeIdx = 0;
        activeCalcState.units = ['mm', 'cm', 'dm', 'm', 'km'];
        activeCalcState.unitIdx = 1; // Padrão: cm
        activeCalcState.bVal = '';
        activeCalcState.hVal = '';
        activeCalcState.activePart = 'shape';
        
        activeCalcState.f2B = '';
        activeCalcState.f2H = '';
        activeCalcState.f3Res = '';
        activeCalcState.f4Res = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handleAreaSuperficieKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'volume') {
        activeCalcState.phase = 1;
        activeCalcState.shapes = ['Cubo', 'Paralelepípedo', 'Cilindro', 'Esfera', 'Cone'];
        activeCalcState.shapeIdx = 0;
        activeCalcState.units = ['mm', 'cm', 'dm', 'm'];
        activeCalcState.unitIdx = 1;
        activeCalcState.v1 = ''; // a (Cubo/Para) ou r (Cil/Esf/Cone)
        activeCalcState.v2 = ''; // b (Para) ou h (Cil/Cone)
        activeCalcState.v3 = ''; // c (Para)
        activeCalcState.activePart = 'shape';
        
        activeCalcState.f2_1 = '';
        activeCalcState.f2_2 = '';
        activeCalcState.f2_3 = '';
        activeCalcState.f3Res = '';
        activeCalcState.f4Res = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handleVolumeKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'tempo-temp') {
        activeCalcState.phase = 1;
        activeCalcState.menuIdx = 0; // 0: Tempo, 1: Temperatura
        activeCalcState.mode = ''; 
        
        // Estado Tempo
        activeCalcState.tVal = '';
        activeCalcState.tUnits = ['h', 'min', 's'];
        activeCalcState.uFromIdx = 0;
        activeCalcState.uToIdx = 1;
        activeCalcState.tRes = '';

        // Estado Temperatura
        activeCalcState.tempMax = '';
        activeCalcState.tempMin = '';
        activeCalcState.amp = '';

        activeCalcState.activePart = 'menu';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handleTempoTempKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'massa-conversao' || operator === 'capacidade-conversao') {
        activeCalcState.phase = 1;
        activeCalcState.title = operator === 'massa-conversao' ? 'Conversão de Massa' : 'Conversão de Capacidade';
        activeCalcState.units = operator === 'massa-conversao' ? ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'] : ['kl', 'hl', 'dal', 'l', 'dl', 'cl', 'ml'];
        activeCalcState.baseVal = '';
        activeCalcState.uFromIdx = 0; // Padrão: kg
        activeCalcState.uToIdx = 3;   // Padrão: g
        activeCalcState.activePart = 'baseVal';
        activeCalcState.currentStr = '';
        activeCalcState.currentJumps = 0;
        activeCalcState.expectedJumps = 0;
        
        // Isolamento de eventos de teclado
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handleMassaConversaoKeydown(e);
                }, true);
            }
        }, 50);
     
    } else if (operator === 'perimetro') {
        activeCalcState.phase = 1;
        activeCalcState.shapes = ['Quadrado', 'Retângulo', 'Triângulo'];
        activeCalcState.shapeIdx = 0;
        activeCalcState.units = ['mm', 'cm', 'dm', 'm'];
        activeCalcState.unitFactors = [1, 10, 100, 1000];
        activeCalcState.targetUnitIdx = 1; // cm por padrão
        activeCalcState.sides = [{val: '', uIdx: 1}]; // Quadrado começa com 1 input
        activeCalcState.activePart = 'shape';
        activeCalcState.convAns = [];
        activeCalcState.sumAns = [];
        activeCalcState.finalAns = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    handlePerimetroKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'sequencias-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.parsedSeq = [];
        activeCalcState.expectedPattern = '';
        activeCalcState.patternAns = [];
        activeCalcState.expectedNext = [];
        activeCalcState.nextAns = ['', '', ''];
        activeCalcState.activePart = 'baseVal';
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleSeq7AnoKeydown === 'function') handleSeq7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'divisores-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.activePart = 'baseVal';
        activeCalcState.grid = null;
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleDivisores7AnoKeydown === 'function') handleDivisores7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'primes-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.activePart = 'baseVal';
        activeCalcState.correctSet = [];
        activeCalcState.answers = [];
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePrimes7AnoKeydown === 'function') handlePrimes7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'fatoracao-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.activePart = 'baseVal';
        activeCalcState.grid = null;
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFatoracao7AnoKeydown === 'function') handleFatoracao7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'mdc-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.activePart = 'baseVal';
        activeCalcState.grid = null;
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleMdc7AnoKeydown === 'function') handleMdc7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'mmc-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.activePart = 'baseVal';
        activeCalcState.grid = null;
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleMmc7AnoKeydown === 'function') handleMmc7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'reta-z-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.val1 = '';
        activeCalcState.val2 = '';
        activeCalcState.sign = '';
        activeCalcState.activePart = 'val1';
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRetaZ7AnoKeydown === 'function') handleRetaZ7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'modulo-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.ansMod = '';
        activeCalcState.ansOp = '';
        activeCalcState.activePart = 'baseVal';
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleModulo7AnoKeydown === 'function') handleModulo7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'algebrica-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.stepVal = '';
        activeCalcState.finalVal = '';
        activeCalcState.activePart = 'baseVal';
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAlgebrica7AnoKeydown === 'function') handleAlgebrica7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'potencia-z-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.expVal = '';
        activeCalcState.expansion = [];
        activeCalcState.finalAns = '';
        activeCalcState.activePart = 'baseVal';
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePotenciaZ7AnoKeydown === 'function') handlePotenciaZ7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'raiz-z-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.radVal = '';
        activeCalcState.proofVal = '';
        activeCalcState.ansVal = '';
        activeCalcState.activePart = 'radVal';
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRaizZ7AnoKeydown === 'function') handleRaizZ7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'simetria-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.types = ['Axial (Reflexão)', 'Central (Ponto)', 'Translação', 'Rotação (90°)'];
        activeCalcState.typeIdx = 0;
        activeCalcState.showLines = false;
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleSimetria7AnoKeydown === 'function') handleSimetria7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'ampliacao-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.wVal = '';
        activeCalcState.hVal = '';
        activeCalcState.kVal = '';
        activeCalcState.newW = '';
        activeCalcState.newH = '';
        activeCalcState.activePart = 'wVal';
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAmpliacao7AnoKeydown === 'function') handleAmpliacao7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'conceitos-reta-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.ansMod = '';
        activeCalcState.ansOp = '';
        activeCalcState.activePart = 'baseVal';
        activeCalcState.pendingClick = null;
        activeCalcState.isDone = false;
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleConceitosReta7AnoKeydown === 'function') handleConceitosReta7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'adicao-racionais-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.f1s = '+'; activeCalcState.f1t = ''; activeCalcState.f1b = '';
        activeCalcState.op = '+';
        activeCalcState.f2s = '+'; activeCalcState.f2t = ''; activeCalcState.f2b = '';
        
        activeCalcState.p2_s1 = ''; activeCalcState.p2_op = '';
        activeCalcState.p3_t1 = ''; activeCalcState.p3_b1 = '';
        activeCalcState.p3_t2 = ''; activeCalcState.p3_b2 = '';
        activeCalcState.res_s = '+'; activeCalcState.res_t = ''; activeCalcState.res_b = '';
        
        activeCalcState.activePart = 'f1t';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAdicaoRacionais7AnoKeydown === 'function') handleAdicaoRacionais7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'mult-div-racionais-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.f1s = '+'; activeCalcState.f1t = ''; activeCalcState.f1b = '';
        activeCalcState.op = '×'; // '×' ou '÷'
        activeCalcState.f2s = '+'; activeCalcState.f2t = ''; activeCalcState.f2b = '';
        
        activeCalcState.p2_s = '+';
        activeCalcState.p2_t1 = ''; activeCalcState.p2_b1 = '';
        activeCalcState.p2_t2 = ''; activeCalcState.p2_b2 = '';
        
        activeCalcState.res_t = ''; activeCalcState.res_b = '';
        
        activeCalcState.activePart = 'f1t';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleMultDivRacionais7AnoKeydown === 'function') handleMultDivRacionais7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'pot-raiz-racionais-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.mode = 'menu'; 
        
        // Estados Potência
        activeCalcState.pot_s = '+'; activeCalcState.pot_t = ''; activeCalcState.pot_b = ''; activeCalcState.pot_e = '';
        activeCalcState.pot_inv_s = '+'; activeCalcState.pot_inv_t = ''; activeCalcState.pot_inv_b = '';
        activeCalcState.pot_res_s = '+'; activeCalcState.pot_res_t = ''; activeCalcState.pot_res_b = '';
        
        // Estados Raiz
        activeCalcState.raiz_t = ''; activeCalcState.raiz_b = '';
        activeCalcState.raiz_res_t = ''; activeCalcState.raiz_res_b = '';
        
        activeCalcState.activePart = 'menu_pot';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePotRaizRacionais7AnoKeydown === 'function') handlePotRaizRacionais7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'medias-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.mode = 'menu'; 
        activeCalcState.activePart = 'menu_arit';
        
        activeCalcState.valuesInput = '';
        activeCalcState.weightsInput = '';
        activeCalcState.parsedValues = [];
        activeCalcState.parsedWeights = [];
        
        activeCalcState.sumTop = '';
        activeCalcState.sumBot = '';
        activeCalcState.finalAns = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleMedias7AnoKeydown === 'function') handleMedias7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'expr-algebricas-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseExpr = '';
        activeCalcState.varValues = '';
        activeCalcState.activePart = 'baseExpr';
        activeCalcState.substExpr = '';
        activeCalcState.steps = [''];
        activeCalcState.expectedResult = null;

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleExprAlgebricas7AnoKeydown === 'function') handleExprAlgebricas7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'igualdade-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.leftExpr = '';
        activeCalcState.rightExpr = '';
        activeCalcState.op = '+';
        activeCalcState.opVal = '';
        activeCalcState.ansLeft = '';
        activeCalcState.ansRight = '';
        activeCalcState.expectedRes = null;
        activeCalcState.activePart = 'leftExpr';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleIgualdade7AnoKeydown === 'function') handleIgualdade7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'eq1grau-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseEq = '';
        activeCalcState.varName = 'x';
        activeCalcState.steps = [''];
        activeCalcState.expectedRoot = null;
        activeCalcState.activePart = 'baseEq';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEq1Grau7AnoKeydown === 'function') handleEq1Grau7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'prob-eq-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.varName = 'x';
        activeCalcState.varDesc = '';
        activeCalcState.baseEq = '';
        activeCalcState.steps = [''];
        activeCalcState.finalAns = '';
        activeCalcState.expectedRoot = null;
        activeCalcState.activePart = 'varDesc';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProbEq7AnoKeydown === 'function') handleProbEq7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'classif-angulos-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.options = ['Agudo', 'Reto', 'Obtuso', 'Raso', 'Côncavo', 'Completo', 'Nulo'];
        activeCalcState.selectedIndex = 0;
        activeCalcState.activePart = 'baseVal';
        activeCalcState.isCorrect = null;

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleClassifAngulos7AnoKeydown === 'function') handleClassifAngulos7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'rel-angulos-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.relOptions = ['Complementar (Soma 90°)', 'Suplementar (Soma 180°)', 'O.P.V. (Opostos pelo Vértice)'];
        activeCalcState.relIdx = 0;
        activeCalcState.ansVal = '';
        activeCalcState.activePart = 'baseVal';
        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRelAngulos7AnoKeydown === 'function') handleRelAngulos7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'transversais-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.relOptions = ['Correspondentes', 'Alternos Internos', 'Alternos Externos', 'Colaterais Internos', 'Colaterais Externos'];
        activeCalcState.relIdx = 0;
        activeCalcState.ansVal = '';
        activeCalcState.activePart = 'baseVal';
        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTransversais7AnoKeydown === 'function') handleTransversais7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'triangulos-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.mode = 'menu'; // 'menu', 'existencia', 'angulos'
        activeCalcState.activePart = 'menu_existencia';
        
        // Estado Modo Lados (Existência)
        activeCalcState.sideA = '';
        activeCalcState.sideB = '';
        activeCalcState.sideC = '';
        activeCalcState.canExist = null;
        activeCalcState.userExistAns = '';
        
        // Estado Modo Ângulos (Soma 180º)
        activeCalcState.angA = '';
        activeCalcState.angB = '';
        activeCalcState.angCAns = '';
        activeCalcState.expectedAngC = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTriangulos7AnoKeydown === 'function') handleTriangulos7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'poligonos-reg-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.sidesN = '';
        activeCalcState.polyNames = ['Triângulo Equilátero', 'Quadrado', 'Pentágono Regular', 'Hexágono Regular', 'Heptágono Regular', 'Octógono Regular', 'Eneágono Regular', 'Decágono Regular', 'Undecágono Regular', 'Dodecágono Regular'];
        activeCalcState.polyName = '';
        activeCalcState.ansSi = '';
        activeCalcState.ansAi = '';
        activeCalcState.ansAe = '';
        activeCalcState.expectedSi = '';
        activeCalcState.expectedAi = '';
        activeCalcState.expectedAe = '';
        activeCalcState.activePart = 'sidesN';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePoligonosReg7AnoKeydown === 'function') handlePoligonosReg7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'circunferencia-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.rVal = '';
        activeCalcState.piVal = '3,14';
        activeCalcState.ans2 = '';
        activeCalcState.ansPi = '';
        activeCalcState.ansR = '';
        activeCalcState.ansFinal = '';
        activeCalcState.activePart = 'rVal';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCircunferencia7AnoKeydown === 'function') handleCircunferencia7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'construcoes-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.constTypes = ['Mediatriz', 'Bissetriz', 'Triângulo (LLL)'];
        activeCalcState.typeIdx = 0;
        activeCalcState.val1 = '';
        activeCalcState.val2 = '';
        activeCalcState.val3 = '';
        activeCalcState.errorMsg = '';
        activeCalcState.activePart = 'type';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleConstrucoes7AnoKeydown === 'function') handleConstrucoes7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'raiz-eq-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.eq = '';
        activeCalcState.uni = '';
        activeCalcState.tests = [];
        activeCalcState.expected = [];
        activeCalcState.roots = [];
        activeCalcState.solSetAns = '';
        activeCalcState.activePart = 'eq';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRaizEq7AnoKeydown === 'function') handleRaizEq7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'razao-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.valTop = '';
        activeCalcState.valBot = '';
        activeCalcState.valDec = '';
        activeCalcState.valPerc = '';
        activeCalcState.activePart = 'valTop';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRazao7AnoKeydown === 'function') handleRazao7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'proporcao-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.aVal = '';
        activeCalcState.bVal = '';
        activeCalcState.cVal = '';
        activeCalcState.dVal = '';
        activeCalcState.multExtremos = '';
        activeCalcState.multMeios = '';
        activeCalcState.isProporcao = '';
        activeCalcState.activePart = 'aVal';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProporcao7AnoKeydown === 'function') handleProporcao7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'regra3-simples-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.title1 = '';
        activeCalcState.title2 = '';
        activeCalcState.valA = '';
        activeCalcState.valB = '';
        activeCalcState.valC = '';
        activeCalcState.valX = 'x';
        activeCalcState.relType = 'DP'; // DP (Diretamente) ou IP (Inversamente)
        
        activeCalcState.eqCoef = '';
        activeCalcState.eqF1 = '';
        activeCalcState.eqF2 = '';
        activeCalcState.divTop = '';
        activeCalcState.divBot = '';
        activeCalcState.finalAns = '';
        
        activeCalcState.activePart = 'title1';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRegra3Simples7AnoKeydown === 'function') handleRegra3Simples7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'regra3-comp-7ano') {
        activeCalcState.phase = 1;
        // Inicia com 3 grandezas por defeito, mas o array é dinâmico
        activeCalcState.cols = [
            { title: '', v1: '', v2: '', rel: 'DP' },
            { title: '', v1: '', v2: '', rel: 'DP' },
            { title: '', v1: '', v2: '', rel: 'DP' }
        ];
        activeCalcState.xColIdx = -1;
        activeCalcState.xRowIdx = -1;
        
        activeCalcState.eqRightTop = '';
        activeCalcState.eqRightBot = '';
        activeCalcState.finalAns = '';
        
        activeCalcState.activePart = 'col-0-title';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRegra3Comp7AnoKeydown === 'function') handleRegra3Comp7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'porcentagem-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.mode = 'menu'; // 'taxa' ou 'variacao'
        activeCalcState.activePart = 'menu_taxa';
        
        activeCalcState.val1 = '';
        activeCalcState.val2 = '';
        activeCalcState.isIncrease = true; // true = Aumento, false = Desconto
        
        activeCalcState.decVal = '';
        activeCalcState.percVal = '';
        activeCalcState.varVal = '';
        activeCalcState.finalVal = '';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePorcentagem7AnoKeydown === 'function') handlePorcentagem7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'probabilidade-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.nE = '';
        activeCalcState.nS = '';
        activeCalcState.fracTop = '';
        activeCalcState.fracBot = '';
        activeCalcState.decVal = '';
        activeCalcState.percVal = '';
        activeCalcState.activePart = 'nE';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProbabilidade7AnoKeydown === 'function') handleProbabilidade7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'estatistica-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.catsInput = '';
        activeCalcState.valsInput = '';
        activeCalcState.parsedCats = [];
        activeCalcState.parsedVals = [];
        activeCalcState.totalAns = '';
        activeCalcState.percAns = [];
        activeCalcState.activePart = 'catsInput';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEstatistica7AnoKeydown === 'function') handleEstatistica7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'congruencia-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.caseIdx = 0;
        
        activeCalcState.val1 = '';
        activeCalcState.val2 = '';
        activeCalcState.val3 = '';
        activeCalcState.activePart = 'menuCase';
        
        activeCalcState.cases = [
            { id: 'LLL', name: 'LLL (Lado-Lado-Lado)', hints: ['Lado 1', 'Lado 2', 'Lado 3'], vals: ['6', '8', '10'], units: ['cm', 'cm', 'cm'] },
            { id: 'LAL', name: 'LAL (Lado-Ângulo-Lado)', hints: ['Lado', 'Ângulo', 'Lado'], vals: ['7', '45', '9'], units: ['cm', 'º', 'cm'] },
            { id: 'ALA', name: 'ALA (Ângulo-Lado-Ângulo)', hints: ['Ângulo', 'Lado', 'Ângulo'], vals: ['30', '12', '60'], units: ['º', 'cm', 'º'] },
            { id: 'LAAo', name: 'LAAo (Lado-Ângulo-Âng. Oposto)', hints: ['Lado', 'Âng. Adj.', 'Âng. Oposto'], vals: ['15', '50', '80'], units: ['cm', 'º', 'º'] }
        ];

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCongruencia8AnoKeydown === 'function') handleCongruencia8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'cevianas-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.cevIdx = 0;
        activeCalcState.ansIdx = -1;
        activeCalcState.activePart = 'menuCev';
        
        activeCalcState.cevData = [
            { name: 'Altura', q: 'O que define a Altura relativa a um lado?', opts: ['Divide o ângulo ao meio', 'Forma 90º com o lado oposto', 'Liga o vértice ao ponto médio'], right: 1, p: 'Ortocentro' },
            { name: 'Mediana', q: 'A Mediana é o segmento que liga um vértice...', opts: ['Ao ponto médio do lado oposto', 'De forma perpendicular ao lado oposto', 'Dividindo o triângulo em 3 partes'], right: 0, p: 'Baricentro (Centro de Gravidade)' },
            { name: 'Bissetriz Interna', q: 'A Bissetriz Interna tem como função principal...', opts: ['Dividir a área do triângulo', 'Formar 90º com a base', 'Dividir o ângulo interno em 2 iguais'], right: 2, p: 'Incentro (Centro da Circunf. Inscrita)' },
            { name: 'Mediatriz', q: 'A Mediatriz de um lado do triângulo é uma reta que...', opts: ['Passa pelo vértice oposto', 'É perpendicular ao lado no seu ponto médio', 'Une dois pontos médios'], right: 1, p: 'Circuncentro (Centro da Circunf. Circunscrita)' }
        ];

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCevianas8AnoKeydown === 'function') handleCevianas8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'triangulos-elem-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.ang1 = '';
        activeCalcState.ang2 = '';
        activeCalcState.ang3 = '';
        activeCalcState.expectedAng3 = '';
        
        activeCalcState.sideOptions = ['Equilátero', 'Isósceles', 'Escaleno'];
        activeCalcState.angOptions = ['Acutângulo', 'Retângulo', 'Obtusângulo'];
        
        activeCalcState.sideIdx = 0;
        activeCalcState.angIdx = 0;
        
        activeCalcState.expectedSideIdx = -1;
        activeCalcState.expectedAngIdx = -1;
        
        activeCalcState.isValid = true;
        activeCalcState.activePart = 'ang1';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTriangulosElem8AnoKeydown === 'function') handleTriangulosElem8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'tipos-angulos-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.relOptions = ['Complementares (Soma 90°)', 'Suplementares (Soma 180°)', 'Opostos Pelo Vértice (O.P.V.)'];
        activeCalcState.relIdx = 0;
        activeCalcState.ang1 = '';
        activeCalcState.ansAng2 = '';
        activeCalcState.expectedAng2 = '';
        activeCalcState.activePart = 'menu';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTiposAngulos8AnoKeydown === 'function') handleTiposAngulos8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'exp-frac-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.bVal = '';
        activeCalcState.mVal = '';
        activeCalcState.nVal = '';
        
        activeCalcState.ansIdx = '';
        activeCalcState.ansBase = '';
        activeCalcState.ansExp = '';
        
        activeCalcState.ansInner = '';
        activeCalcState.ansFinal = '';
        
        activeCalcState.isNumeric = false;
        activeCalcState.isExact = false;
        
        activeCalcState.activePart = 'bVal';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleExpFrac8AnoKeydown === 'function') handleExpFrac8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'raiz-enesima-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.idxVal = '';
        activeCalcState.radVal = '';
        activeCalcState.ansVal = '';
        
        activeCalcState.expectedAns = '';
        activeCalcState.isReal = true;
        activeCalcState.isExact = true;
        
        activeCalcState.activePart = 'idxVal';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRaizEnesima8AnoKeydown === 'function') handleRaizEnesima8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'raiz-quadrada-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.radVal = '';
        
        // Se for exato
        activeCalcState.exactAns = '';
        
        // Se for aproximado (Enquadramento)
        activeCalcState.lowerRoot = '';
        activeCalcState.upperRoot = '';
        activeCalcState.approxAns = '';
        
        activeCalcState.activePart = 'radVal';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRaizQuadrada8AnoKeydown === 'function') handleRaizQuadrada8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'quad-perfeitos-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.areaVal = '';
        activeCalcState.isPerfAns = '';
        activeCalcState.sideAns1 = '';
        activeCalcState.sideAns2 = '';
        
        activeCalcState.expectedIsPerf = null;
        activeCalcState.expectedSide = null;
        
        activeCalcState.activePart = 'areaVal';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleQuadPerfeitos8AnoKeydown === 'function') handleQuadPerfeitos8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'notacao-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.rawNum = '';
        activeCalcState.coeff = '';
        activeCalcState.exp = '';
        
        activeCalcState.expectedCoeff = '';
        activeCalcState.expectedExp = '';
        
        activeCalcState.activePart = 'rawNum';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleNotacao8AnoKeydown === 'function') handleNotacao8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'prop-pot-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.props = ['Multiplicação (Mesma Base)', 'Divisão (Mesma Base)', 'Potência de Potência'];
        activeCalcState.propIdx = 0;
        
        activeCalcState.bVal = '';
        activeCalcState.e1Val = '';
        activeCalcState.e2Val = '';
        
        activeCalcState.stepExp = '';
        activeCalcState.finalExp = '';
        
        activeCalcState.activePart = 'menu';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePropPot8AnoKeydown === 'function') handlePropPot8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'potencia-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseType = 'int'; // 'int' ou 'frac'
        activeCalcState.bSign = '+';
        activeCalcState.bTop = '';
        activeCalcState.bBot = '';
        activeCalcState.expVal = '';
        
        activeCalcState.invSign = '+';
        activeCalcState.invTop = '';
        activeCalcState.invBot = '';
        
        activeCalcState.expAns = []; // Array para as parcelas de expansão
        
        activeCalcState.resSign = '+';
        activeCalcState.resTop = '';
        activeCalcState.resBot = '';
        
        activeCalcState.activePart = 'bTop';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePotencia8AnoKeydown === 'function') handlePotencia8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'juros-simples-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.cVal = '';
        activeCalcState.iVal = '';
        activeCalcState.tVal = '';
        
        activeCalcState.p2C = '';
        activeCalcState.p2I = '';
        activeCalcState.p2T = '';
        
        activeCalcState.p3J = '';
        
        activeCalcState.p4C = '';
        activeCalcState.p4J = '';
        activeCalcState.p4M = '';
        
        activeCalcState.activePart = 'cVal';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleJurosSimples8AnoKeydown === 'function') handleJurosSimples8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'porcentagem-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.mode = 'aumento'; // 'aumento', 'desconto', 'taxa'
        activeCalcState.valIni = '';
        activeCalcState.valPerc = '';
        activeCalcState.newPerc = '';
        activeCalcState.fator = '';
        activeCalcState.valFinal = '';
        activeCalcState.activePart = 'valIni';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePorcentagem8AnoKeydown === 'function') handlePorcentagem8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'dizima-composta-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseInt = '';
        activeCalcState.nonPeriod = '';
        activeCalcState.period = '';
        activeCalcState.numSub1 = '';
        activeCalcState.numSub2 = '';
        activeCalcState.den = '';
        activeCalcState.resNum = '';
        activeCalcState.resDen = '';
        activeCalcState.simpNum = '';
        activeCalcState.simpDen = '';
        activeCalcState.activePart = 'baseInt';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleDizimaComposta8AnoKeydown === 'function') handleDizimaComposta8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'reais-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.numStr = '';
        activeCalcState.baseSet = 'N'; // Pode ser N, Z, Q, I
        activeCalcState.userSets = { N: false, Z: false, Q: false, I: false, R: false };
        activeCalcState.activePart = 'numStr';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleReais8AnoKeydown === 'function') handleReais8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'dizima-simples-8ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseInt = '';
        activeCalcState.period = '';
        activeCalcState.numSub1 = '';
        activeCalcState.numSub2 = '';
        activeCalcState.den = '';
        activeCalcState.resNum = '';
        activeCalcState.resDen = '';
        activeCalcState.simpNum = '';
        activeCalcState.simpDen = '';
        activeCalcState.activePart = 'baseInt';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleDizimaSimples8AnoKeydown === 'function') handleDizimaSimples8AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'area-ret-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.shape = 'Retângulo'; // 'Quadrado' ou 'Retângulo'
        activeCalcState.units = ['mm', 'cm', 'dm', 'm', 'km'];
        activeCalcState.unitIdx = 1; // cm padrão
        activeCalcState.bVal = '';
        activeCalcState.hVal = '';
        
        activeCalcState.f2B = '';
        activeCalcState.f2H = '';
        activeCalcState.f3Res = '';
        
        activeCalcState.activePart = 'bVal';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAreaRet7AnoKeydown === 'function') handleAreaRet7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'area-polig-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.shape = 'Paralelogramo'; // Paralelogramo, Triângulo, Trapézio
        activeCalcState.units = ['mm', 'cm', 'dm', 'm', 'km'];
        activeCalcState.unitIdx = 1;
        activeCalcState.BVal = ''; // Base maior (Trapézio)
        activeCalcState.bVal = ''; // Base (ou base menor)
        activeCalcState.hVal = ''; // Altura
        
        activeCalcState.f2B = '';
        activeCalcState.f2b = '';
        activeCalcState.f2H = '';
        activeCalcState.f3Res = '';
        activeCalcState.f4Res = '';
        
        activeCalcState.activePart = 'shape';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAreaPolig7AnoKeydown === 'function') handleAreaPolig7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'volume-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.shape = 'Bloco Retangular'; // 'Cubo' ou 'Bloco Retangular'
        activeCalcState.units = ['mm', 'cm', 'dm', 'm', 'km'];
        activeCalcState.unitIdx = 1; // cm
        activeCalcState.cVal = ''; // Comprimento
        activeCalcState.lVal = ''; // Largura
        activeCalcState.hVal = ''; // Altura
        
        activeCalcState.f2C = '';
        activeCalcState.f2L = '';
        activeCalcState.f2H = '';
        activeCalcState.f3Ab = '';
        activeCalcState.f4Res = '';
        
        activeCalcState.activePart = 'cVal';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleVolume7AnoKeydown === 'function') handleVolume7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'unid-volume-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.units = ['km³', 'hm³', 'dam³', 'm³', 'dm³', 'cm³', 'mm³'];
        activeCalcState.uFromIdx = 3; // Padrão: m³
        activeCalcState.uToIdx = 5;   // Padrão: cm³
        
        activeCalcState.baseVal = '';
        activeCalcState.opVal = ''; // '×' ou '÷'
        activeCalcState.factorVal = ''; // 1000, 1000000, etc.
        activeCalcState.finalVal = '';
        
        activeCalcState.activePart = 'baseVal';

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleUnidVolume7AnoKeydown === 'function') handleUnidVolume7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'multiplos-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.answers = ['', '', '', '', '', '', '', '', '', ''];
        activeCalcState.activePart = 'baseVal';
        
        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleMultiplos7AnoKeydown === 'function') handleMultiplos7AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'criterios-7ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseVal = '';
        activeCalcState.activePart = 'baseVal';
        activeCalcState.ans = {
            '2_1': '', '2_2': '',
            '3_1': '', '3_2': '',
            '5_1': '', '5_2': '',
            '9_1': '', '9_2': '',
            '10_1': '', '10_2': ''
        };
        activeCalcState.exp = {};

        setTimeout(() => {
            if(activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCriterios7AnoKeydown === 'function') handleCriterios7AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'pi-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.diamVal = '10'; // Diâmetro inicial padrão (cm)
        activeCalcState.activePart = 'diamVal';
        activeCalcState.in_voltas = ''; // Quantas vezes cabe o diâmetro (esperado: 3)
        activeCalcState.in_razao = '';  // Razão C / d (esperado: 3,14)
        activeCalcState.natChoice = 'I'; // 'Q' (Racional) ou 'I' (Irracional)

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePi9AnoKeydown === 'function') handlePi9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'op-reais-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.t1 = '3';
        activeCalcState.op = '+';
        activeCalcState.t2 = '√2';
        activeCalcState.activePart = 't1';
        activeCalcState.app1 = '';
        activeCalcState.app2 = '';
        activeCalcState.calcRes = '';
        activeCalcState.userSet = 'I'; // 'Q' (Racional) ou 'I' (Irracional)
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { t1: '3', op: '+', t2: '√2', desc: '3 + √2' },
            { t1: '5√2', op: '-', t2: '2√2', desc: '5√2 - 2√2' },
            { t1: '2', op: '×', t2: 'π', desc: '2 × π' },
            { t1: '√8', op: '×', t2: '√2', desc: '√8 × √2' },
            { t1: '4,5', op: '-', t2: '1,5', desc: '4,5 - 1,5' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleOpReais9AnoKeydown === 'function') handleOpReais9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'prop-pot-9ano') {
        activeCalcState.phase = 2; // Inicia imediatamente no setup ativo
        activeCalcState.propIdx = 0;
        activeCalcState.props = [
            { id: 'mult_base', name: 'Multiplicação de mesma base', rule: 'aᵐ · aⁿ = aᵐ⁺ⁿ' },
            { id: 'div_base', name: 'Divisão de mesma base', rule: 'aᵐ ÷ aⁿ = aᵐ⁻ⁿ' },
            { id: 'pot_pot', name: 'Potência de potência', rule: '(aᵐ)ⁿ = aᵐˑⁿ' },
            { id: 'pot_prod', name: 'Potência de um produto', rule: '(a · b)ⁿ = aⁿ · bⁿ' },
            { id: 'pot_quoc', name: 'Potência de um quociente', rule: '(a ÷ b)ⁿ = aⁿ ÷ bⁿ' }
        ];

        // Termos configuráveis
        activeCalcState.b1 = '2';
        activeCalcState.b2 = 'b';
        activeCalcState.e1 = '3';
        activeCalcState.e2 = '2';
        activeCalcState.eExt = '3';

        // Respostas das etapas intermediária e final
        activeCalcState.stepExp = '';
        activeCalcState.finalExp = '';
        activeCalcState.distExp1 = '';
        activeCalcState.distExp2 = '';
        activeCalcState.activePart = 'b1';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePropPot9AnoKeydown === 'function') handlePropPot9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'pot-int-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.baseType = 'int'; // 'int' ou 'frac'
        activeCalcState.bSign = '+';
        activeCalcState.bTop = '';
        activeCalcState.bBot = '';
        activeCalcState.expVal = '-'; // Força início negativo

        activeCalcState.invSign = '+';
        activeCalcState.invTop = '';
        activeCalcState.invBot = '';
        activeCalcState.invExp = '';

        activeCalcState.resSign = '+';
        activeCalcState.resTop = '';
        activeCalcState.resBot = '';

        activeCalcState.activePart = 'bTop';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePotInt9AnoKeydown === 'function') handlePotInt9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'notacao-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'conversao'; // 'conversao' ou 'operacoes'
        activeCalcState.activePart = 'rawNum';

        // Estado Aba 1: Conversão e Ordem de Grandeza
        activeCalcState.rawNum = '4500000';
        activeCalcState.coeff = '';
        activeCalcState.exp = '';
        activeCalcState.ogExp = '';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { label: '4.500.000', val: '4500000' },
            { label: '0,00025', val: '0,00025' },
            { label: 'Vel. Luz (300.000.000)', val: '300000000' },
            { label: 'Raio Átomo (0,0000000001)', val: '0,0000000001' }
        ];

        // Estado Aba 2: Operações em Notação Científica
        activeCalcState.opType = '×';
        activeCalcState.op_a1 = '3';
        activeCalcState.op_e1 = '4';
        activeCalcState.op_a2 = '2';
        activeCalcState.op_e2 = '5';
        activeCalcState.calc_coef = '';
        activeCalcState.calc_exp = '';
        activeCalcState.adj_coef = '';
        activeCalcState.adj_exp = '';
        activeCalcState.opPresetIdx = 0;
        activeCalcState.opPresets = [
            { desc: '(3×10⁴) × (2×10⁵)', a1: '3', e1: '4', op: '×', a2: '2', e2: '5' },
            { desc: '(5×10³) × (4×10²)', a1: '5', e1: '3', op: '×', a2: '4', e2: '2' },
            { desc: '(8×10⁷) ÷ (2×10³)', a1: '8', e1: '7', op: '÷', a2: '2', e2: '3' },
            { desc: '(2×10⁶) ÷ (5×10²)', a1: '2', e1: '6', op: '÷', a2: '5', e2: '2' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleNotacao9AnoKeydown === 'function') handleNotacao9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'raiz-n-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.nVal = '3';
        activeCalcState.aVal = '64';
        activeCalcState.activePart = 'nVal';
        activeCalcState.ansB = '';
        activeCalcState.ansRoot = '';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { n: '3', a: '64', label: '∛64' },
            { n: '4', a: '81', label: '⁴√81' },
            { n: '5', a: '-32', label: '⁵√(-32)' },
            { n: '4', a: '-16', label: '⁴√(-16) (∉ℝ)' },
            { n: '3', a: '-125', label: '∛(-125)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRaizN9AnoKeydown === 'function') handleRaizN9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'prop-rad-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.propIdx = 0;
        activeCalcState.props = [
            { id: 'simplifica', name: '1. Cancelamento / Simplificação', rule: 'ⁿ√(aᵐ) = ⁿᐟᵖ√(aᵐᐟᵖ)' },
            { id: 'produto', name: '2. Radical de um Produto', rule: 'ⁿ√(a · b) = ⁿ√a · ⁿ√b' },
            { id: 'quociente', name: '3. Radical de um Quociente', rule: 'ⁿ√(a / b) = ⁿ√a / ⁿ√b' },
            { id: 'potencia', name: '4. Potência de um Radical', rule: '(ⁿ√a)ᵐ = ⁿ√(aᵐ)' },
            { id: 'rad_rad', name: '5. Radical de um Radical', rule: 'ᵐ√(ⁿ√a) = ᵐᐧⁿ√a' }
        ];

        // Valores configuráveis
        activeCalcState.nVal = '6';
        activeCalcState.mVal = '4';
        activeCalcState.aVal = '2';
        activeCalcState.bVal = '5';

        // Entradas de resposta
        activeCalcState.ansIdx1 = '';
        activeCalcState.ansRad1 = '';
        activeCalcState.ansExp1 = '';
        activeCalcState.ansIdx2 = '';
        activeCalcState.ansRad2 = '';
        activeCalcState.ansCalc = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            // Presets Prop 1
            [
                { n: '5', a: '3', m: '5', label: '⁵√(3⁵) [Cancela]' },
                { n: '6', a: '2', m: '4', label: '⁶√(2⁴) [÷ 2]' },
                { n: '8', a: '5', m: '6', label: '⁸√(5⁶) [÷ 2]' },
                { n: '10', a: '7', m: '5', label: '¹⁰√(7⁵) [÷ 5]' }
            ],
            // Presets Prop 2
            [
                { n: '3', a: '2', b: '5', label: '∛(2 · 5)' },
                { n: '2', a: '4', b: '9', label: '√(4 · 9) [Exato]' },
                { n: '4', a: 'x', b: 'y', label: '⁴√(x · y)' }
            ],
            // Presets Prop 3
            [
                { n: '2', a: '9', b: '16', label: '√(9 / 16) [Exato]' },
                { n: '3', a: '5', b: '8', label: '∛(5 / 8)' },
                { n: '5', a: 'a', b: 'b', label: '⁵√(a / b)' }
            ],
            // Presets Prop 4
            [
                { n: '5', a: '2', m: '3', label: '(⁵√2)³' },
                { n: '3', a: '4', m: '2', label: '(∛4)²' },
                { n: '2', a: 'x', m: '3', label: '(√x)³' }
            ],
            // Presets Prop 5
            [
                { m: '3', n: '2', a: '5', label: '∛(√5)' },
                { m: '2', n: '4', a: '3', label: '√(⁴√3)' },
                { m: '3', n: '3', a: 'x', label: '∛(∛x)' }
            ]
        ];

        activeCalcState.activePart = 'nVal';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePropRad9AnoKeydown === 'function') handlePropRad9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'simp-rad-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.idxVal = '2';
        activeCalcState.radVal = '72';
        activeCalcState.activePart = 'radVal';
        activeCalcState.ansOut = '';
        activeCalcState.ansIn = '';
        activeCalcState.ansFinalOut = '';
        activeCalcState.ansFinalIn = '';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { n: '2', a: '72', label: '√72 = 6√2' },
            { n: '2', a: '50', label: '√50 = 5√2' },
            { n: '2', a: '180', label: '√180 = 6√5' },
            { n: '3', a: '250', label: '∛250 = 5∛2' },
            { n: '4', a: '48', label: '⁴√48 = 2⁴√3' },
            { n: '2', a: '12', label: '√12 = 2√3' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleSimpRad9AnoKeydown === 'function') handleSimpRad9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'fator-ext-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.kVal = '2';
        activeCalcState.nVal = '2';
        activeCalcState.aVal = '5';
        activeCalcState.activePart = 'kVal';
        activeCalcState.inK = '';
        activeCalcState.inExp = '';
        activeCalcState.inA = '';
        activeCalcState.finalRad = '';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { k: '2', n: '2', a: '5', label: '2√5 = √20' },
            { k: '3', n: '3', a: '2', label: '3∛2 = ∛54' },
            { k: '5', n: '2', a: '2', label: '5√2 = √50' },
            { k: '2', n: '4', a: '3', label: '2⁴√3 = ⁴√48' },
            { k: 'x', n: '3', a: 'y', label: 'x∛y = ∛(x³y)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFatorExt9AnoKeydown === 'function') handleFatorExt9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'adic-rad-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.rawInput = '5√2 + 3√2';
        activeCalcState.activePart = 'rawInput';
        activeCalcState.stepSimp = '';
        activeCalcState.stepCoefs = '';
        activeCalcState.finalCoef = '';
        activeCalcState.finalRad = '';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { expr: '5√2 + 3√2', label: '5√2 + 3√2 (Direta)' },
            { expr: '7∛5 - 2∛5', label: '7∛5 - 2∛5 (Subtração)' },
            { expr: '√50 + √18', label: '√50 + √18 (Requer Simplificação)' },
            { expr: '2√12 + 3√27', label: '2√12 + 3√27 (Fatores e Raízes)' },
            { expr: '√20 - √45', label: '√20 - √45 (Resultado Negativo)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAdicRad9AnoKeydown === 'function') handleAdicRad9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'mult-mesmo-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.op = '×'; // '×' ou '÷'
        activeCalcState.k1 = '1';
        activeCalcState.k2 = '1';
        activeCalcState.nVal = '2';
        activeCalcState.a1 = '3';
        activeCalcState.a2 = '12';
        activeCalcState.activePart = 'a1';

        activeCalcState.stepCoef = '';
        activeCalcState.stepRad = '';
        activeCalcState.finalAns = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { k1: '1', n: '2', a1: '3', op: '×', k2: '1', a2: '12', label: '√3 · √12 = 6' },
            { k1: '2', n: '3', a1: '4', op: '×', k2: '3', a2: '2', label: '2∛4 · 3∛2 = 12' },
            { k1: '1', n: '2', a1: '20', op: '÷', k2: '1', a2: '5', label: '√20 ÷ √5 = 2' },
            { k1: '6', n: '3', a1: '40', op: '÷', k2: '2', a2: '5', label: '6∛40 ÷ 2∛5 = 6' },
            { k1: '1', n: '2', a1: '5', op: '×', k2: '1', a2: '3', label: '√5 · √3 = √15' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleMultMesmo9AnoKeydown === 'function') handleMultMesmo9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'red-rad-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.n1 = '2';
        activeCalcState.a1 = '2';
        activeCalcState.m1 = '1';
        activeCalcState.n2 = '3';
        activeCalcState.a2 = '5';
        activeCalcState.m2 = '1';
        activeCalcState.activePart = 'n1';

        activeCalcState.ansN = '';
        activeCalcState.ansP1 = '';
        activeCalcState.ansP2 = '';
        activeCalcState.ansE1 = '';
        activeCalcState.ansE2 = '';
        activeCalcState.ansVal1 = '';
        activeCalcState.ansVal2 = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { n1: '2', a1: '2', m1: '1', n2: '3', a2: '5', m2: '1', label: '√2 e ∛5' },
            { n1: '3', a1: 'a', m1: '2', n2: '4', a2: 'b', m2: '3', label: '∛(a²) e ⁴√(b³)' },
            { n1: '4', a1: '3', m1: '1', n2: '6', a2: '2', m2: '5', label: '⁴√3 e ⁶√(2⁵)' },
            { n1: '3', a1: '7', m1: '1', n2: '5', a2: '4', m2: '2', label: '∛7 e ⁵√(4²)' },
            { n1: '2', a1: '3', m1: '1', n2: '4', a2: '5', m2: '1', label: '√3 e ⁴√5' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRedRad9AnoKeydown === 'function') handleRedRad9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'mult-dif-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.op = '×'; // '×' ou '÷'
        activeCalcState.n1 = '2';
        activeCalcState.a1 = '2';
        activeCalcState.m1 = '1';
        activeCalcState.n2 = '3';
        activeCalcState.a2 = '2';
        activeCalcState.m2 = '1';
        activeCalcState.activePart = 'n1';

        activeCalcState.ansN = '';
        activeCalcState.ansE1 = '';
        activeCalcState.ansE2 = '';
        activeCalcState.ansUnifRad = '';
        activeCalcState.ansExtOut = '';
        activeCalcState.ansExtIn = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { n1: '2', a1: '2', m1: '1', op: '×', n2: '3', a2: '2', m2: '1', label: '√2 · ∛2 = ⁶√32' },
            { n1: '3', a1: '4', m1: '1', op: '×', n2: '2', a2: '2', m2: '1', label: '∛4 · √2 = 2⁶√2' },
            { n1: '3', a1: '16', m1: '1', op: '÷', n2: '2', a2: '2', m2: '1', label: '∛16 ÷ √2 = ⁶√32' },
            { n1: '2', a1: '3', m1: '1', op: '×', n2: '3', a2: '2', m2: '1', label: '√3 · ∛2 = ⁶√72' },
            { n1: '4', a1: 'a', m1: '3', op: '×', n2: '6', a2: 'a', m2: '5', label: '⁴√(a³) · ⁶√(a⁵) = a¹²√(a⁷)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleMultDif9AnoKeydown === 'function') handleMultDif9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'pot-rad-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.kVal = '1';
        activeCalcState.nVal = '2';
        activeCalcState.aVal = '3';
        activeCalcState.mVal = '1';
        activeCalcState.pVal = '3';
        activeCalcState.activePart = 'aVal';

        activeCalcState.stepK = '';
        activeCalcState.stepExp = '';
        activeCalcState.finalK = '';
        activeCalcState.finalN = '';
        activeCalcState.finalA = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { k: '1', n: '2', a: '3', m: '1', p: '3', label: '(√3)³ = 3√3' },
            { k: '2', n: '2', a: '3', m: '1', p: '3', label: '(2√3)³ = 24√3' },
            { k: '1', n: '5', a: '2', m: '1', p: '2', label: '(⁵√2)² = ⁵√4' },
            { k: '1', n: '6', a: '5', m: '1', p: '4', label: '(⁶√5)⁴ = ∛25' },
            { k: '1', n: '2', a: '7', m: '1', p: '2', label: '(√7)² = 7' },
            { k: '1', n: '3', a: 'x', m: '1', p: '2', label: '(∛x)² = ∛(x²)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePotRad9AnoKeydown === 'function') handlePotRad9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'racionaliza-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'simples'; // 'simples' ou 'conjugado'
        activeCalcState.activePart = 'numA';

        // Caso 1: Radical no Denominador (a / ⁿ√bᵐ)
        activeCalcState.numA = '2';
        activeCalcState.denN = '2';
        activeCalcState.denB = '3';
        activeCalcState.denM = '1';
        activeCalcState.frExp = '';
        activeCalcState.resNumK = '';
        activeCalcState.resNumRad = '';
        activeCalcState.resDen = '';
        activeCalcState.simpNumK = '';
        activeCalcState.simpDen = '';

        // Caso 2: Conjugado (a / (√b ± √c))
        activeCalcState.cNumA = '1';
        activeCalcState.cRadB = '5';
        activeCalcState.cOp = '-';
        activeCalcState.cRadC = '2';
        activeCalcState.cIsCRad = true;
        activeCalcState.conjOp = '';
        activeCalcState.cStepDen = '';
        activeCalcState.cSimpNumK = '';
        activeCalcState.cSimpDen = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsSimples = [
            { numA: '2', denN: '2', denB: '3', denM: '1', label: '2 / √3' },
            { numA: '6', denN: '2', denB: '2', denM: '1', label: '6 / √2 (Simplifica)' },
            { numA: '5', denN: '3', denB: '2', denM: '1', label: '5 / ∛2 (Enésima)' },
            { numA: '1', denN: '5', denB: '3', denM: '2', label: '1 / ⁵√(3²) (Enésima)' }
        ];
        activeCalcState.presetsConjugado = [
            { numA: '1', radB: '5', op: '-', radC: '2', isCRad: true, label: '1 / (√5 - √2)' },
            { numA: '4', radB: '7', op: '+', radC: '3', isCRad: true, label: '4 / (√7 + √3) (Simplifica)' },
            { numA: '2', radB: '3', op: '-', radC: '1', isCRad: false, label: '2 / (√3 - 1)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRacionaliza9AnoKeydown === 'function') handleRacionaliza9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'exp-racional-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'pot_para_rad'; // 'pot_para_rad' ou 'rad_para_pot'
        activeCalcState.activePart = 'baseVal';

        // Aba 1: a^(m/n) -> Radical
        activeCalcState.baseVal = '8';
        activeCalcState.expSign = '+'; // '+' ou '-'
        activeCalcState.numM = '2';
        activeCalcState.denN = '3';
        activeCalcState.ansIdx = '';
        activeCalcState.ansBase = '';
        activeCalcState.ansExp = '';
        activeCalcState.ansFinal = '';

        // Aba 2: ⁿ√(aᵐ) -> a^(m/n)
        activeCalcState.rIdx = '3';
        activeCalcState.rBase = 'a';
        activeCalcState.rExp = '2';
        activeCalcState.convBase = '';
        activeCalcState.convM = '';
        activeCalcState.convN = '';
        activeCalcState.convFinal = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsPot = [
            { base: '8', sign: '+', m: '2', n: '3', label: '8^(2/3) = 4' },
            { base: '16', sign: '+', m: '3', n: '4', label: '16^(3/4) = 8' },
            { base: '27', sign: '-', m: '1', n: '3', label: '27^(-1/3) = 1/3' },
            { base: '4', sign: '+', m: '5', n: '2', label: '4^(5/2) = 32' },
            { base: 'x', sign: '+', m: '3', n: '5', label: 'x^(3/5) = ⁵√(x³)' }
        ];

        activeCalcState.presetsRad = [
            { n: '3', base: 'a', m: '2', label: '∛(a²) = a^(2/3)' },
            { n: '4', base: '5', m: '3', label: '⁴√(5³) = 5^(3/4)' },
            { n: '6', base: 'x', m: '4', label: '⁶√(x⁴) = x^(2/3) [Simplifica]' },
            { n: '3', base: '8', m: '1', label: '∛8 = 8^(1/3) = 2' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleExpRacional9AnoKeydown === 'function') handleExpRacional9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'quad-soma-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.t1 = 'x';
        activeCalcState.t2 = '3';
        activeCalcState.activePart = 't1';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { t1: 'x', t2: '3', label: '(x + 3)²' },
            { t1: '2x', t2: '5', label: '(2x + 5)²' },
            { t1: 'a', t2: 'b', label: '(a + b)²' },
            { t1: '3x', t2: '2y', label: '(3x + 2y)²' },
            { t1: 'x', t2: '1', label: '(x + 1)²' },
            { t1: '4a', t2: '1', label: '(4a + 1)²' }
        ];

        // Fase 2: Montagem da regra
        activeCalcState.form_t1_1 = '';
        activeCalcState.form_t1_2 = '';
        activeCalcState.form_t2_1 = '';
        activeCalcState.form_t2_2 = '';

        // Fase 3: Desenvolvimento do trinómio
        activeCalcState.res_t1 = '';
        activeCalcState.res_mid = '';
        activeCalcState.res_t2 = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleQuadSoma9AnoKeydown === 'function') handleQuadSoma9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'quad-dif-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.t1 = 'x';
        activeCalcState.t2 = '3';
        activeCalcState.activePart = 't1';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { t1: 'x', t2: '3', label: '(x - 3)²' },
            { t1: '2x', t2: '5', label: '(2x - 5)²' },
            { t1: 'a', t2: 'b', label: '(a - b)²' },
            { t1: '3x', t2: '2y', label: '(3x - 2y)²' },
            { t1: 'x', t2: '1', label: '(x - 1)²' },
            { t1: '5a', t2: '2', label: '(5a - 2)²' }
        ];

        // Fase 2: Montagem da regra
        activeCalcState.form_t1_1 = '';
        activeCalcState.form_t1_2 = '';
        activeCalcState.form_t2_1 = '';
        activeCalcState.form_t2_2 = '';

        // Fase 3: Desenvolvimento do trinómio
        activeCalcState.res_t1 = '';
        activeCalcState.res_mid = '';
        activeCalcState.res_t2 = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleQuadDif9AnoKeydown === 'function') handleQuadDif9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'prod-soma-dif-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.t1 = 'x';
        activeCalcState.t2 = '4';
        activeCalcState.activePart = 't1';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { t1: 'x', t2: '4', label: '(x + 4)(x - 4)' },
            { t1: '2x', t2: '3', label: '(2x + 3)(2x - 3)' },
            { t1: 'a', t2: 'b', label: '(a + b)(a - b)' },
            { t1: '3a', t2: '5b', label: '(3a + 5b)(3a - 5b)' },
            { t1: 'y', t2: '1', label: '(y + 1)(y - 1)' },
            { t1: '5x', t2: '2', label: '(5x + 2)(5x - 2)' }
        ];

        // Fase 2: Montagem da regra (1º termo)² - (2º termo)²
        activeCalcState.form_t1 = '';
        activeCalcState.form_t2 = '';

        // Fase 3: Desenvolvimento do binómio final
        activeCalcState.res_t1 = '';
        activeCalcState.res_t2 = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProdSomaDif9AnoKeydown === 'function') handleProdSomaDif9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'cubo-soma-dif-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.op = '+';
        activeCalcState.t1 = 'x';
        activeCalcState.t2 = '2';
        activeCalcState.activePart = 't1';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { t1: 'x', op: '+', t2: '2', label: '(x + 2)³' },
            { t1: 'x', op: '-', t2: '3', label: '(x - 3)³' },
            { t1: '2x', op: '+', t2: '1', label: '(2x + 1)³' },
            { t1: 'a', op: '-', t2: 'b', label: '(a - b)³' },
            { t1: '3x', op: '+', t2: '2y', label: '(3x + 2y)³' },
            { t1: 'x', op: '-', t2: '1', label: '(x - 1)³' }
        ];

        // Fase 2: Montagem dos 4 termos
        activeCalcState.form_t1_1 = '';
        activeCalcState.form_t1_2 = '';
        activeCalcState.form_t2_2 = '';
        activeCalcState.form_t1_3 = '';
        activeCalcState.form_t2_3 = '';
        activeCalcState.form_t2_4 = '';

        // Fase 3: Desenvolvimento final dos 4 termos
        activeCalcState.res_t1 = '';
        activeCalcState.res_t2 = '';
        activeCalcState.res_t3 = '';
        activeCalcState.res_t4 = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCuboSomaDif9AnoKeydown === 'function') handleCuboSomaDif9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'fator-evid-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.t1 = '4x²';
        activeCalcState.op = '+';
        activeCalcState.t2 = '8x';
        activeCalcState.activePart = 't1';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { t1: '4x²', op: '+', t2: '8x', label: '4x² + 8x' },
            { t1: '3y³', op: '-', t2: '9y²', label: '3y³ - 9y²' },
            { t1: '5ab', op: '+', t2: '10a', label: '5ab + 10a' },
            { t1: '12x³', op: '+', t2: '6x²', label: '12x³ + 6x²' },
            { t1: '6x²y', op: '-', t2: '12xy²', label: '6x²y - 12xy²' },
            { t1: '15m³n²', op: '+', t2: '10m²n³', label: '15m³n² + 10m²n³' }
        ];

        // Fase 2 e 3
        activeCalcState.fatorComum = '';
        activeCalcState.restoPolinomio = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFatorEvid9AnoKeydown === 'function') handleFatorEvid9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'fator-agrup-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.t1 = 'ax';
        activeCalcState.op1 = '+';
        activeCalcState.t2 = 'bx';
        activeCalcState.op2 = '+';
        activeCalcState.t3 = 'ay';
        activeCalcState.op3 = '+';
        activeCalcState.t4 = 'by';
        activeCalcState.activePart = 't1';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { t1: 'ax', op1: '+', t2: 'bx', op2: '+', t3: 'ay', op3: '+', t4: 'by', label: 'ax + bx + ay + by' },
            { t1: 'mx', op1: '-', t2: 'my', op2: '+', t3: 'nx', op3: '-', t4: 'ny', label: 'mx - my + nx - ny' },
            { t1: '2ax', op1: '+', t2: '2bx', op2: '+', t3: 'ay', op3: '+', t4: 'by', label: '2ax + 2bx + ay + by' },
            { t1: 'x³', op1: '+', t2: 'x²', op2: '+', t3: 'x', op3: '+', t4: '1', label: 'x³ + x² + x + 1' },
            { t1: 'x²', op1: '+', t2: '5x', op2: '+', t3: '2x', op3: '+', t4: '10', label: 'x² + 5x + 2x + 10' },
            { t1: 'ab', op1: '+', t2: '3a', op2: '+', t3: '2b', op3: '+', t4: '6', label: 'ab + 3a + 2b + 6' }
        ];

        // Fase 2: 1º Agrupamento por pares
        activeCalcState.f1 = '';
        activeCalcState.r1 = '';
        activeCalcState.grpOp = '+';
        activeCalcState.f2 = '';
        activeCalcState.r2 = '';

        // Fase 3: Fatoração Final
        activeCalcState.finalP1 = '';
        activeCalcState.finalP2 = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFatorAgrup9AnoKeydown === 'function') handleFatorAgrup9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'dif-quad-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.t1 = 'x²';
        activeCalcState.t2 = '16';
        activeCalcState.activePart = 't1';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { t1: 'x²', t2: '16', label: 'x² - 16' },
            { t1: '4x²', t2: '25', label: '4x² - 25' },
            { t1: '9a²', t2: '4b²', label: '9a² - 4b²' },
            { t1: 'x²', t2: '1', label: 'x² - 1' },
            { t1: '25y²', t2: '9', label: '25y² - 9' },
            { t1: '16x⁴', t2: '81', label: '16x⁴ - 81' }
        ];

        // Fase 2: Raízes quadradas
        activeCalcState.root1 = '';
        activeCalcState.root2 = '';

        // Fase 3: Fatorização final (a + b)(a - b)
        activeCalcState.ans1 = '';
        activeCalcState.ans2 = '';
        activeCalcState.ans3 = '';
        activeCalcState.ans4 = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleDifQuad9AnoKeydown === 'function') handleDifQuad9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'tqp-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.t1 = 'x²';
        activeCalcState.op1 = '+';
        activeCalcState.tMid = '6x';
        activeCalcState.op2 = '+';
        activeCalcState.t2 = '9';
        activeCalcState.activePart = 't1';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { t1: 'x²', op1: '+', tMid: '6x', t2: '9', label: 'x² + 6x + 9' },
            { t1: 'x²', op1: '-', tMid: '10x', t2: '25', label: 'x² - 10x + 25' },
            { t1: '4x²', op1: '+', tMid: '12x', t2: '9', label: '4x² + 12x + 9' },
            { t1: '9a²', op1: '-', tMid: '24ab', t2: '16b²', label: '9a² - 24ab + 16b²' },
            { t1: 'x²', op1: '+', tMid: '2x', t2: '1', label: 'x² + 2x + 1' },
            { t1: '25y²', op1: '-', tMid: '20y', t2: '4', label: '25y² - 20y + 4' }
        ];

        activeCalcState.root1 = '';
        activeCalcState.root2 = '';
        activeCalcState.midTest = '';
        activeCalcState.ans1 = '';
        activeCalcState.ans2 = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTqp9AnoKeydown === 'function') handleTqp9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'soma-dif-cubos-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.t1 = 'x³';
        activeCalcState.op = '+';
        activeCalcState.t2 = '8';
        activeCalcState.activePart = 't1';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { t1: 'x³', op: '+', t2: '8', label: 'x³ + 8' },
            { t1: 'x³', op: '-', t2: '27', label: 'x³ - 27' },
            { t1: '8a³', op: '+', t2: '1', label: '8a³ + 1' },
            { t1: 'x³', op: '-', t2: 'y³', label: 'x³ - y³' },
            { t1: '27x³', op: '+', t2: '64', label: '27x³ + 64' },
            { t1: 'a³', op: '-', t2: '1', label: 'a³ - 1' }
        ];

        activeCalcState.root1 = '';
        activeCalcState.root2 = '';
        activeCalcState.ansB1 = '';
        activeCalcState.ansB2 = '';
        activeCalcState.ansT1 = '';
        activeCalcState.ansT2 = '';
        activeCalcState.ansT3 = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleSomaDifCubos9AnoKeydown === 'function') handleSomaDifCubos9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'fator-eq-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.eq = 'x² - 5x = 0';
        activeCalcState.activePart = 'eq';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { eq: 'x² - 5x = 0', label: 'x² - 5x = 0' },
            { eq: '2x² + 8x = 0', label: '2x² + 8x = 0' },
            { eq: 'x² - 16 = 0', label: 'x² - 16 = 0' },
            { eq: '4x² - 36 = 0', label: '4x² - 36 = 0' },
            { eq: '3x² = 12x', label: '3x² = 12x' },
            { eq: 'x² + 6x + 9 = 0', label: 'x² + 6x + 9 = 0' }
        ];

        // Fases Seguintes
        activeCalcState.fatorado = '';
        activeCalcState.x1 = '';
        activeCalcState.x2 = '';
        activeCalcState.sol = '';
        activeCalcState.varName = 'x';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFatorEq9AnoKeydown === 'function') handleFatorEq9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'conceito-forma-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.rawEq = '2x² - 5x + 3 = 0';
        activeCalcState.activePart = 'rawEq';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { eq: '2x² - 5x + 3 = 0', label: '2x² - 5x + 3 = 0 (Completa)' },
            { eq: 'x² - 9 = 0', label: 'x² - 9 = 0 (Incompleta em b)' },
            { eq: '3x² + 6x = 0', label: '3x² + 6x = 0 (Incompleta em c)' },
            { eq: '5x² = 0', label: '5x² = 0 (Incompleta em b e c)' },
            { eq: 'x(x - 2) = 3', label: 'x(x - 2) = 3 (Requer redução)' },
            { eq: '2x² + 5 = x² - 3x + 1', label: '2x² + 5 = x² - 3x + 1 (Requer redução)' }
        ];

        activeCalcState.reducedEq = '';
        activeCalcState.inA = '';
        activeCalcState.inB = '';
        activeCalcState.inC = '';
        activeCalcState.classChoice = 'completa'; // 'completa' ou 'incompleta'
        activeCalcState.varName = 'x';
        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleConceitoForma9AnoKeydown === 'function') handleConceitoForma9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'eq-incompletas-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.eq = '2x² - 18 = 0';
        activeCalcState.activePart = 'eq';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { eq: '2x² - 18 = 0', label: '2x² - 18 = 0 (b = 0)' },
            { eq: 'x² + 25 = 0', label: 'x² + 25 = 0 (b = 0, sem raízes reais)' },
            { eq: '3x² - 12x = 0', label: '3x² - 12x = 0 (c = 0)' },
            { eq: 'x² + 7x = 0', label: 'x² + 7x = 0 (c = 0)' },
            { eq: '4x² - 100 = 0', label: '4x² - 100 = 0 (b = 0)' },
            { eq: '5x² = 0', label: '5x² = 0 (b = 0 e c = 0)' }
        ];

        activeCalcState.varName = 'x';
        activeCalcState.step_x2 = '';
        activeCalcState.step_f1 = '';
        activeCalcState.step_f2 = '';
        activeCalcState.x1 = '';
        activeCalcState.x2 = '';
        activeCalcState.solSet = '';
        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEqIncompletas9AnoKeydown === 'function') handleEqIncompletas9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'eq-completas-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.tA = 'x²';
        activeCalcState.op1 = '-';
        activeCalcState.tB = '4x';
        activeCalcState.op2 = '-';
        activeCalcState.tC = '5';
        activeCalcState.activePart = 'tA';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { tA: 'x²', op1: '-', tB: '4x', op2: '-', tC: '5', label: 'x² - 4x - 5 = 0' },
            { tA: 'x²', op1: '-', tB: '5x', op2: '+', tC: '6', label: 'x² - 5x + 6 = 0' },
            { tA: '2x²', op1: '-', tB: '7x', op2: '+', tC: '3', label: '2x² - 7x + 3 = 0' },
            { tA: 'x²', op1: '-', tB: '6x', op2: '+', tC: '9', label: 'x² - 6x + 9 = 0 (Δ = 0)' },
            { tA: 'x²', op1: '+', tB: '2x', op2: '+', tC: '5', label: 'x² + 2x + 5 = 0 (Δ < 0)' },
            { tA: '3x²', op1: '-', tB: 'x', op2: '-', tC: '2', label: '3x² - x - 2 = 0' }
        ];

        activeCalcState.varName = 'x';
        activeCalcState.inA = '';
        activeCalcState.inB = '';
        activeCalcState.inC = '';
        activeCalcState.d_b2 = '';
        activeCalcState.d_4ac = '';
        activeCalcState.d_val = '';
        activeCalcState.bh_oppB = '';
        activeCalcState.bh_sqd = '';
        activeCalcState.bh_2a = '';
        activeCalcState.r_x1 = '';
        activeCalcState.r_x2 = '';
        activeCalcState.solSet = '';
        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEqCompletas9AnoKeydown === 'function') handleEqCompletas9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'soma-raizes-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.tA = 'x²';
        activeCalcState.op1 = '-';
        activeCalcState.tB = '7x';
        activeCalcState.op2 = '+';
        activeCalcState.tC = '10';
        activeCalcState.activePart = 'tA';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { tA: 'x²', op1: '-', tB: '7x', op2: '+', tC: '10', label: 'x² - 7x + 10 = 0 (S = 7)' },
            { tA: '2x²', op1: '-', tB: '8x', op2: '+', tC: '6', label: '2x² - 8x + 6 = 0 (S = 4)' },
            { tA: 'x²', op1: '+', tB: '5x', op2: '+', tC: '6', label: 'x² + 5x + 6 = 0 (S = -5)' },
            { tA: '3x²', op1: '-', tB: '9x', op2: '+', tC: '0', label: '3x² - 9x = 0 (S = 3)' },
            { tA: '2x²', op1: '+', tB: '6x', op2: '-', tC: '8', label: '2x² + 6x - 8 = 0 (S = -3)' },
            { tA: 'x²', op1: '-', tB: '4x', op2: '-', tC: '5', label: 'x² - 4x - 5 = 0 (S = 4)' }
        ];

        activeCalcState.varName = 'x';
        activeCalcState.inA = '';
        activeCalcState.inB = '';
        activeCalcState.formB = '';
        activeCalcState.formA = '';
        activeCalcState.ansSoma = '';
        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleSomaRaizes9AnoKeydown === 'function') handleSomaRaizes9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'prod-raizes-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.tA = 'x²';
        activeCalcState.op1 = '-';
        activeCalcState.tB = '7x';
        activeCalcState.op2 = '+';
        activeCalcState.tC = '10';
        activeCalcState.activePart = 'tA';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { tA: 'x²', op1: '-', tB: '7x', op2: '+', tC: '10', label: 'x² - 7x + 10 = 0 (P = 10)' },
            { tA: '2x²', op1: '-', tB: '8x', op2: '+', tC: '6', label: '2x² - 8x + 6 = 0 (P = 3)' },
            { tA: 'x²', op1: '+', tB: '5x', op2: '+', tC: '6', label: 'x² + 5x + 6 = 0 (P = 6)' },
            { tA: '3x²', op1: '-', tB: '9x', op2: '+', tC: '0', label: '3x² - 9x = 0 (P = 0)' },
            { tA: '2x²', op1: '+', tB: '6x', op2: '-', tC: '8', label: '2x² + 6x - 8 = 0 (P = -4)' },
            { tA: 'x²', op1: '-', tB: '4x', op2: '-', tC: '5', label: 'x² - 4x - 5 = 0 (P = -5)' }
        ];

        activeCalcState.varName = 'x';
        activeCalcState.inA = '';
        activeCalcState.inC = '';
        activeCalcState.formC = '';
        activeCalcState.formA = '';
        activeCalcState.ansProd = '';
        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProdRaizes9AnoKeydown === 'function') handleProdRaizes9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'montar-eq-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.r1 = '2';
        activeCalcState.r2 = '3';
        activeCalcState.activePart = 'r1';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { r1: '2', r2: '3', label: 'x₁ = 2 e x₂ = 3' },
            { r1: '-4', r2: '5', label: 'x₁ = -4 e x₂ = 5' },
            { r1: '-2', r2: '-3', label: 'x₁ = -2 e x₂ = -3' },
            { r1: '3', r2: '3', label: 'x₁ = 3 e x₂ = 3 (Raiz Dupla)' },
            { r1: '-4', r2: '4', label: 'x₁ = -4 e x₂ = 4 (Simétricas)' },
            { r1: '0', r2: '5', label: 'x₁ = 0 e x₂ = 5' }
        ];

        activeCalcState.varName = 'x';
        activeCalcState.calcS = '';
        activeCalcState.calcP = '';
        activeCalcState.subS = '';
        activeCalcState.subP = '';
        activeCalcState.finalEq = '';
        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleMontarEq9AnoKeydown === 'function') handleMontarEq9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'biquadrada-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.tA = 'x⁴';
        activeCalcState.op1 = '-';
        activeCalcState.tB = '5x²';
        activeCalcState.op2 = '+';
        activeCalcState.tC = '4';
        activeCalcState.activePart = 'tA';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { tA: 'x⁴', op1: '-', tB: '5x²', op2: '+', tC: '4', label: 'x⁴ - 5x² + 4 = 0 (4 raízes)' },
            { tA: 'x⁴', op1: '-', tB: '13x²', op2: '+', tC: '36', label: 'x⁴ - 13x² + 36 = 0 (4 raízes)' },
            { tA: 'x⁴', op1: '-', tB: '3x²', op2: '-', tC: '4', label: 'x⁴ - 3x² - 4 = 0 (2 raízes reais)' },
            { tA: 'x⁴', op1: '+', tB: '5x²', op2: '+', tC: '4', label: 'x⁴ + 5x² + 4 = 0 (sem raízes reais)' },
            { tA: '2x⁴', op1: '-', tB: '18x²', op2: '+', tC: '0', label: '2x⁴ - 18x² = 0 (3 raízes)' },
            { tA: '4x⁴', op1: '-', tB: '17x²', op2: '+', tC: '4', label: '4x⁴ - 17x² + 4 = 0 (4 raízes)' }
        ];

        activeCalcState.varName = 'x';
        activeCalcState.inAy = '';
        activeCalcState.inBy = '';
        activeCalcState.inCy = '';
        activeCalcState.y1Val = '';
        activeCalcState.y2Val = '';
        activeCalcState.rX1 = '';
        activeCalcState.rX2 = '';
        activeCalcState.solSet = '';
        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleBiquadrada9AnoKeydown === 'function') handleBiquadrada9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'eq-irracionais-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.tRad = 'x + 5';
        activeCalcState.tRight = 'x - 1';
        activeCalcState.activePart = 'tRad';
        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { rad: 'x + 5', right: 'x - 1', label: '√(x + 5) = x - 1' },
            { rad: '2x - 1', right: 'x - 2', label: '√(2x - 1) = x - 2' },
            { rad: '3x + 1', right: 'x + 1', label: '√(3x + 1) = x + 1' },
            { rad: 'x + 9', right: 'x - 3', label: '√(x + 9) = x - 3' },
            { rad: '2x + 3', right: '5', label: '√(2x + 3) = 5' },
            { rad: 'x - 2', right: '4', label: '√(x - 2) = 4' }
        ];

        activeCalcState.varName = 'x';
        activeCalcState.inDevRight = '';
        activeCalcState.inReducedEq = '';
        activeCalcState.cand1 = '';
        activeCalcState.cand2 = '';
        activeCalcState.testsUser = [];
        activeCalcState.solSet = '';
        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEqIrracionais9AnoKeydown === 'function') handleEqIrracionais9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'transversais1-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'numerico'; // 'numerico' ou 'algebrico'
        activeCalcState.relType = 'opv';        // 'opv', 'adj', 'corr'
        activeCalcState.activePart = 'angDado';

        // Estado Aba 1: Cálculo Numérico
        activeCalcState.angDado = '65';
        activeCalcState.propChoice = 'congruentes'; // 'congruentes' ou 'suplementares'
        activeCalcState.ansVal = '';

        // Estado Aba 2: Aplicação Algébrica
        activeCalcState.expr1 = '3x - 10';
        activeCalcState.expr2 = '2x + 25';
        activeCalcState.algAnsX = '';
        activeCalcState.algAnsAng1 = '';
        activeCalcState.algAnsAng2 = '';
        activeCalcState.algSolved = null;
        activeCalcState.errorMsg = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsNum = [
            { rel: 'opv', ang: '65', label: 'O.P.V. (65°)' },
            { rel: 'adj', ang: '125', label: 'Adjacentes (125°)' },
            { rel: 'corr', ang: '50', label: 'Correspondentes (50°)' },
            { rel: 'corr', ang: '135', label: 'Correspondentes Obtuso (135°)' }
        ];
        activeCalcState.presetsAlg = [
            { rel: 'opv', e1: '3x - 10', e2: '2x + 25', label: 'O.P.V.: 3x - 10° e 2x + 25°' },
            { rel: 'adj', e1: '2x + 10', e2: 'x + 20', label: 'Adjacentes: 2x + 10° e x + 20°' },
            { rel: 'corr', e1: '4x - 20', e2: '2x + 40', label: 'Correspondentes: 4x - 20° e 2x + 40°' },
            { rel: 'corr', e1: '3x + 15', e2: 'x + 55', label: 'Correspondentes: 3x + 15° e x + 55°' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTransversais19AnoKeydown === 'function') handleTransversais19AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'transversais2-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'numerico'; // 'numerico' ou 'algebrico'
        activeCalcState.relType = 'alt_int';    // 'alt_int', 'alt_ext', 'col_int', 'col_ext'
        activeCalcState.activePart = 'angDado';

        // Estado Aba 1: Cálculo Numérico
        activeCalcState.angDado = '55';
        activeCalcState.propChoice = 'congruentes'; // 'congruentes' ou 'suplementares'
        activeCalcState.ansVal = '';

        // Estado Aba 2: Aplicação Algébrica
        activeCalcState.expr1 = '3x - 15';
        activeCalcState.expr2 = '2x + 25';
        activeCalcState.algAnsX = '';
        activeCalcState.algAnsAng1 = '';
        activeCalcState.algAnsAng2 = '';
        activeCalcState.algSolved = null;
        activeCalcState.errorMsg = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsNum = [
            { rel: 'alt_int', ang: '55', label: 'Alt. Internos (55°)' },
            { rel: 'alt_ext', ang: '130', label: 'Alt. Externos (130°)' },
            { rel: 'col_int', ang: '60', label: 'Col. Internos (60°)' },
            { rel: 'col_ext', ang: '115', label: 'Col. Externos (115°)' }
        ];
        activeCalcState.presetsAlg = [
            { rel: 'alt_int', e1: '3x - 15', e2: '2x + 25', label: 'Alt. Internos: 3x - 15° e 2x + 25°' },
            { rel: 'alt_ext', e1: '4x - 30', e2: '2x + 20', label: 'Alt. Externos: 4x - 30° e 2x + 20°' },
            { rel: 'col_int', e1: '2x + 10', e2: '3x + 20', label: 'Col. Internos: 2x + 10° e 3x + 20°' },
            { rel: 'col_ext', e1: '4x - 20', e2: '2x + 20', label: 'Col. Externos: 4x - 20° e 2x + 20°' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTransversais29AnoKeydown === 'function') handleTransversais29AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'pos-reta-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'posicoes'; // 'posicoes' ou 'tangente'
        activeCalcState.activePart = 'raioVal';

        // Estado Aba 1: Posições Relativas (d vs r)
        activeCalcState.raioVal = '5';
        activeCalcState.distVal = '8';
        activeCalcState.compChoice = 'maior';   // 'maior' (d > r), 'igual' (d = r), 'menor' (d < r)
        activeCalcState.posChoice = 'externa';  // 'externa', 'tangente', 'secante'
        activeCalcState.pontosAns = '';

        // Estado Aba 2: Propriedade da Reta Tangente (90° e Pitágoras)
        activeCalcState.tanRaio = '6';
        activeCalcState.tanDistOP = '10';
        activeCalcState.tanAngAns = '';
        activeCalcState.tanSegAns = '';

        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsPos = [
            { r: '5', d: '8', label: 'Externa (r = 5, d = 8)' },
            { r: '5', d: '5', label: 'Tangente (r = 5, d = 5)' },
            { r: '5', d: '3', label: 'Secante (r = 5, d = 3)' },
            { r: '6', d: '0', label: 'Pelo Centro (r = 6, d = 0)' }
        ];

        activeCalcState.presetsTan = [
            { r: '6', op: '10', label: 'Triângulo 6-8-10 (r = 6, OP = 10)' },
            { r: '3', op: '5', label: 'Triângulo 3-4-5 (r = 3, OP = 5)' },
            { r: '5', op: '13', label: 'Triângulo 5-12-13 (r = 5, OP = 13)' },
            { r: '8', op: '17', label: 'Triângulo 8-15-17 (r = 8, OP = 17)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePosReta9AnoKeydown === 'function') handlePosReta9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'ang-central-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.angDado = '75';
        activeCalcState.arcMenorAns = '';
        activeCalcState.arcMaiorAns = '';
        activeCalcState.activePart = 'angDado';
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;
        
        activeCalcState.presets = [
            { ang: '75', label: 'Agudo (75°)' },
            { ang: '90', label: 'Reto (90°)' },
            { ang: '135', label: 'Obtuso (135°)' },
            { ang: '180', label: 'Raso (180°)' },
            { ang: '260', label: 'Côncavo (260°)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAngCentral9AnoKeydown === 'function') handleAngCentral9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'ang-inscrito-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'numerico'; // 'numerico' ou 'algebrico'
        activeCalcState.subMode = 'dado_arco';  // 'dado_arco' ou 'dado_inscrito'
        activeCalcState.activePart = 'inputVal';

        // Estado Aba 1: Numérico
        activeCalcState.inputVal = '110';
        activeCalcState.step1Ans = '';
        activeCalcState.step2Ans = '';

        // Estado Aba 2: Algébrico
        activeCalcState.exprInsc = '2x + 10';
        activeCalcState.exprArc = '5x - 10';
        activeCalcState.eqChoice = 'dobro'; // 'dobro' (2·α = Arco) ou 'igual' (α = Arco)
        activeCalcState.algAnsX = '';
        activeCalcState.algAnsInsc = '';
        activeCalcState.algAnsArc = '';
        activeCalcState.algSolved = null;

        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsNum = [
            { mode: 'dado_arco', val: '110', label: 'Arco 110° → Inscrito' },
            { mode: 'dado_arco', val: '180', label: 'Semicírculo 180° (Tales)' },
            { mode: 'dado_inscrito', val: '42', label: 'Inscrito 42° → Arco' },
            { mode: 'dado_arco', val: '240', label: 'Arco Maior 240° → Obtuso' }
        ];

        activeCalcState.presetsAlg = [
            { eInsc: '2x + 10', eArc: '5x - 10', label: 'α = 2x + 10° e Arco = 5x - 10°' },
            { eInsc: '3x - 5', eArc: '4x + 30', label: 'α = 3x - 5° e Arco = 4x + 30°' },
            { eInsc: 'x + 20', eArc: '3x - 10', label: 'α = x + 20° e Arco = 3x - 10°' },
            { eInsc: '2x + 15', eArc: '180', label: 'Teorema de Tales: 2x + 15° e 180°' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAngInscrito9AnoKeydown === 'function') handleAngInscrito9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'vertice-ext-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'numerico'; // 'numerico' ou 'algebrico'
        activeCalcState.caseType = 'secantes';  // 'secantes', 'sec_tan', 'tangentes'
        activeCalcState.activePart = 'arcMaior';

        // Estado Aba 1: Cálculo Numérico
        activeCalcState.arcMaior = '130';
        activeCalcState.arcMenor = '40';
        activeCalcState.stepDiff = '';
        activeCalcState.ansAng = '';

        // Estado Aba 2: Aplicação Algébrica
        activeCalcState.exprM = '4x + 20';
        activeCalcState.exprm = '2x - 10';
        activeCalcState.angExterno = '35';
        activeCalcState.eqChoice = 'subtracao'; // 'subtracao' ((M - m)/2 = α) ou 'soma' ((M + m)/2 = α)
        activeCalcState.algAnsX = '';
        activeCalcState.algAnsM = '';
        activeCalcState.algAnsm = '';
        activeCalcState.algSolved = null;

        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsNum = [
            { type: 'secantes', M: '130', m: '40', label: 'Duas Secantes (130° e 40°)' },
            { type: 'sec_tan', M: '150', m: '50', label: 'Secante e Tangente (150° e 50°)' },
            { type: 'tangentes', M: '240', m: '120', label: 'Duas Tangentes (240° e 120°)' },
            { type: 'secantes', M: '110', m: '30', label: 'Duas Secantes (110° e 30°)' }
        ];

        activeCalcState.presetsAlg = [
            { type: 'secantes', eM: '4x + 20', em: '2x - 10', ang: '35', label: 'M = 4x + 20°, m = 2x - 10°, α = 35°' },
            { type: 'sec_tan', eM: '3x + 40', em: 'x + 10', ang: '45', label: 'Sec/Tan: M = 3x + 40°, m = x + 10°, α = 45°' },
            { type: 'secantes', eM: '5x + 10', em: 'x + 30', ang: '40', label: 'M = 5x + 10°, m = x + 30°, α = 40°' },
            { type: 'tangentes', eM: '5x + 15', em: '3x - 15', ang: '60', label: 'Tangentes: M = 5x + 15°, m = 3x - 15°, α = 60°' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleVerticeExt9AnoKeydown === 'function') handleVerticeExt9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'razao-seg-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'razao2';    // 'razao2' (AB/CD) ou 'prop4' (AB/CD = EF/GH)
        activeCalcState.activePart = 'abVal';
        activeCalcState.unitsList = ['mm', 'cm', 'dm', 'm'];

        // Estado Aba 1: Razão entre 2 Segmentos
        activeCalcState.abVal = '6';
        activeCalcState.abUnit = 'cm';
        activeCalcState.cdVal = '15';
        activeCalcState.cdUnit = 'cm';
        activeCalcState.targetUnit = 'cm';
        activeCalcState.convAB = '';
        activeCalcState.convCD = '';
        activeCalcState.fracNum = '';
        activeCalcState.fracDen = '';
        activeCalcState.decVal = '';
        activeCalcState.razao2Data = null;

        // Estado Aba 2: 4 Segmentos Proporcionais
        activeCalcState.propMode = 'achar_x';    // 'achar_x' ou 'verificar'
        activeCalcState.pAB = '4';
        activeCalcState.pCD = '6';
        activeCalcState.pEF = '10';
        activeCalcState.pGH = '15';
        activeCalcState.crossCoef = '';
        activeCalcState.crossProd = '';
        activeCalcState.xAns = '';
        activeCalcState.r1Num = '';
        activeCalcState.r1Den = '';
        activeCalcState.r2Num = '';
        activeCalcState.r2Den = '';
        activeCalcState.verifChoice = 'sim';
        activeCalcState.prop4Data = null;

        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsRazao2 = [
            { ab: '6', uAb: 'cm', cd: '15', uCd: 'cm', label: '6 cm e 15 cm (2/5)' },
            { ab: '4', uAb: 'cm', cd: '20', uCd: 'mm', label: '4 cm e 20 mm (Conversão)' },
            { ab: '1,5', uAb: 'm', cd: '50', uCd: 'cm', label: '1,5 m e 50 cm (Conversão)' },
            { ab: '12', uAb: 'cm', cd: '8', uCd: 'cm', label: '12 cm e 8 cm (3/2)' }
        ];

        activeCalcState.presetsProp4 = [
            { mode: 'achar_x', ab: '4', cd: '6', ef: '10', gh: '15', label: 'Achar x: 4/6 = 10/x' },
            { mode: 'achar_x', ab: '3', cd: '8', ef: '9', gh: '24', label: 'Achar x: 3/8 = 9/x' },
            { mode: 'verificar', ab: '3', cd: '5', ef: '9', gh: '15', label: 'Verificar: 3, 5, 9 e 15 (Sim)' },
            { mode: 'verificar', ab: '4', cd: '6', ef: '8', gh: '10', label: 'Verificar: 4, 6, 8 e 10 (Não)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRazaoSeg9AnoKeydown === 'function') handleRazaoSeg9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'feixe-paralelas-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'numerico'; // 'numerico' ou 'algebrico'
        activeCalcState.activePart = 'abVal';

        // Estado Aba 1: Propriedade Fundamental (Numérico)
        activeCalcState.abVal = '4';
        activeCalcState.a1b1Val = '6';
        activeCalcState.propChoice = 'iguais';  // 'iguais' (A'B' = B'C') ou 'diferentes'
        activeCalcState.b1c1Ans = '';
        activeCalcState.ratioAns = '';

        // Estado Aba 2: Aplicação Algébrica
        activeCalcState.uSegVal = '5';
        activeCalcState.expr1 = '3x - 2';
        activeCalcState.expr2 = '2x + 4';
        activeCalcState.eqChoice = 'iguais';    // 'iguais' (expr1 = expr2) ou 'soma'
        activeCalcState.algAnsX = '';
        activeCalcState.algAnsSeg = '';
        activeCalcState.algSolved = null;

        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsNum = [
            { ab: '4', a1b1: '6', label: 'AB = BC = 4 cm e A\'B\' = 6 cm' },
            { ab: '3,5', a1b1: '5,2', label: 'Decimais: 3,5 cm e 5,2 cm' },
            { ab: '7', a1b1: '10', label: 'AB = BC = 7 cm e A\'B\' = 10 cm' },
            { ab: '6', a1b1: '6', label: 'Transversais Simétricas (6 cm)' }
        ];

        activeCalcState.presetsAlg = [
            { uSeg: '5', e1: '3x - 2', e2: '2x + 4', label: 'A\'B\' = 3x - 2 e B\'C\' = 2x + 4' },
            { uSeg: '4', e1: '4x - 5', e2: '2x + 7', label: 'A\'B\' = 4x - 5 e B\'C\' = 2x + 7' },
            { uSeg: '8', e1: '5x - 10', e2: '3x + 6', label: 'A\'B\' = 5x - 10 e B\'C\' = 3x + 6' },
            { uSeg: '6', e1: '2x + 3', e2: 'x + 11', label: 'A\'B\' = 2x + 3 e B\'C\' = x + 11' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFeixeParalelas9AnoKeydown === 'function') handleFeixeParalelas9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'teorema-tales-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'numerico'; // 'numerico' ou 'algebrico'
        activeCalcState.crossed = false;        // false (Normais) ou true (Transversais Cruzadas)
        activeCalcState.unknownSeg = 'b1c1';    // 'ab', 'bc', 'a1b1', 'b1c1'
        activeCalcState.activePart = 'abVal';

        // Estado Aba 1: Cálculo Numérico
        activeCalcState.abVal = '4';
        activeCalcState.bcVal = '6';
        activeCalcState.a1b1Val = '6';
        activeCalcState.b1c1Val = 'x';
        activeCalcState.crossCoef = '';
        activeCalcState.crossProd = '';
        activeCalcState.xAns = '';
        activeCalcState.numSolved = null;

        // Estado Aba 2: Aplicação Algébrica
        activeCalcState.algAB = 'x + 2';
        activeCalcState.algBC = 'x + 6';
        activeCalcState.algA1B1 = '4';
        activeCalcState.algB1C1 = '6';
        activeCalcState.eqChoice = 'direta'; // 'direta' (AB/BC = A'B'/B'C') ou 'invertida'
        activeCalcState.algAnsX = '';
        activeCalcState.algAnsSeg1 = '';
        activeCalcState.algAnsSeg2 = '';
        activeCalcState.algSolved = null;

        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsNum = [
            { ab: '4', bc: '6', a1b1: '6', b1c1: 'x', unk: 'b1c1', cr: false, label: 'Clássico: 4/6 = 6/x' },
            { ab: '3', bc: '4,5', a1b1: '4', b1c1: 'x', unk: 'b1c1', cr: false, label: 'Decimais: 3/4,5 = 4/x' },
            { ab: '5', bc: '8', a1b1: 'x', b1c1: '12', unk: 'a1b1', cr: true, label: 'Cruzadas: 5/8 = x/12' },
            { ab: 'x', bc: '9', a1b1: '4', b1c1: '6', unk: 'ab', cr: false, label: 'Incógnita em AB: x/9 = 4/6' }
        ];

        activeCalcState.presetsAlg = [
            { ab: 'x + 2', bc: 'x + 6', a1b1: '4', b1c1: '6', cr: false, label: '(x + 2)/(x + 6) = 4/6' },
            { ab: '2x - 1', bc: '3x + 1', a1b1: '6', b1c1: '10', cr: false, label: '(2x - 1)/(3x + 1) = 6/10' },
            { ab: '3', bc: '5', a1b1: 'x + 1', b1c1: '2x - 1', cr: false, label: '3/5 = (x + 1)/(2x - 1)' },
            { ab: 'x + 1', bc: '2x - 2', a1b1: '5', b1c1: '8', cr: true, label: 'Cruzadas: (x + 1)/(2x - 2) = 5/8' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTeoremaTales9AnoKeydown === 'function') handleTeoremaTales9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'tales-tri-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'numerico'; // 'numerico' ou 'algebrico'
        activeCalcState.unknownSeg = 'ec';      // 'ad', 'db', 'ae', 'ec'
        activeCalcState.activePart = 'adVal';

        // Estado Aba 1: Cálculo Numérico
        activeCalcState.adVal = '6';
        activeCalcState.dbVal = '9';
        activeCalcState.aeVal = '4';
        activeCalcState.ecVal = 'x';
        activeCalcState.crossCoef = '';
        activeCalcState.crossProd = '';
        activeCalcState.xAns = '';
        activeCalcState.numSolved = null;

        // Estado Aba 2: Aplicação Algébrica
        activeCalcState.algAD = 'x + 1';
        activeCalcState.algDB = 'x + 5';
        activeCalcState.algAE = '4';
        activeCalcState.algEC = '6';
        activeCalcState.eqChoice = 'direta'; // 'direta' (AD/DB = AE/EC) ou 'invertida'
        activeCalcState.algAnsX = '';
        activeCalcState.algAnsSeg1 = '';
        activeCalcState.algAnsSeg2 = '';
        activeCalcState.algSolved = null;

        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsNum = [
            { ad: '6', db: '9', ae: '4', ec: 'x', unk: 'ec', label: 'Clássico: 6/9 = 4/x' },
            { ad: '3', db: '6', ae: 'x', ec: '8', unk: 'ae', label: 'Incógnita em AE: 3/6 = x/8' },
            { ad: 'x', db: '10', ae: '3', ec: '5', unk: 'ad', label: 'Incógnita em AD: x/10 = 3/5' },
            { ad: '4,5', db: 'x', ae: '3', ec: '5', unk: 'db', label: 'Decimais: 4,5/x = 3/5' }
        ];

        activeCalcState.presetsAlg = [
            { ad: 'x + 1', db: 'x + 5', ae: '4', ec: '6', label: '(x + 1)/(x + 5) = 4/6' },
            { ad: '2x - 2', db: '3x + 1', ae: '6', ec: '10', label: '(2x - 2)/(3x + 1) = 6/10' },
            { ad: '3', db: '5', ae: 'x + 2', ec: '2x + 1', label: '3/5 = (x + 2)/(2x + 1)' },
            { ad: 'x', db: 'x + 6', ae: '3', ec: '6', label: 'x/(x + 6) = 3/6' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTalesTri9AnoKeydown === 'function') handleTalesTri9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'bissetriz-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'numerico'; // 'numerico' ou 'algebrico'
        activeCalcState.unknownSeg = 'sc';      // 'ab', 'ac', 'bs', 'sc'
        activeCalcState.activePart = 'abVal';

        // Estado Aba 1: Cálculo Numérico
        activeCalcState.abVal = '6';
        activeCalcState.acVal = '9';
        activeCalcState.bsVal = '4';
        activeCalcState.scVal = 'x';
        activeCalcState.crossCoef = '';
        activeCalcState.crossProd = '';
        activeCalcState.xAns = '';
        activeCalcState.numSolved = null;

        // Estado Aba 2: Aplicação Algébrica / Lado Total BC
        activeCalcState.algAB = 'x + 2';
        activeCalcState.algAC = '2x - 1';
        activeCalcState.algBS = '4';
        activeCalcState.algSC = '6';
        activeCalcState.eqChoice = 'direta'; // 'direta' (AB/BS = AC/SC) ou 'invertida'
        activeCalcState.algAnsX = '';
        activeCalcState.algAnsSeg1 = '';
        activeCalcState.algAnsSeg2 = '';
        activeCalcState.algSolved = null;

        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsNum = [
            { ab: '6', ac: '9', bs: '4', sc: 'x', unk: 'sc', label: 'Clássico: 6/4 = 9/x' },
            { ab: '8', ac: '12', bs: 'x', sc: '6', unk: 'bs', label: 'Incógnita em BS: 8/x = 12/6' },
            { ab: 'x', ac: '15', bs: '4', sc: '6', unk: 'ab', label: 'Incógnita em AB: x/4 = 15/6' },
            { ab: '7,5', ac: 'x', bs: '3', sc: '4', unk: 'ac', label: 'Decimais: 7,5/3 = x/4' }
        ];

        activeCalcState.presetsAlg = [
            { ab: 'x + 2', ac: '2x - 1', bs: '4', sc: '6', label: '(x + 2)/4 = (2x - 1)/6' },
            { ab: '6', ac: '9', bs: 'x', sc: '10 - x', label: 'Base Total BC = 10: 6/x = 9/(10 - x)' },
            { ab: '2x + 1', ac: '3x - 1', bs: '5', sc: '7', label: '(2x + 1)/5 = (3x - 1)/7' },
            { ab: '8', ac: '12', bs: 'x - 1', sc: 'x + 2', label: '8/(x - 1) = 12/(x + 2)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleBissetriz9AnoKeydown === 'function') handleBissetriz9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'polig-semelh-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'lados';    // 'lados' ou 'perim_area'
        activeCalcState.unknownSide = 'b2';     // 'a1', 'b1', 'a2', 'b2'
        activeCalcState.activePart = 'a1Val';

        // Estado Aba 1: Razão k e Lados Homólogos
        activeCalcState.a1Val = '4';
        activeCalcState.b1Val = '6';
        activeCalcState.a2Val = '6';
        activeCalcState.b2Val = 'x';
        activeCalcState.kNum = '';
        activeCalcState.kDen = '';
        activeCalcState.xAns = '';
        activeCalcState.ladosSolved = null;

        // Estado Aba 2: Perímetro e Área (k e k²)
        activeCalcState.paL1 = '3';
        activeCalcState.paL2 = '6';
        activeCalcState.paP1 = '12';
        activeCalcState.paA1 = '8';
        activeCalcState.paKAns = '';
        activeCalcState.paK2Ans = '';
        activeCalcState.paP2Ans = '';
        activeCalcState.paA2Ans = '';
        activeCalcState.paSolved = null;

        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsLados = [
            { a1: '4', b1: '6', a2: '6', b2: 'x', unk: 'b2', label: 'Ampliação: 4/6 = 6/x' },
            { a1: '9', b1: '12', a2: '6', b2: 'x', unk: 'b2', label: 'Redução: 9/6 = 12/x' },
            { a1: '5', b1: '8', a2: 'x', b2: '12', unk: 'a2', label: 'Incógnita em A\'B\': 5/x = 8/12' },
            { a1: '6', b1: 'x', a2: '9', b2: '15', unk: 'b1', label: 'Incógnita em BC: 6/9 = x/15' }
        ];

        activeCalcState.presetsPA = [
            { l1: '3', l2: '6', p1: '12', a1: '8', label: 'Dobro (k = 2): L₁ = 3, L₂ = 6' },
            { l1: '2', l2: '6', p1: '10', a1: '5', label: 'Triplo (k = 3): L₁ = 2, L₂ = 6' },
            { l1: '4', l2: '6', p1: '14', a1: '12', label: 'Razão k = 1,5: L₁ = 4, L₂ = 6' },
            { l1: '8', l2: '4', p1: '28', a1: '40', label: 'Metade (k = 0,5): L₁ = 8, L₂ = 4' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePoligSemelh9AnoKeydown === 'function') handlePoligSemelh9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'tri-semelh-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'fundamental'; // 'fundamental' ou 'casos'
        activeCalcState.unknownSeg = 'bc';         // 'ad', 'db', 'de', 'bc'
        activeCalcState.activePart = 'adVal';

        // Estado Aba 1: Teorema Fundamental da Semelhança (DE // BC)
        activeCalcState.adVal = '4';
        activeCalcState.dbVal = '6';
        activeCalcState.deVal = '5';
        activeCalcState.bcVal = 'x';
        activeCalcState.propChoice = 'direta';     // 'direta' (AD/AB = DE/BC) ou 'armadilha' (AD/DB = DE/BC)
        activeCalcState.crossCoef = '';
        activeCalcState.crossProd = '';
        activeCalcState.xAns = '';
        activeCalcState.fundSolved = null;

        // Estado Aba 2: Casos de Semelhança (AA, LAL, LLL)
        activeCalcState.casoChoice = 'AA';
        activeCalcState.kNum = '';
        activeCalcState.kDen = '';
        activeCalcState.casoXAns = '';
        activeCalcState.casoIdx = 0;

        activeCalcState.presetsFund = [
            { ad: '4', db: '6', de: '5', bc: 'x', unk: 'bc', label: 'Base BC: AD = 4, DB = 6, DE = 5' },
            { ad: '3', db: '6', de: 'x', bc: '12', unk: 'de', label: 'Base DE: AD = 3, DB = 6, BC = 12' },
            { ad: 'x', db: '8', de: '6', bc: '14', unk: 'ad', label: 'Lado AD: DB = 8, DE = 6, BC = 14' },
            { ad: '2', db: '6', de: '1,5', bc: 'x', unk: 'bc', label: 'Sombra/Altura: AD = 2, DB = 6, DE = 1,5' }
        ];

        activeCalcState.presetsCasos = [
            {
                id: 'AA',
                label: 'Caso AA (50° e 70°)',
                desc: 'Dois ângulos homólogos congruentes (Â = D̂ = 50° e B̂ = Ê = 70°)',
                tri1: { a: 5, b: 6, c: 4, angA: '50°', angB: '70°', lblA: '5', lblB: '6', lblC: '4' },
                tri2: { a: 10, b: 12, c: 8, angA: '50°', angB: '70°', lblA: 'x', lblB: '12', lblC: '' },
                kNum: 1, kDen: 2, expX: 10
            },
            {
                id: 'LAL',
                label: 'Caso LAL (Âng. 60°)',
                desc: 'Dois lados proporcionais (4/6 = 6/9 = 2/3) e o ângulo compreendido igual (60°)',
                tri1: { a: 5.3, b: 6, c: 4, angA: '60°', angB: '', lblA: '5', lblB: '6', lblC: '4' },
                tri2: { a: 7.95, b: 9, c: 6, angA: '60°', angB: '', lblA: 'x', lblB: '9', lblC: '6' },
                kNum: 2, kDen: 3, expX: 7.5
            },
            {
                id: 'LLL',
                label: 'Caso LLL (3-4-5)',
                desc: 'Três lados correspondentes proporcionais na mesma razão k',
                tri1: { a: 5, b: 4, c: 3, angA: '', angB: '', lblA: '5', lblB: '4', lblC: '3' },
                tri2: { a: 10, b: 8, c: 6, angA: '', angB: '', lblA: 'x', lblB: '8', lblC: '6' },
                kNum: 1, kDen: 2, expX: 10
            },
            {
                id: 'AA',
                label: 'Caso AA (Retângulo 35°)',
                desc: 'Triângulos retângulos com um ângulo agudo congruente (90° e 35°)',
                tri1: { a: 6.1, b: 5, c: 3.5, angA: '90°', angB: '35°', lblA: '', lblB: '6', lblC: '4' },
                tri2: { a: 9.15, b: 7.5, c: 5.25, angA: '90°', angB: '35°', lblA: '', lblB: '9', lblC: 'x' },
                kNum: 2, kDen: 3, expX: 6
            }
        ];

        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTriSemelh9AnoKeydown === 'function') handleTriSemelh9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'porc-juros-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'sucessivos'; // 'sucessivos' ou 'juros'
        activeCalcState.activePart = 'vIni';

        // Aba 1: Aumentos e Descontos Sucessivos
        activeCalcState.vIni = '200';
        activeCalcState.op1 = '+';
        activeCalcState.p1 = '10';
        activeCalcState.op2 = '+';
        activeCalcState.p2 = '20';
        activeCalcState.f1Ans = '';
        activeCalcState.f2Ans = '';
        activeCalcState.fTotalAns = '';
        activeCalcState.taxaEfetivaAns = '';
        activeCalcState.vFinalAns = '';

        // Aba 2: Juros Simples e Compostos
        activeCalcState.regime = 'compostos'; // 'simples' ou 'compostos'
        activeCalcState.capVal = '1000';
        activeCalcState.taxaVal = '10';
        activeCalcState.tempoVal = '2';
        activeCalcState.iDecAns = '';
        activeCalcState.fatorJurosAns = '';
        activeCalcState.potFatorAns = '';
        activeCalcState.jurosAns = '';
        activeCalcState.montanteAns = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsSuc = [
            { v: '200', op1: '+', p1: '10', op2: '+', p2: '20', label: '+10% e +20% (Base 200)' },
            { v: '500', op1: '+', p1: '20', op2: '-', p2: '20', label: '+20% e -20% (Armadilha)' },
            { v: '1000', op1: '-', p1: '10', op2: '-', p2: '10', label: '-10% e -10% (Desc. Sucessivos)' },
            { v: '400', op1: '-', p1: '25', op2: '+', p2: '20', label: '-25% e +20% (Base 400)' }
        ];
        activeCalcState.presetsJuros = [
            { reg: 'compostos', c: '1000', i: '10', t: '2', label: 'Compostos: R$ 1.000 | 10% | 2m' },
            { reg: 'simples', c: '1000', i: '10', t: '2', label: 'Simples: R$ 1.000 | 10% | 2m' },
            { reg: 'compostos', c: '2000', i: '5', t: '3', label: 'Compostos: R$ 2.000 | 5% | 3m' },
            { reg: 'simples', c: '1500', i: '4', t: '3', label: 'Simples: R$ 1.500 | 4% | 3m' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePorcJuros9AnoKeydown === 'function') handlePorcJuros9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'eventos-prob-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'urna'; // 'urna' ou 'experimentos'
        activeCalcState.activePart = 'azulQty';

        // Aba 1: Urna Visual (Com vs. Sem Reposição)
        activeCalcState.azulQty = '4';
        activeCalcState.vermQty = '6';
        activeCalcState.reposicao = 'sem'; // 'sem' ou 'com'
        activeCalcState.alvoModo = 'aa';   // 'aa', 'av', 'vv', 'va'

        // Aba 2: Experimentos Combinados (Dado, Moeda, Baralho, Caixa)
        activeCalcState.expDesc = 'Dado e Moeda: Par e Cara';
        activeCalcState.expTipo = 'indep'; // 'indep' ou 'dep'
        activeCalcState.e1Fav = '3';
        activeCalcState.e1Tot = '6';
        activeCalcState.e2Fav = '1';
        activeCalcState.e2Tot = '2';

        // Lacunas de Resolução (Comuns às duas abas)
        activeCalcState.tipoChoice = 'dep'; // 'indep' ou 'dep'
        activeCalcState.p1Num = '';
        activeCalcState.p1Den = '';
        activeCalcState.p2Num = '';
        activeCalcState.p2Den = '';
        activeCalcState.resNum = '';
        activeCalcState.resDen = '';
        activeCalcState.resPorc = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsUrna = [
            { a: '4', v: '6', rep: 'sem', alvo: 'aa', label: 'Urna (4A, 6V) • Sem Reposição (A e A)' },
            { a: '4', v: '6', rep: 'com', alvo: 'aa', label: 'Urna (4A, 6V) • Com Reposição (A e A)' },
            { a: '3', v: '5', rep: 'sem', alvo: 'av', label: 'Urna (3A, 5V) • Sem Reposição (A e V)' },
            { a: '5', v: '5', rep: 'com', alvo: 'av', label: 'Urna (5A, 5V) • Com Reposição (A e V)' }
        ];
        activeCalcState.presetsExp = [
            { desc: 'Dado e Moeda: Par e Cara', tipo: 'indep', f1: '3', t1: '6', f2: '1', t2: '2', label: 'Dado e Moeda: Par e Cara' },
            { desc: 'Dois Dados: 6 no 1º e Ímpar no 2º', tipo: 'indep', f1: '1', t1: '6', f2: '3', t2: '6', label: 'Dois Dados: 6 e Ímpar' },
            { desc: 'Baralho (52): Dois Ases s/ reposição', tipo: 'dep', f1: '4', t1: '52', f2: '3', t2: '51', label: 'Baralho (52): 2 Ases s/ rep.' },
            { desc: 'Caixa (6 Choc, 4 Mor): 2 Choc s/ rep.', tipo: 'dep', f1: '6', t1: '10', f2: '5', t2: '9', label: 'Bombons: 2 Choc s/ rep.' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEventosProb9AnoKeydown === 'function') handleEventosProb9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'analise-graficos-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'leitura'; // 'leitura' ou 'enganoso'
        activeCalcState.activePart = 'chartTitle';

        // Aba 1: Leitura e Medidas (Colunas / Segmentos)
        activeCalcState.chartType = 'segmentos'; // 'segmentos' ou 'colunas'
        activeCalcState.chartTitle = 'Vendas Semestrais (unid.)';
        activeCalcState.catsStr = 'Jan, Fev, Mar, Abr';
        activeCalcState.valsStr = '40, 55, 50, 80';
        activeCalcState.maxAns = '';
        activeCalcState.minAns = '';
        activeCalcState.ampAns = '';
        activeCalcState.totalAns = '';
        activeCalcState.mediaAns = '';
        activeCalcState.varPorcAns = '';

        // Aba 2: Análise Crítica — Gráficos Enganosos (Escala Truncada)
        activeCalcState.engTitle = 'Intenção de Voto (%)';
        activeCalcState.engL1 = 'Cand. A';
        activeCalcState.engV1 = '48';
        activeCalcState.engL2 = 'Cand. B';
        activeCalcState.engV2 = '51';
        activeCalcState.engYStart = '45';
        activeCalcState.erroChoice = 'eixo_zero'; // 'eixo_zero', 'largura', 'cores'
        activeCalcState.diffRealAns = '';
        activeCalcState.percRealAns = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsLeitura = [
            { type: 'segmentos', title: 'Vendas Semestrais (unid.)', cats: 'Jan, Fev, Mar, Abr', vals: '40, 55, 50, 80', label: 'Vendas (Segmentos)' },
            { type: 'colunas', title: 'Consumo Energia (kWh)', cats: 'Tri 1, Tri 2, Tri 3, Tri 4', vals: '120, 150, 110, 180', label: 'Consumo (Colunas)' },
            { type: 'segmentos', title: 'Temperatura Média (°C)', cats: 'Seg, Ter, Qua, Qui', vals: '20, 25, 22, 28', label: 'Temperatura (Segmentos)' },
            { type: 'colunas', title: 'Produção Mensal (t)', cats: 'Mai, Jun, Jul, Ago', vals: '200, 160, 240, 300', label: 'Produção (Colunas)' }
        ];
        activeCalcState.presetsEnganoso = [
            { title: 'Intenção de Voto (%)', l1: 'Cand. A', v1: '48', l2: 'Cand. B', v2: '51', y0: '45', label: 'Votos: 48% vs 51% (Eixo em 45)' },
            { title: 'Lucro Anual (R$ mil)', l1: '2024', v1: '98', l2: '2025', v2: '101', y0: '95', label: 'Lucro: 98 vs 101 (Eixo em 95)' },
            { title: 'Taxa de Aprovação (%)', l1: 'Turma 1', v1: '82', l2: 'Turma 2', v2: '86', y0: '80', label: 'Aprovação: 82% vs 86% (Eixo em 80)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAnaliseGraficos9AnoKeydown === 'function') handleAnaliseGraficos9AnoKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'plan-pesquisa-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'tipo'; // 'tipo' ou 'estratificada'
        activeCalcState.activePart = 'pesqTema';

        // Aba 1: Tipo de Pesquisa (Censo vs. Amostral) e Fração Amostral
        activeCalcState.pesqTema = 'Eleição do Grêmio Estudantil';
        activeCalcState.popTotal = '800';
        activeCalcState.amostraTotal = '80';
        activeCalcState.tipoChoice = 'amostral'; // 'censo' ou 'amostral'
        activeCalcState.fracNum = '';
        activeCalcState.fracDen = '';
        activeCalcState.percAmostraAns = '';

        // Aba 2: Amostragem Estratificada Proporcional
        activeCalcState.estTitulo = 'Pesquisa Escolar por Série';
        activeCalcState.estNomes = '6º Ano, 7º Ano, 8º Ano';
        activeCalcState.estPops = '180, 150, 120';
        activeCalcState.estAmostraAlvo = '45';
        activeCalcState.estPopTotalAns = '';
        activeCalcState.estTaxaAns = '';
        activeCalcState.estAns0 = '';
        activeCalcState.estAns1 = '';
        activeCalcState.estAns2 = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsTipo = [
            { tema: 'Eleição do Grêmio Estudantil', pop: '800', amo: '80', label: 'Grêmio Escolar (80 de 800)' },
            { tema: 'Teste Destrutivo de Lâmpadas (Lote)', pop: '5000', amo: '100', label: 'Teste Lâmpadas (100 de 5.000)' },
            { tema: 'Censo Demográfico Municipal', pop: '12000', amo: '12000', label: 'Censo Municipal (100%)' },
            { tema: 'Satisfação dos Clientes da Cantina', pop: '400', amo: '60', label: 'Cantina (60 de 400)' }
        ];
        activeCalcState.presetsEst = [
            { titulo: 'Pesquisa Escolar por Série', nomes: '6º Ano, 7º Ano, 8º Ano', pops: '180, 150, 120', alvo: '45', label: 'Escola (450 alunos → Amostra 45)' },
            { titulo: 'Clima Organizacional da Empresa', nomes: 'Fábrica, Vendas, Gestão', pops: '240, 100, 60', alvo: '80', label: 'Empresa (400 func. → Amostra 80)' },
            { titulo: 'Assembleia de Condomínio', nomes: 'Bloco A, Bloco B, Bloco C', pops: '100, 75, 75', alvo: '50', label: 'Condomínio (250 mor. → Amostra 50)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePlanPesquisa9AnoKeydown === 'function') handlePlanPesquisa9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'teo-pitagoras-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'calcular'; // 'calcular' ou 'verificar'
        activeCalcState.activePart = 'sideB';

        // Aba 1: Calcular lado desconhecido (a² = b² + c²)
        activeCalcState.sideA = 'x';
        activeCalcState.sideB = '3';
        activeCalcState.sideC = '4';
        activeCalcState.f_a = '';
        activeCalcState.f_b = '';
        activeCalcState.f_c = '';
        activeCalcState.sq1 = '';
        activeCalcState.sq2 = '';
        activeCalcState.xSq = '';
        activeCalcState.ansX = '';
        activeCalcState.analysis = null;

        // Aba 2: Verificar Triângulo Retângulo (Recíproca)
        activeCalcState.vSide1 = '3';
        activeCalcState.vSide2 = '4';
        activeCalcState.vSide3 = '5';
        activeCalcState.verA2 = '';
        activeCalcState.verBC2 = '';
        activeCalcState.classChoice = 'retangulo'; // 'retangulo', 'acutangulo', 'obtusangulo'
        activeCalcState.verAnalysis = null;

        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsCalc = [
            { a: 'x', b: '3', c: '4', label: 'Triângulo 3-4-5 (Achar a)' },
            { a: 'x', b: '5', c: '12', label: 'Triângulo 5-12-13 (Achar a)' },
            { a: '10', b: 'x', c: '8', label: 'Triângulo 6-8-10 (Achar Cateto b)' },
            { a: '13', b: '5', c: 'x', label: 'Triângulo 5-12-13 (Achar Cateto c)' },
            { a: 'x', b: '4', c: '4', label: 'Diagonal Quadrado (b=4, c=4)' },
            { a: '7', b: '3', c: 'x', label: 'Raiz Irracional (a=7, b=3)' }
        ];

        activeCalcState.presetsVer = [
            { s1: '3', s2: '4', s3: '5', label: 'Lados 3, 4 e 5 (Retângulo)' },
            { s1: '6', s2: '8', s3: '10', label: 'Lados 6, 8 e 10 (Retângulo)' },
            { s1: '5', s2: '7', s3: '9', label: 'Lados 5, 7 e 9 (Obtusângulo)' },
            { s1: '4', s2: '5', s3: '6', label: 'Lados 4, 5 e 6 (Acutângulo)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTeoPitagoras9AnoKeydown === 'function') handleTeoPitagoras9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'aplic-pitagoras-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'quadrado'; // 'quadrado', 'retangulo', 'equilatero', 'pratica'
        activeCalcState.activePart = 'ladoQ';

        // Aba 1: Diagonal do Quadrado
        activeCalcState.ladoQ = '5';
        activeCalcState.in_q1 = '';
        activeCalcState.in_q2 = '';
        activeCalcState.in_qSq1 = '';
        activeCalcState.in_qSq2 = '';
        activeCalcState.in_qTotal = '';
        activeCalcState.in_qAns = '';

        // Aba 2: Diagonal do Retângulo
        activeCalcState.retB = '8';
        activeCalcState.retH = '6';
        activeCalcState.in_rb = '';
        activeCalcState.in_rh = '';
        activeCalcState.in_rSq1 = '';
        activeCalcState.in_rSq2 = '';
        activeCalcState.in_rTotal = '';
        activeCalcState.in_rAns = '';

        // Aba 3: Altura do Triângulo Equilátero
        activeCalcState.eqL = '6';
        activeCalcState.in_eqHalf = '';
        activeCalcState.in_eqHyp = '';
        activeCalcState.in_eqCat = '';
        activeCalcState.in_eqSq1 = '';
        activeCalcState.in_eqSq2 = '';
        activeCalcState.in_eqTotal = '';
        activeCalcState.in_eqAns = '';

        // Aba 4: Situações-Problema (Prática)
        activeCalcState.pTitle = 'Escada apoiada no Prédio (Achar Altura)';
        activeCalcState.pHyp = '5';
        activeCalcState.pWall = 'x';
        activeCalcState.pGround = '3';
        activeCalcState.in_pa = '';
        activeCalcState.in_pb = '';
        activeCalcState.in_pc = '';
        activeCalcState.in_pSq1 = '';
        activeCalcState.in_pSq2 = '';
        activeCalcState.in_pTotal = '';
        activeCalcState.in_pAns = '';

        activeCalcState.analysis = null;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsQuad = [
            { l: '5', label: 'Quadrado ℓ = 5 cm (d = 5√2)' },
            { l: '4', label: 'Quadrado ℓ = 4 cm (d = 4√2)' },
            { l: '6', label: 'Quadrado ℓ = 6 m (d = 6√2)' },
            { l: '10', label: 'Quadrado ℓ = 10 cm (d = 10√2)' }
        ];

        activeCalcState.presetsRet = [
            { b: '8', h: '6', label: 'Retângulo 8 × 6 (d = 10)' },
            { b: '12', h: '5', label: 'Retângulo 12 × 5 (d = 13)' },
            { b: '4', h: '3', label: 'Retângulo 4 × 3 (d = 5)' },
            { b: '6', h: '4', label: 'Retângulo 6 × 4 (d = 2√13)' }
        ];

        activeCalcState.presetsEq = [
            { l: '6', label: 'Triângulo ℓ = 6 cm (h = 3√3)' },
            { l: '8', label: 'Triângulo ℓ = 8 cm (h = 4√3)' },
            { l: '10', label: 'Triângulo ℓ = 10 cm (h = 5√3)' },
            { l: '4', label: 'Triângulo ℓ = 4 cm (h = 2√3)' }
        ];

        activeCalcState.presetsPrat = [
            { title: 'Escada apoiada no Prédio (Achar Altura)', hyp: '5', wall: 'x', gnd: '3', label: 'Escada 5 m a 3 m do prédio' },
            { title: 'Escada até a Janela (Achar Escada)', hyp: 'x', wall: '8', gnd: '6', label: 'Janela a 8 m e base a 6 m' },
            { title: 'Cabo de Aço na Torre (Achar Cabo)', hyp: 'x', wall: '12', gnd: '5', label: 'Torre de 12 m e cabo a 5 m' },
            { title: 'Rampa de Acesso (Achar Projeção)', hyp: '10', wall: '6', gnd: 'x', label: 'Rampa de 10 m e altura 6 m' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAplicPitagoras9AnoKeydown === 'function') handleAplicPitagoras9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'rel-triang-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'altura'; // 'altura', 'cateto', 'produto', 'completo'
        activeCalcState.activePart = 'mVal';

        // Aba 1: Altura e Projeções (h² = m · n)
        activeCalcState.hVal = 'x';
        activeCalcState.mVal = '4';
        activeCalcState.nVal = '9';
        activeCalcState.f_h = '';
        activeCalcState.f_m = '';
        activeCalcState.f_n = '';

        // Aba 2: Cateto e Projeção (c² = a · m ou b² = a · n)
        activeCalcState.catChoice = 'c'; // 'c' (usa projeção m) ou 'b' (usa projeção n)
        activeCalcState.catVal = 'x';
        activeCalcState.hipVal = '9';
        activeCalcState.projVal = '4';
        activeCalcState.f_cat = '';
        activeCalcState.f_hip = '';
        activeCalcState.f_proj = '';

        // Aba 3: Produto dos Catetos (a · h = b · c)
        activeCalcState.p_a = '10';
        activeCalcState.p_h = 'x';
        activeCalcState.p_b = '8';
        activeCalcState.p_c = '6';
        activeCalcState.f_pa = '';
        activeCalcState.f_ph = '';
        activeCalcState.f_pb = '';
        activeCalcState.f_pc = '';

        // Campos intermediários compartilhados (Abas 1, 2 e 3)
        activeCalcState.in_step1 = '';
        activeCalcState.in_final = '';

        // Aba 4: Completo (Dados catetos b e c -> achar a, h, m, n)
        activeCalcState.compB = '8';
        activeCalcState.compC = '6';
        activeCalcState.compAnsA = '';
        activeCalcState.compAnsH = '';
        activeCalcState.compAnsM = '';
        activeCalcState.compAnsN = '';

        activeCalcState.analysis = null;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsAlt = [
            { h: 'x', m: '4', n: '9', label: 'h = x, m = 4, n = 9 (h = 6)' },
            { h: 'x', m: '2', n: '8', label: 'h = x, m = 2, n = 8 (h = 4)' },
            { h: '6', m: '3', n: 'x', label: 'h = 6, m = 3, n = x (n = 12)' },
            { h: '12', m: 'x', n: '16', label: 'h = 12, m = x, n = 16 (m = 9)' }
        ];

        activeCalcState.presetsCat = [
            { choice: 'c', cat: 'x', hip: '9', proj: '4', label: 'c² = a·m (a = 9, m = 4 → c = 6)' },
            { choice: 'b', cat: 'x', hip: '16', proj: '9', label: 'b² = a·n (a = 16, n = 9 → b = 12)' },
            { choice: 'c', cat: '6', hip: '12', proj: 'x', label: 'c² = a·m (c = 6, a = 12 → m = 3)' },
            { choice: 'b', cat: '10', hip: 'x', proj: '4', label: 'b² = a·n (b = 10, n = 4 → a = 25)' }
        ];

        activeCalcState.presetsProd = [
            { a: '10', h: 'x', b: '8', c: '6', label: 'a = 10, b = 8, c = 6 (h = 4,8)' },
            { a: '13', h: 'x', b: '12', c: '5', label: 'a = 13, b = 12, c = 5 (h = 60/13)' },
            { a: '15', h: '6', b: '10', c: 'x', label: 'a = 15, h = 6, b = 10 (c = 9)' },
            { a: 'x', h: '4', b: '5', c: '8', label: 'h = 4, b = 5, c = 8 (a = 10)' }
        ];

        activeCalcState.presetsComp = [
            { b: '8', c: '6', label: 'Catetos b = 8 e c = 6 (a = 10)' },
            { b: '12', c: '5', label: 'Catetos b = 12 e c = 5 (a = 13)' },
            { b: '4', c: '3', label: 'Catetos b = 4 e c = 3 (a = 5)' },
            { b: '15', c: '20', label: 'Catetos b = 15 e c = 20 (a = 25)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRelTriang9AnoKeydown === 'function') handleRelTriang9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'comp-arco-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'calcular'; // 'calcular' ou 'inverso'
        activeCalcState.piMode = '3,14';       // '3,14', '3' ou 'pi'
        activeCalcState.activePart = 'raioVal';

        // Aba 1: Calcular Comprimento do Arco (ℓ = (α / 360°) · 2πr)
        activeCalcState.raioVal = '6';
        activeCalcState.angVal = '60';
        activeCalcState.f_ang = '';
        activeCalcState.f_raio = '';
        activeCalcState.in_simpNum = '';
        activeCalcState.in_simpDen = '';
        activeCalcState.in_circTotal = '';
        activeCalcState.in_final = '';

        // Aba 2: Descobrir Ângulo (α) ou Raio (r)
        activeCalcState.invMode = 'achar_ang'; // 'achar_ang' ou 'achar_raio'
        activeCalcState.invL = '31,4';
        activeCalcState.invR = '15';
        activeCalcState.invAng = 'x';
        activeCalcState.f_invL = '';
        activeCalcState.f_invAng = '';
        activeCalcState.f_invR = '';
        activeCalcState.in_prodLeft = '';
        activeCalcState.in_coefRight = '';
        activeCalcState.in_invFinal = '';

        activeCalcState.analysis = null;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsArc = [
            { r: '6', ang: '60', pi: '3,14', label: 'r = 6 cm, α = 60° (π = 3,14)' },
            { r: '10', ang: '90', pi: '3,14', label: 'r = 10 cm, α = 90° (π = 3,14)' },
            { r: '8', ang: '45', pi: 'pi', label: 'r = 8 cm, α = 45° (Em função de π)' },
            { r: '9', ang: '120', pi: '3', label: 'r = 9 cm, α = 120° (π = 3)' }
        ];

        activeCalcState.presetsInv = [
            { mode: 'achar_ang', l: '31,4', r: '15', ang: 'x', pi: '3,14', label: 'Achar α: ℓ = 31,4 cm, r = 15 cm' },
            { mode: 'achar_raio', l: '15,7', r: 'x', ang: '90', pi: '3,14', label: 'Achar r: ℓ = 15,7 cm, α = 90°' },
            { mode: 'achar_ang', l: '4π', r: '12', ang: 'x', pi: 'pi', label: 'Achar α: ℓ = 4π cm, r = 12 cm' },
            { mode: 'achar_raio', l: '3π', r: 'x', ang: '60', pi: 'pi', label: 'Achar r: ℓ = 3π cm, α = 60°' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCompArco9AnoKeydown === 'function') handleCompArco9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'rel-cordas-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'numerico'; // 'numerico' ou 'algebrico'
        activeCalcState.activePart = 'nPA';

        // Aba 1: Cálculo Numérico (PA · PB = PC · PD)
        activeCalcState.nPA = '4';
        activeCalcState.nPB = 'x';
        activeCalcState.nPC = '3';
        activeCalcState.nPD = '8';
        activeCalcState.f_pa = '';
        activeCalcState.f_pb = '';
        activeCalcState.f_pc = '';
        activeCalcState.f_pd = '';
        activeCalcState.in_coef = '';
        activeCalcState.in_prod = '';
        activeCalcState.in_final = '';

        // Aba 2: Aplicação Algébrica
        activeCalcState.algPA = 'x + 2';
        activeCalcState.algPB = '4';
        activeCalcState.algPC = '6';
        activeCalcState.algPD = '4';
        activeCalcState.algExpLeft = '';
        activeCalcState.algExpRight = '';
        activeCalcState.algAnsX = '';
        activeCalcState.algAnsAB = '';
        activeCalcState.algAnsCD = '';

        activeCalcState.analysis = null;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsNum = [
            { pa: '4', pb: 'x', pc: '3', pd: '8', label: '4 · x = 3 · 8 (x = 6)' },
            { pa: '6', pb: '5', pc: 'x', pd: '10', label: '6 · 5 = x · 10 (x = 3)' },
            { pa: 'x', pb: '8', pc: '4', pd: '6', label: 'x · 8 = 4 · 6 (x = 3)' },
            { pa: '5', pb: '3', pc: '2', pd: 'x', label: 'Decimais: 5 · 3 = 2 · x (x = 7,5)' }
        ];

        activeCalcState.presetsAlg = [
            { pa: 'x + 2', pb: '4', pc: '6', pd: '4', label: '4(x + 2) = 6 · 4 (x = 4)' },
            { pa: 'x + 3', pb: '4', pc: 'x + 1', pd: '6', label: '4(x + 3) = 6(x + 1) (x = 3)' },
            { pa: '2x - 1', pb: '3', pc: 'x + 4', pd: '3', label: '3(2x - 1) = 3(x + 4) (x = 5)' },
            { pa: 'x', pb: 'x + 5', pc: 'x + 1', pd: 'x + 3', label: 'x(x + 5) = (x + 1)(x + 3) (x = 3)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRelCordas9AnoKeydown === 'function') handleRelCordas9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'sec-tang-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'secantes'; // 'secantes', 'sec_tan', 'tangentes'
        activeCalcState.activePart = 's_pa';

        // Aba 1: Duas Secantes (PA · PB = PC · PD)
        activeCalcState.s_pa = '4';
        activeCalcState.s_ab = 'x';
        activeCalcState.s_pc = '3';
        activeCalcState.s_cd = '9';
        activeCalcState.in_pb = '';
        activeCalcState.in_pd = '';
        activeCalcState.in_sLeft = '';
        activeCalcState.in_sRight = '';
        activeCalcState.in_sFinal = '';

        // Aba 2: Secante e Tangente (PT² = PA · PB)
        activeCalcState.st_pt = 'x';
        activeCalcState.st_pa = '4';
        activeCalcState.st_ab = '5';
        activeCalcState.in_stPB = '';
        activeCalcState.in_stLeft = '';
        activeCalcState.in_stRight = '';
        activeCalcState.in_stFinal = '';

        // Aba 3: Duas Tangentes (PA = PB)
        activeCalcState.tanPA = '3x - 5';
        activeCalcState.tanPB = 'x + 11';
        activeCalcState.in_tanX = '';
        activeCalcState.in_tanSeg = '';

        activeCalcState.analysis = null;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsSec = [
            { pa: '4', ab: 'x', pc: '3', pd: '9', label: 'PA = 4, AB = x, PC = 3, CD = 9 (x = 5)' },
            { pa: '3', ab: '5', pc: '4', pd: 'x', label: 'PA = 3, AB = 5, PC = 4, CD = x (x = 2)' },
            { pa: 'x', ab: '5', pc: '4', pd: '5', label: 'PA = x, AB = 5, PC = 4, CD = 5 (2º Grau → x = 4)' },
            { pa: '6', ab: 'x', pc: '5', pd: '7', label: 'PA = 6, AB = x, PC = 5, CD = 7 (x = 4)' }
        ];

        activeCalcState.presetsSecTan = [
            { pt: 'x', pa: '4', ab: '5', label: 'PT = x, PA = 4, AB = 5 (x = 6)' },
            { pt: '6', pa: '4', ab: 'x', label: 'PT = 6, PA = 4, AB = x (x = 5)' },
            { pt: '8', pa: 'x', ab: '12', label: 'PT = 8, PA = x, AB = 12 (2º Grau → x = 4)' },
            { pt: 'x', pa: '3', ab: '5', label: 'PT = x, PA = 3, AB = 5 (Raiz → x = 2√6)' }
        ];

        activeCalcState.presetsTan = [
            { pa: '3x - 5', pb: 'x + 11', label: 'PA = 3x - 5 e PB = x + 11 (x = 8)' },
            { pa: '2x + 3', pb: '15', label: 'PA = 2x + 3 e PB = 15 (x = 6)' },
            { pa: '4x - 7', pb: '2x + 9', label: 'PA = 4x - 7 e PB = 2x + 9 (x = 8)' },
            { pa: '5x - 12', pb: '2x + 6', label: 'PA = 5x - 12 e PB = 2x + 6 (x = 6)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleSecTang9AnoKeydown === 'function') handleSecTang9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'polig-ins-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'dado_raio'; // 'dado_raio' ou 'inverso'
        activeCalcState.polyN = 3;               // 3 (Triângulo Eq.), 4 (Quadrado), 6 (Hexágono Reg.)
        activeCalcState.activePart = 'raioVal';

        // Aba 1: Dado o Raio (R) -> Ângulo Central, Lado (ℓn) e Apótema (an)
        activeCalcState.raioVal = '6';
        activeCalcState.in_angCent = '';
        activeCalcState.in_lado = '';
        activeCalcState.in_apot = '';

        // Aba 2: Modo Inverso (Dado Lado ou Apótema -> Descobrir Raio R e o outro elemento)
        activeCalcState.invGivenType = 'lado'; // 'lado' ou 'apotema'
        activeCalcState.invGivenVal = '6√3';
        activeCalcState.in_invR = '';
        activeCalcState.in_invOther = '';

        activeCalcState.analysis = null;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsRaio = [
            { n: 3, r: '6', label: 'Triâng. Equilátero (R = 6)' },
            { n: 4, r: '4', label: 'Quadrado Inscrito (R = 4)' },
            { n: 6, r: '8', label: 'Hexágono Regular (R = 8)' },
            { n: 3, r: '10', label: 'Triâng. Equilátero (R = 10)' },
            { n: 4, r: '5', label: 'Quadrado Inscrito (R = 5)' },
            { n: 6, r: '5', label: 'Hexágono Regular (R = 5)' }
        ];

        activeCalcState.presetsInv = [
            { n: 3, type: 'lado', val: '6√3', label: 'Triâng. (ℓ₃ = 6√3 → R = 6)' },
            { n: 4, type: 'lado', val: '8√2', label: 'Quadrado (ℓ₄ = 8√2 → R = 8)' },
            { n: 6, type: 'apotema', val: '4√3', label: 'Hexágono (a₆ = 4√3 → R = 8)' },
            { n: 3, type: 'apotema', val: '5', label: 'Triâng. (a₃ = 5 → R = 10)' },
            { n: 6, type: 'lado', val: '7', label: 'Hexágono (ℓ₆ = 7 → R = 7)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePoligIns9AnoKeydown === 'function') handlePoligIns9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'const-polig-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'inscrito'; // 'inscrito' (Raio R) ou 'lado' (Segmento ℓ)
        activeCalcState.polyN = 6;              // Número de lados (3 a 12)
        activeCalcState.activePart = 'raioVal';

        // Aba 1: Construção Inscrita (Compasso e Transferidor a partir do Raio R)
        activeCalcState.raioVal = '5';
        activeCalcState.in_ac = '';
        activeCalcState.in_v1 = '';
        activeCalcState.in_v2 = '';
        activeCalcState.in_v3 = '';

        // Aba 2: Construção pelo Lado (Régua e Transferidor a partir do Lado ℓ)
        activeCalcState.ladoVal = '4';
        activeCalcState.in_si = '';
        activeCalcState.in_ai = '';
        activeCalcState.in_ae = '';
        activeCalcState.in_perim = '';

        activeCalcState.analysis = null;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsList = [
            { n: 3, r: '5', l: '6', label: 'Triângulo Equilátero (n = 3)' },
            { n: 4, r: '5', l: '5', label: 'Quadrado (n = 4)' },
            { n: 5, r: '5', l: '4', label: 'Pentágono Regular (n = 5)' },
            { n: 6, r: '5', l: '4', label: 'Hexágono Regular (n = 6)' },
            { n: 8, r: '6', l: '3', label: 'Octógono Regular (n = 8)' },
            { n: 10, r: '6', l: '3', label: 'Decágono Regular (n = 10)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleConstPolig9AnoKeydown === 'function') handleConstPolig9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'area-polig-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.nVal = '6';
        activeCalcState.lVal = '4';
        activeCalcState.aVal = '3,5';
        activeCalcState.unit = 'cm';
        activeCalcState.activePart = 'nVal';

        activeCalcState.pAns = '';
        activeCalcState.areaTop = '';
        activeCalcState.areaBot = '';
        activeCalcState.areaAns = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { n: '6', l: '4', a: '3,5', u: 'cm', label: 'Hexágono (n=6, ℓ=4, a=3,5)' },
            { n: '5', l: '6', a: '4,1', u: 'm', label: 'Pentágono (n=5, ℓ=6, a=4,1)' },
            { n: '8', l: '5', a: '6', u: 'dm', label: 'Octógono (n=8, ℓ=5, a=6)' },
            { n: '10', l: '3', a: '4,6', u: 'cm', label: 'Decágono (n=10, ℓ=3, a=4,6)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAreaPolig9AnoKeydown === 'function') handleAreaPolig9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'area-circ-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'circulo'; // 'circulo', 'setor', 'coroa'
        activeCalcState.piMode = '3,14';       // '3,14', '3', 'pi'
        activeCalcState.unit = 'cm';
        activeCalcState.rVal = '10';           // Raio / Raio Maior (Coroa)
        activeCalcState.angVal = '90';         // Ângulo (Setor)
        activeCalcState.rInVal = '6';          // Raio Menor (Coroa)
        activeCalcState.activePart = 'rVal';

        activeCalcState.step1Ans = '';         // R² ou (R² - r²)
        activeCalcState.step2Ans = '';         // Fração Simplificada (Setor) ou Multiplicação Intermédia
        activeCalcState.finalAns = '';         // Resultado Final

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsCirculo = [
            { r: '10', pi: '3,14', u: 'cm', label: 'Círculo R = 10 (π = 3,14)' },
            { r: '5', pi: '3', u: 'm', label: 'Círculo R = 5 (π = 3)' },
            { r: '8', pi: 'pi', u: 'cm', label: 'Círculo R = 8 (Deixar π)' }
        ];
        activeCalcState.presetsSetor = [
            { r: '12', a: '90', pi: '3,14', u: 'cm', label: 'Setor R = 12, α = 90°' },
            { r: '6', a: '60', pi: '3', u: 'm', label: 'Setor R = 6, α = 60° (π = 3)' },
            { r: '10', a: '45', pi: 'pi', u: 'cm', label: 'Setor R = 10, α = 45° (Deixar π)' }
        ];
        activeCalcState.presetsCoroa = [
            { rOut: '10', rIn: '6', pi: '3,14', u: 'cm', label: 'Coroa R = 10, r = 6' },
            { rOut: '5', rIn: '3', pi: '3', u: 'm', label: 'Coroa R = 5, r = 3 (π = 3)' },
            { rOut: '8', rIn: '4', pi: 'pi', u: 'cm', label: 'Coroa R = 8, r = 4 (Deixar π)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAreaCirc9AnoKeydown === 'function') handleAreaCirc9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'proj-ort-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'vistas'; // 'vistas' (Vistas Ortogonais 3D) ou 'projecao' (Projeção no Plano)
        activeCalcState.presetIdx = 0;
        activeCalcState.cursorR = 2;
        activeCalcState.cursorC = 0;

        // Presets de Empilhamento 3x3 (r: trás->frente [0..2], c: esq->dir [0..2])
        activeCalcState.presetsVistas = [
            {
                label: 'Escada em L',
                grid: [
                    [3, 1, 0],
                    [2, 1, 0],
                    [1, 0, 0]
                ]
            },
            {
                label: 'Torre de Canto',
                grid: [
                    [3, 2, 1],
                    [2, 1, 0],
                    [1, 0, 0]
                ]
            },
            {
                label: 'Bloco Assimétrico',
                grid: [
                    [2, 0, 2],
                    [2, 1, 1],
                    [1, 0, 0]
                ]
            },
            {
                label: 'Ponte / Arco',
                grid: [
                    [2, 2, 2],
                    [0, 0, 0],
                    [1, 0, 1]
                ]
            }
        ];

        // Copia matriz inicial
        activeCalcState.cubeGrid = activeCalcState.presetsVistas[0].grid.map(row => [...row]);

        // Grelhas 3x3 de resposta do aluno (0 = vazio, 1 = pintado)
        activeCalcState.ansFront = [[0,0,0],[0,0,0],[0,0,0]];
        activeCalcState.ansTop   = [[0,0,0],[0,0,0],[0,0,0]];
        activeCalcState.ansSide  = [[0,0,0],[0,0,0],[0,0,0]];
        activeCalcState.checkedWrong = false;

        // Estado Aba 2: Projeção Ortogonal de Trajeto 3D no Plano Base (3x3)
        activeCalcState.projPresetIdx = 0;
        activeCalcState.presetsProj = [
            {
                label: 'Trajeto 1: Sobe Frente → Topo → Desce',
                desc: 'Parte de (2,0), sobe verticalmente até o topo, avança para o fundo (0,0), cruza à direita (0,2) e desce até a base.',
                path3D: [
                    { r: 2, c: 0, z: 0 },
                    { r: 2, c: 0, z: 2 },
                    { r: 0, c: 0, z: 2 },
                    { r: 0, c: 2, z: 2 },
                    { r: 0, c: 2, z: 0 }
                ],
                expectedGrid: [
                    [1, 1, 1],
                    [1, 0, 0],
                    [1, 0, 0]
                ]
            },
            {
                label: 'Trajeto 2: Degrau Central',
                desc: 'Parte de (2,1), sobe ao nível 1, avança ao centro (1,1), sobe ao nível 2 e vai até o fundo (0,1).',
                path3D: [
                    { r: 2, c: 1, z: 0 },
                    { r: 2, c: 1, z: 1 },
                    { r: 1, c: 1, z: 1 },
                    { r: 1, c: 1, z: 2 },
                    { r: 0, c: 1, z: 2 }
                ],
                expectedGrid: [
                    [0, 1, 0],
                    [0, 1, 0],
                    [0, 1, 0]
                ]
            },
            {
                label: 'Trajeto 3: Queda Vertical Pura',
                desc: 'Segmento vertical suspenso diretamente acima da célula frontal-direita (2,2), indo de z = 2 até z = 0.',
                path3D: [
                    { r: 2, c: 2, z: 2 },
                    { r: 2, c: 2, z: 0 }
                ],
                expectedGrid: [
                    [0, 0, 0],
                    [0, 0, 0],
                    [0, 0, 1]
                ]
            }
        ];
        activeCalcState.ansProjGrid = [[0,0,0],[0,0,0],[0,0,0]];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProjOrt9AnoKeydown === 'function') handleProjOrt9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'volume-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'retangular'; // 'retangular', 'triangular', 'cilindro'
        activeCalcState.unit = 'cm';
        activeCalcState.piMode = '3,14';         // '3,14', '3', 'pi'
        activeCalcState.activePart = 'p_a';

        // Aba 1: Prisma Retangular / Cubo
        activeCalcState.p_a = '5';
        activeCalcState.p_b = '3';
        activeCalcState.p_h = '4';

        // Aba 2: Prisma Triangular
        activeCalcState.t_b = '6';
        activeCalcState.t_ht = '4';
        activeCalcState.t_H = '10';

        // Aba 3: Cilindro Reto
        activeCalcState.c_r = '5';
        activeCalcState.c_h = '10';

        // Respostas das fases intermediárias e final
        activeCalcState.abAns = '';
        activeCalcState.volAns = '';
        activeCalcState.isAbWrong = false;
        activeCalcState.isVolWrong = false;
        activeCalcState.analysis = null;

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsRet = [
            { a: '5', b: '3', h: '4', u: 'cm', label: 'Paralelepípedo (5 × 3 × 4)' },
            { a: '4', b: '4', h: '4', u: 'cm', label: 'Cubo (aresta = 4 cm)' },
            { a: '10', b: '6', h: '5', u: 'dm', label: 'Caixa d\'Água (10 × 6 × 5 dm)' },
            { a: '8', b: '2,5', h: '6', u: 'm', label: 'Bloco Decimal (8 × 2,5 × 6 m)' }
        ];
        activeCalcState.presetsTri = [
            { b: '6', ht: '4', H: '10', u: 'cm', label: 'Prisma Triang. (b=6, h=4, H=10)' },
            { b: '8', ht: '5', H: '12', u: 'cm', label: 'Prisma Triang. (b=8, h=5, H=12)' },
            { b: '3', ht: '4', H: '7', u: 'm', label: 'Rampa Triangular (3 × 4, H=7)' }
        ];
        activeCalcState.presetsCil = [
            { r: '5', h: '10', pi: '3,14', u: 'cm', label: 'Cilindro (r=5, h=10, π=3,14)' },
            { r: '4', h: '6', pi: '3', u: 'dm', label: 'Cilindro (r=4, h=6, π=3)' },
            { r: '3', h: '8', pi: 'pi', u: 'cm', label: 'Cilindro (r=3, h=8, deixar π)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleVolume9AnoKeydown === 'function') handleVolume9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'dominio-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'diagrama'; // 'diagrama' ou 'grafico'
        activeCalcState.activePart = 'setAStr';

        // Estado Aba 1: Diagrama de Flechas e Lei de Formação
        activeCalcState.setAStr = '0, 1, 2, 3';
        activeCalcState.lawStr = '2x + 1';
        activeCalcState.distractors = [2, 9];
        activeCalcState.parsedA = [0, 1, 2, 3];
        activeCalcState.parsedB = [1, 2, 3, 5, 7, 9];
        activeCalcState.expectedY = [1, 3, 5, 7];
        activeCalcState.userY = ['', '', '', ''];
        activeCalcState.inDom = '';
        activeCalcState.inCod = '';
        activeCalcState.inImg = '';
        activeCalcState.errorMsg = '';

        activeCalcState.presetDiagIdx = 0;
        activeCalcState.presetsDiag = [
            { a: '0, 1, 2, 3', law: '2x + 1', dist: [2, 9], label: 'f(x) = 2x + 1 (Afim)' },
            { a: '-2, -1, 0, 1, 2', law: 'x^2', dist: [2, 9], label: 'f(x) = x² (Quadrática)' },
            { a: '1, 2, 3', law: '3x - 2', dist: [2, 10], label: 'f(x) = 3x - 2 (Linear)' },
            { a: '1, 2, 3, 4', law: '10 - 2x', dist: [0, 10], label: 'f(x) = 10 - 2x (Decrescente)' }
        ];

        // Estado Aba 2: Leitura Gráfica (Projeção nos Eixos x e y)
        activeCalcState.presetGrafIdx = 0;
        activeCalcState.presetsGraf = [
            {
                label: 'Segmento Crescente [-2, 4]',
                desc: 'Segmento de reta que liga o ponto A(-2, -1) ao ponto B(4, 3).',
                type: 'line',
                pts: [{ x: -2, y: -1 }, { x: 4, y: 3 }],
                dMin: -2, dMax: 4,
                iMin: -1, iMax: 3
            },
            {
                label: 'Trajeto em V [-3, 3]',
                desc: 'Linha poligonal que parte de (-3, 4), desce até o vértice (0, -2) e sobe até (3, 2).',
                type: 'polyline',
                pts: [{ x: -3, y: 4 }, { x: 0, y: -2 }, { x: 3, y: 2 }],
                dMin: -3, dMax: 3,
                iMin: -2, iMax: 4
            },
            {
                label: 'Arco de Parábola [-1, 3]',
                desc: 'Curva quadrática f(x) = x² - 2x - 2 definida no intervalo de x = -1 até x = 3.',
                type: 'parabola',
                a: 1, b: -2, c: -2,
                xStart: -1, xEnd: 3,
                pts: [{ x: -1, y: 1 }, { x: 1, y: -3 }, { x: 3, y: 1 }],
                dMin: -1, dMax: 3,
                iMin: -3, iMax: 1
            },
            {
                label: 'Segmento Decrescente [-1, 5]',
                desc: 'Segmento de reta decrescente que liga o ponto A(-1, 4) ao ponto B(5, -2).',
                type: 'line',
                pts: [{ x: -1, y: 4 }, { x: 5, y: -2 }],
                dMin: -1, dMax: 5,
                iMin: -2, iMax: 4
            }
        ];

        activeCalcState.inDxMin = '';
        activeCalcState.inDxMax = '';
        activeCalcState.inIyMin = '';
        activeCalcState.inIyMax = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleDomImg9AnoKeydown === 'function') handleDomImg9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'func-afim-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'lei_grafico'; // 'lei_grafico' ou 'dois_pontos'
        activeCalcState.activePart = 'coefA';

        // Estado Aba 1: Lei f(x) = ax + b -> Coeficientes, Classificação e Gráfico
        activeCalcState.coefA = '2';
        activeCalcState.coefB = '-1';
        activeCalcState.inA = '';
        activeCalcState.inB = '';
        activeCalcState.growthChoice = 'crescente'; // 'crescente', 'decrescente', 'constante'
        activeCalcState.typeChoice = 'afim';        // 'afim' (b != 0) ou 'linear' (b == 0)
        activeCalcState.xValues = [-1, 0, 2];
        activeCalcState.expectedY = [-3, -1, 3];
        activeCalcState.userY = ['', '', ''];

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsLei = [
            { a: '2', b: '-1', label: 'f(x) = 2x - 1 (Crescente)' },
            { a: '-1', b: '3', label: 'f(x) = -x + 3 (Decrescente)' },
            { a: '3', b: '0', label: 'f(x) = 3x (Linear)' },
            { a: '-2', b: '4', label: 'f(x) = -2x + 4 (Decrescente)' },
            { a: '0', b: '3', label: 'f(x) = 3 (Constante)' }
        ];

        // Estado Aba 2: Determinar f(x) = ax + b a partir de 2 Pontos
        activeCalcState.x1 = '1';
        activeCalcState.y1 = '3';
        activeCalcState.x2 = '3';
        activeCalcState.y2 = '7';
        activeCalcState.inDy = '';
        activeCalcState.inDx = '';
        activeCalcState.inSlopeA = '';
        activeCalcState.inInterB = '';

        activeCalcState.presetPtsIdx = 0;
        activeCalcState.presetsPts = [
            { x1: '1', y1: '3', x2: '3', y2: '7', label: 'A(1, 3) e B(3, 7) → f(x) = 2x + 1' },
            { x1: '0', y1: '4', x2: '2', y2: '0', label: 'A(0, 4) e B(2, 0) → f(x) = -2x + 4' },
            { x1: '-1', y1: '-2', x2: '2', y2: '4', label: 'A(-1, -2) e B(2, 4) → f(x) = 2x (Linear)' },
            { x1: '-2', y1: '5', x2: '1', y2: '-1', label: 'A(-2, 5) e B(1, -1) → f(x) = -2x + 1' }
        ];

        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFuncAfim9AnoKeydown === 'function') handleFuncAfim9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'zero-afim-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'calculo'; // 'calculo' ou 'sinal'
        activeCalcState.activePart = 'coefA';

        activeCalcState.coefA = '2';
        activeCalcState.coefB = '-6';
        activeCalcState.expRoot = 3;

        // Passos Aba 1: Equação ax + b = 0 -> ax = -b -> x = -b/a -> Ponto (x0; 0)
        activeCalcState.inIsolate = '';
        activeCalcState.inRoot = '';
        activeCalcState.inPtX = '';
        activeCalcState.inPtY = '';

        // Passos Aba 2: Estudo do Sinal
        activeCalcState.inSignRoot = '';
        activeCalcState.growthChoice = 'crescente'; // 'crescente' ou 'decrescente'
        activeCalcState.signLeft = '-';             // '+' ou '-'
        activeCalcState.signRight = '+';            // '+' ou '-'

        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { a: '2', b: '-6', label: 'f(x) = 2x - 6 (Raiz x = 3)' },
            { a: '-3', b: '12', label: 'f(x) = -3x + 12 (Raiz x = 4)' },
            { a: '4', b: '2', label: 'f(x) = 4x + 2 (Raiz x = -0,5)' },
            { a: '-2', b: '-5', label: 'f(x) = -2x - 5 (Raiz x = -2,5)' },
            { a: '5', b: '0', label: 'f(x) = 5x (Linear, Raiz x = 0)' }
        ];

        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleZeroAfim9AnoKeydown === 'function') handleZeroAfim9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'func-quad-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'construcao'; // 'construcao' ou 'leitura'
        activeCalcState.activePart = 'coefA';

        // Estado Aba 1: Lei f(x) = ax² + bx + c -> Concavidade, Corte em y e Tabela
        activeCalcState.coefA = '1';
        activeCalcState.coefB = '0';
        activeCalcState.coefC = '-4';
        activeCalcState.inA = '';
        activeCalcState.inB = '';
        activeCalcState.inC = '';
        activeCalcState.concavChoice = 'cima'; // 'cima' (a > 0) ou 'baixo' (a < 0)
        activeCalcState.inCutY = '';
        activeCalcState.xValues = [-2, -1, 0, 1, 2];
        activeCalcState.expectedY = [0, -3, -4, -3, 0];
        activeCalcState.userY = ['', '', '', '', ''];

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsConst = [
            { a: '1', b: '0', c: '-4', label: 'f(x) = x² - 4 (Concav. Cima)' },
            { a: '-1', b: '4', c: '-3', label: 'f(x) = -x² + 4x - 3 (Concav. Baixo)' },
            { a: '1', b: '-2', c: '-3', label: 'f(x) = x² - 2x - 3' },
            { a: '-1', b: '-2', c: '3', label: 'f(x) = -x² - 2x + 3' },
            { a: '2', b: '0', c: '-2', label: 'f(x) = 2x² - 2' }
        ];

        // Estado Aba 2: Leitura Gráfica dos Sinais de a, b e valor de c
        activeCalcState.presetLeitIdx = 0;
        activeCalcState.presetsLeitura = [
            {
                a: 1, b: -2, c: -3,
                label: 'Parábola 1 (a > 0, b < 0, c = -3)',
                desc: 'Parábola voltada para cima que cruza o eixo y descendo no ponto (0; -3).'
            },
            {
                a: -1, b: 2, c: 3,
                label: 'Parábola 2 (a < 0, b > 0, c = 3)',
                desc: 'Parábola voltada para baixo que cruza o eixo y subindo no ponto (0; 3).'
            },
            {
                a: 1, b: 0, c: -4,
                label: 'Parábola 3 (a > 0, b = 0, c = -4)',
                desc: 'Parábola simétrica em relação ao eixo y, com vértice em (0; -4).'
            },
            {
                a: -1, b: -4, c: -3,
                label: 'Parábola 4 (a < 0, b < 0, c = -3)',
                desc: 'Parábola voltada para baixo que cruza o eixo y descendo no ponto (0; -3).'
            }
        ];
        activeCalcState.signAChoice = 'pos'; // 'pos' (a > 0) ou 'neg' (a < 0)
        activeCalcState.signBChoice = 'neg'; // 'pos' (b > 0), 'neg' (b < 0) ou 'zero' (b = 0)
        activeCalcState.inLeitC = '';

        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFuncQuad9AnoKeydown === 'function') handleFuncQuad9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'zero-quad-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'calculo'; // 'calculo' ou 'sinal'
        activeCalcState.activePart = 'coefA';

        // Estado Aba 1: Cálculo dos Zeros [f(x) = 0]
        activeCalcState.coefA = '1';
        activeCalcState.coefB = '-5';
        activeCalcState.coefC = '6';
        activeCalcState.expDelta = 1;
        activeCalcState.expCount = '2'; // '2', '1', '0'
        activeCalcState.expX1 = 2;
        activeCalcState.expX2 = 3;

        activeCalcState.inDelta = '';
        activeCalcState.zerosCountChoice = '2';
        activeCalcState.inX1 = '';
        activeCalcState.inX2 = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { a: '1', b: '-5', c: '6', label: 'f(x) = x² - 5x + 6 (2 Zeros)' },
            { a: '-1', b: '4', c: '-3', label: 'f(x) = -x² + 4x - 3 (2 Zeros)' },
            { a: '1', b: '0', c: '-4', label: 'f(x) = x² - 4 (Incompleta, ±2)' },
            { a: '1', b: '-4', c: '4', label: 'f(x) = x² - 4x + 4 (Zero Duplo, Δ = 0)' },
            { a: '1', b: '2', c: '3', label: 'f(x) = x² + 2x + 3 (Sem Zeros, Δ < 0)' }
        ];

        // Estado Aba 2: Estudo do Sinal da Função Quadrática
        activeCalcState.presetSinalIdx = 0;
        activeCalcState.presetsSinal = [
            {
                a: 1, b: -4, c: 3, deltaType: 'pos', r1: 1, r2: 3,
                label: 'f(x) = x² - 4x + 3 (Δ > 0, a > 0)',
                desc: 'Parábola voltada para cima que corta o eixo x nos pontos (1; 0) e (3; 0).'
            },
            {
                a: -1, b: 0, c: 4, deltaType: 'pos', r1: -2, r2: 2,
                label: 'f(x) = -x² + 4 (Δ > 0, a < 0)',
                desc: 'Parábola voltada para baixo que corta o eixo x nos pontos (-2; 0) e (2; 0).'
            },
            {
                a: 1, b: -4, c: 4, deltaType: 'zero', r1: 2, r2: 2,
                label: 'f(x) = x² - 4x + 4 (Δ = 0, a > 0)',
                desc: 'Parábola voltada para cima que tangencia o eixo x apenas no vértice (2; 0).'
            },
            {
                a: 1, b: 0, c: 2, deltaType: 'neg', r1: null, r2: null,
                label: 'f(x) = x² + 2 (Δ < 0, a > 0)',
                desc: 'Parábola voltada para cima situada inteiramente acima do eixo x (sem raízes reais).'
            }
        ];
        activeCalcState.deltaSignChoice = 'pos'; // 'pos', 'zero', 'neg'
        activeCalcState.inLeitX1 = '';
        activeCalcState.inLeitX2 = '';
        activeCalcState.signLeft = '+';
        activeCalcState.signMid = '-';
        activeCalcState.signRight = '+';

        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleZeroQuad9AnoKeydown === 'function') handleZeroQuad9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'vertice-9ano') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'calculo'; // 'calculo' ou 'problemas'
        activeCalcState.activePart = 'coefA';

        // Estado Aba 1: Cálculo do Vértice V(xV; yV)
        activeCalcState.coefA = '1';
        activeCalcState.coefB = '-4';
        activeCalcState.coefC = '3';
        activeCalcState.expXv = 2;
        activeCalcState.expDelta = 4;
        activeCalcState.expYv = -1;

        activeCalcState.extTypeChoice = 'minimo'; // 'minimo' (a > 0) ou 'maximo' (a < 0)
        activeCalcState.inXv = '';
        activeCalcState.inDelta = '';
        activeCalcState.inYv = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presets = [
            { a: '1', b: '-4', c: '3', label: 'f(x) = x² - 4x + 3 (Mínimo)' },
            { a: '-1', b: '6', c: '-5', label: 'f(x) = -x² + 6x - 5 (Máximo)' },
            { a: '2', b: '-8', c: '6', label: 'f(x) = 2x² - 8x + 6 (Mínimo)' },
            { a: '-2', b: '-4', c: '6', label: 'f(x) = -2x² - 4x + 6 (Máximo)' },
            { a: '1', b: '-6', c: '9', label: 'f(x) = x² - 6x + 9 (Vértice no eixo x)' }
        ];

        // Estado Aba 2: Problemas de Otimização (Máximo e Mínimo)
        activeCalcState.presetProbIdx = 0;
        activeCalcState.presetsProb = [
            {
                a: -1, b: 6, c: 0,
                type: 'maximo',
                xv: 3, delta: 36, yv: 9,
                xLabel: 'Tempo t (s)',
                yLabel: 'Altura h (m)',
                xUnit: 's',
                yUnit: 'm',
                title: 'Lançamento Vertical de Projétil',
                lawDisp: 'h(t) = -t² + 6t',
                desc: 'Uma bola é lançada para cima e a sua altura h (em metros) após t segundos é dada por h(t) = -t² + 6t. Em que instante atinge a altura máxima e qual é essa altura?'
            },
            {
                a: -2, b: 16, c: -10,
                type: 'maximo',
                xv: 4, delta: 176, yv: 22,
                xLabel: 'Qtd. x (mil)',
                yLabel: 'Lucro L (mil R$)',
                xUnit: 'mil unid.',
                yUnit: 'mil R$',
                title: 'Lucro Mensal de Produção',
                lawDisp: 'L(x) = -2x² + 16x - 10',
                desc: 'O lucro L (em milhares de reais) de uma fábrica ao produzir x mil peças é dado por L(x) = -2x² + 16x - 10. Quantas mil peças maximizam o lucro e qual o lucro máximo?'
            },
            {
                a: 1, b: -8, c: 20,
                type: 'minimo',
                xv: 4, delta: -16, yv: 4,
                xLabel: 'Lotes (x)',
                yLabel: 'Custo C (mil R$)',
                xUnit: 'lotes',
                yUnit: 'mil R$',
                title: 'Custo Operacional Mínimo',
                lawDisp: 'C(x) = x² - 8x + 20',
                desc: 'O custo diário C (em milhares de reais) para operar x lotes de máquinas é dado por C(x) = x² - 8x + 20. Quantos lotes minimizam o custo e qual é o custo mínimo?'
            },
            {
                a: -1, b: 10, c: 0,
                type: 'maximo',
                xv: 5, delta: 100, yv: 25,
                xLabel: 'Lado x (m)',
                yLabel: 'Área A (m²)',
                xUnit: 'm',
                yUnit: 'm²',
                title: 'Área Máxima de um Cercado',
                lawDisp: 'A(x) = -x² + 10x',
                desc: 'Com 20 m de cerca pretende-se fechar um terreno retangular de lado x e área A(x) = x(10 - x) = -x² + 10x. Qual medida x gera a área máxima e qual é essa área?'
            }
        ];
        activeCalcState.probTypeChoice = 'maximo';
        activeCalcState.inProbX = '';
        activeCalcState.inProbY = '';

        activeCalcState.errorMsg = '';

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleVertice9AnoKeydown === 'function') handleVertice9AnoKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'conjuntos-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'relacoes'; // 'relacoes' ou 'subconjuntos'
        activeCalcState.activePart = 'setAInput';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';

        // Aba 1: Pertinência e Inclusão
        activeCalcState.setAInput = '1, 2, 3, 4';
        activeCalcState.setBInput = '2, 4';
        activeCalcState.elemsA = [1, 2, 3, 4];
        activeCalcState.elemsB = [2, 4];
        activeCalcState.questions = [];
        activeCalcState.presetIdx = 0;

        activeCalcState.presetsRel = [
            { a: '1, 2, 3, 4', b: '2, 4', label: 'A = {1,2,3,4} e B = {2,4}' },
            { a: '1, {2}, 3', b: '1, 2', label: 'A = {1,{2},3} e B = {1,2} (Clássico)' },
            { a: 'a, b, c', b: '∅', label: 'A = {a,b,c} e B = ∅' },
            { a: '2, 4, 6', b: '1, 3, 5', label: 'Disjuntos: Pares e Ímpares' }
        ];

        // Aba 2: Subconjuntos e Conjunto das Partes P(A)
        activeCalcState.subSetInput = 'a, b, c';
        activeCalcState.subElems = ['a', 'b', 'c'];
        activeCalcState.expectedSubsets = [];
        activeCalcState.cardN = '';
        activeCalcState.cardPow = '';
        activeCalcState.cardTotal = '';
        activeCalcState.userSubsets = [];

        activeCalcState.presetsSub = [
            { a: 'a, b, c', label: 'A = {a, b, c} (8 subconjuntos)' },
            { a: '1, 2', label: 'A = {1, 2} (4 subconjuntos)' },
            { a: '5', label: 'A = {5} (2 subconjuntos)' },
            { a: '∅', label: 'A = ∅ (1 subconjunto)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleConjuntos1EmKeydown === 'function') handleConjuntos1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'op-conjuntos-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'basicas'; // 'basicas' ou 'complementar'
        activeCalcState.activePart = 'setAInput';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';

        // Aba 1: União, Interseção e Diferença
        activeCalcState.opType = 'union'; // 'union', 'inter', 'diffAB', 'diffBA'
        activeCalcState.setAInput = '1, 2, 3, 4';
        activeCalcState.setBInput = '3, 4, 5, 6';
        activeCalcState.elemsA = ['1', '2', '3', '4'];
        activeCalcState.elemsB = ['3', '4', '5', '6'];
        activeCalcState.expOnlyA = ['1', '2'];
        activeCalcState.expInter = ['3', '4'];
        activeCalcState.expOnlyB = ['5', '6'];
        activeCalcState.regOnlyA = '';
        activeCalcState.regInter = '';
        activeCalcState.regOnlyB = '';
        activeCalcState.finalAns = '';

        activeCalcState.presetIdx = 0;
        activeCalcState.presetsBasicas = [
            { a: '1, 2, 3, 4', b: '3, 4, 5, 6', op: 'union', label: 'A = {1,2,3,4} e B = {3,4,5,6}' },
            { a: 'a, b, c, d', b: 'b, d', op: 'diffAB', label: 'Diferença: A = {a,b,c,d} e B = {b,d}' },
            { a: '2, 4, 6', b: '1, 3, 5', op: 'inter', label: 'Disjuntos: Pares e Ímpares (∩ = ∅)' },
            { a: '1, 2, 3', b: '∅', op: 'union', label: 'Com Vazio: A = {1,2,3} e B = ∅' }
        ];

        // Aba 2: Complementar
        activeCalcState.compSetA = '1, 2, 3, 4, 5';
        activeCalcState.compSetB = '2, 4';
        activeCalcState.compElemsA = ['1', '2', '3', '4', '5'];
        activeCalcState.compElemsB = ['2', '4'];
        activeCalcState.isBSubsetA = true;
        activeCalcState.expCompDiff = ['1', '3', '5'];
        activeCalcState.condChoice = '';
        activeCalcState.compAns = '';

        activeCalcState.presetsComp = [
            { a: '1, 2, 3, 4, 5', b: '2, 4', label: 'A = {1,2,3,4,5} e B = {2,4}' },
            { a: '0, 1, 2, 3, 4, 5', b: '1, 3, 5', label: 'U = {0..5} e B = {1,3,5}' },
            { a: 'a, b, c', b: 'a, b, c', label: 'Iguais: C_A^B = ∅' },
            { a: '1, 2, 3', b: '2, 5', label: 'Contraexemplo: B ⊄ A (∄)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleOpConjuntos1EmKeydown === 'function') handleOpConjuntos1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'conj-num-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'classificacao'; // 'classificacao' ou 'geratriz'
        activeCalcState.activePart = 'rawInput';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Classificação & Reta Real
        activeCalcState.rawInput = '√2';
        activeCalcState.baseOverride = null;
        activeCalcState.numInfo = null;
        activeCalcState.userSets = { N: false, Z: false, Q: false, I: false, R: false };
        activeCalcState.lineMin = -1;
        activeCalcState.lineMax = 4;
        activeCalcState.userLinePos = null;

        activeCalcState.presetsClass = [
            { raw: '√2', label: '√2 (Irracional)' },
            { raw: '7', label: '7 (Natural)' },
            { raw: '-4', label: '-4 (Inteiro Negativo)' },
            { raw: '-3/4', label: '-3/4 (Racional)' },
            { raw: '0,333...', label: '0,333... (Dízima ∈ ℚ)' },
            { raw: 'π', label: 'π (Irracional)' },
            { raw: '-√9', label: '-√9 = -3 (Armadilha)' }
        ];

        // Aba 2: Fração Geratriz
        activeCalcState.gerInt = '0';
        activeCalcState.gerAnti = '4';
        activeCalcState.gerPer = '3';
        activeCalcState.gerInfo = null;
        activeCalcState.eq1CoefAns = '';
        activeCalcState.eq1IntAns = '';
        activeCalcState.eq2CoefAns = '';
        activeCalcState.eq2IntAns = '';
        activeCalcState.subCoefAns = '';
        activeCalcState.subNumAns = '';
        activeCalcState.simpNumAns = '';
        activeCalcState.simpDenAns = '';

        activeCalcState.presetsGer = [
            { intPart: '0', antiPart: '4', perPart: '3', label: '0,4333... (Composta)' },
            { intPart: '0', antiPart: '', perPart: '7', label: '0,777... (Simples)' },
            { intPart: '1', antiPart: '', perPart: '25', label: '1,252525... (Período 2 alg.)' },
            { intPart: '2', antiPart: '1', perPart: '6', label: '2,1666... (Composta)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleConjNum1EmKeydown === 'function') handleConjNum1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'intervalos-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'representacoes'; // 'representacoes' ou 'pertinencia'
        activeCalcState.activePart = 'valA';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Representações (Reta, Colchetes e Lei)
        activeCalcState.intType = 'limitado'; // 'limitado', 'inf_dir', 'inf_esq'
        activeCalcState.valA = '2';
        activeCalcState.leftClosed = true;
        activeCalcState.valB = '5';
        activeCalcState.rightClosed = false;
        activeCalcState.aNum = 2;
        activeCalcState.bNum = 5;
        activeCalcState.userLeftDot = '';
        activeCalcState.userRightDot = '';
        activeCalcState.algA = '';
        activeCalcState.algOp1 = '≤';
        activeCalcState.algOp2 = '<';
        activeCalcState.algB = '';

        activeCalcState.presetsRep = [
            { type: 'limitado', a: '2', lc: true, b: '5', rc: false, label: 'Semiaberto: [2, 5[' },
            { type: 'limitado', a: '-3', lc: true, b: '1', rc: true, label: 'Fechado: [-3, 1]' },
            { type: 'limitado', a: '-2', lc: false, b: '4', rc: false, label: 'Aberto: ]-2, 4[' },
            { type: 'inf_dir', a: '3', lc: true, b: '', rc: false, label: 'Infinito Direita: [3, +∞[' },
            { type: 'inf_esq', a: '', lc: false, b: '2', rc: false, label: 'Infinito Esquerda: ]-∞, 2[' }
        ];

        // Aba 2: Pertinência e Extremos
        activeCalcState.pertType = 'limitado';
        activeCalcState.pertA = '2';
        activeCalcState.pertLeftClosed = true;
        activeCalcState.pertB = '5';
        activeCalcState.pertRightClosed = false;
        activeCalcState.pertANum = 2;
        activeCalcState.pertBNum = 5;
        activeCalcState.pertQuestions = [];

        activeCalcState.presetsPert = [
            { type: 'limitado', a: '2', lc: true, b: '5', rc: false, label: 'I = [2, 5[' },
            { type: 'limitado', a: '-3', lc: false, b: '1', rc: true, label: 'I = ]-3, 1]' },
            { type: 'inf_dir', a: '4', lc: true, b: '', rc: false, label: 'I = [4, +∞[' },
            { type: 'inf_esq', a: '', lc: false, b: '0', rc: false, label: 'I = ]-∞, 0[' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleIntervalos1EmKeydown === 'function') handleIntervalos1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'op-interv-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'operacao'; // Só tem uma vista principal visual
        activeCalcState.opType = 'inter'; // 'inter' ou 'union'
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Estado Intervalo A
        activeCalcState.aValLeft = '1';
        activeCalcState.aLeftClosed = true;
        activeCalcState.aValRight = '5';
        activeCalcState.aRightClosed = false;

        // Estado Intervalo B
        activeCalcState.bValLeft = '3';
        activeCalcState.bLeftClosed = true;
        activeCalcState.bValRight = '8';
        activeCalcState.bRightClosed = true;

        activeCalcState.activePart = 'aValLeft';

        activeCalcState.presets = [
            { op: 'inter', aL: '1', aLc: true, aR: '5', aRc: false, bL: '3', bLc: true, bR: '8', bRc: true, label: 'Interseção Simples (∩)' },
            { op: 'union', aL: '1', aLc: true, aR: '5', aRc: false, bL: '3', bLc: true, bR: '8', bRc: true, label: 'União Simples (∪)' },
            { op: 'inter', aL: '-2', aLc: false, aR: '4', aRc: true, bL: '4', bLc: false, bR: '7', bRc: false, label: 'Interseção Vazia (∅)' },
            { op: 'union', aL: '-2', aLc: false, aR: '2', aRc: true, bL: '5', bLc: true, bR: '9', bRc: false, label: 'União Disjunta' },
            { op: 'inter', aL: '0', aLc: true, aR: '10', aRc: true, bL: '2', bLc: false, bR: '6', bRc: false, label: 'A Contém B (A ∩ B = B)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleOpInterv1EmKeydown === 'function') handleOpInterv1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'venn-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'dois'; // 'dois' ou 'tres'
        activeCalcState.activePart = 'v2U';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: 2 Conjuntos
        activeCalcState.v2LabelA = 'Jornal A';
        activeCalcState.v2LabelB = 'Jornal B';
        activeCalcState.v2U = '100';
        activeCalcState.v2A = '60';
        activeCalcState.v2B = '50';
        activeCalcState.v2AB = '20';
        activeCalcState.d2 = null;
        activeCalcState.ans2Inter = '';
        activeCalcState.ans2OnlyA = '';
        activeCalcState.ans2OnlyB = '';
        activeCalcState.ans2None = '';
        activeCalcState.ans2Union = '';
        activeCalcState.ans2OnlyOne = '';

        activeCalcState.presets2 = [
            { lA: 'Jornal A', lB: 'Jornal B', u: '100', a: '60', b: '50', ab: '20', label: 'Jornais (U=100, A=60, B=50, A∩B=20)' },
            { lA: 'Inglês', lB: 'Espanhol', u: '80', a: '45', b: '35', ab: '15', label: 'Idiomas (U=80, Ing=45, Esp=35, Ambos=15)' },
            { lA: 'Futebol', lB: 'Natação', u: '50', a: '32', b: '28', ab: '10', label: 'Sem Nenhum (U=50, A=32, B=28, A∩B=10)' },
            { lA: 'Turno M', lB: 'Turno T', u: '60', a: '25', b: '20', ab: '0', label: 'Disjuntos (A∩B=0)' }
        ];

        // Aba 2: 3 Conjuntos
        activeCalcState.v3U = '150';
        activeCalcState.v3A = '70';
        activeCalcState.v3B = '60';
        activeCalcState.v3C = '50';
        activeCalcState.v3AB = '25';
        activeCalcState.v3AC = '20';
        activeCalcState.v3BC = '15';
        activeCalcState.v3ABC = '10';
        activeCalcState.d3 = null;
        activeCalcState.ans3ABC = '';
        activeCalcState.ans3AB = '';
        activeCalcState.ans3AC = '';
        activeCalcState.ans3BC = '';
        activeCalcState.ans3A = '';
        activeCalcState.ans3B = '';
        activeCalcState.ans3C = '';
        activeCalcState.ans3None = '';
        activeCalcState.ans3Union = '';
        activeCalcState.ans3Exact2 = '';

        activeCalcState.presets3 = [
            { u: '150', a: '70', b: '60', c: '50', ab: '25', ac: '20', bc: '15', abc: '10', label: 'Produtos A, B, C (U=150)' },
            { u: '100', a: '50', b: '45', c: '40', ab: '20', ac: '15', bc: '15', abc: '5', label: 'Streaming (U=100)' },
            { u: '120', a: '65', b: '50', c: '45', ab: '25', ac: '20', bc: '15', abc: '10', label: 'Esportes (U=120)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleVenn1EmKeydown === 'function') handleVenn1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'prod-cartesiano-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'produto'; // 'produto' ou 'relacao'
        activeCalcState.activePart = 'setAInput';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Produto Cartesiano
        activeCalcState.prodOrder = 'AxB';
        activeCalcState.setAInput = '1, 2';
        activeCalcState.setBInput = '3, 4, 5';
        activeCalcState.elemsA = [1, 2];
        activeCalcState.elemsB = [3, 4, 5];
        activeCalcState.expectedPairs = [];
        activeCalcState.cardAns = '';

        activeCalcState.presetsProd = [
            { a: '1, 2', b: '3, 4, 5', order: 'AxB', label: 'A × B: {1,2} × {3,4,5}' },
            { a: '1, 2', b: '3, 4, 5', order: 'BxA', label: 'B × A: {3,4,5} × {1,2}' },
            { a: '-1, 0, 1', b: '1, 2', order: 'AxB', label: 'Com Negativos: {-1,0,1} × {1,2}' },
            { a: '1, 2', b: '1, 2', order: 'AxB', label: 'Quadrado Cartesiano A²' }
        ];

        // Aba 2: Relações Binárias
        activeCalcState.relAInput = '1, 2, 3';
        activeCalcState.relBInput = '2, 3, 4, 5';
        activeCalcState.relLaw = 'y = x + 1';
        activeCalcState.relElemsA = [1, 2, 3];
        activeCalcState.relElemsB = [2, 3, 4, 5];
        activeCalcState.allRelPairs = [];
        activeCalcState.expectedRelKeys = [];
        activeCalcState.selectedPairs = [];
        activeCalcState.expDom = [];
        activeCalcState.expImg = [];
        activeCalcState.inDom = '';
        activeCalcState.inImg = '';

        activeCalcState.presetsRel = [
            { a: '1, 2, 3', b: '2, 3, 4, 5', law: 'y = x + 1', label: 'Lei: y = x + 1' },
            { a: '1, 2, 3', b: '2, 4, 6', law: 'y = 2x', label: 'Lei: y = 2x' },
            { a: '0, 1, 2, 3', b: '0, 1, 4', law: 'y = x²', label: 'Lei: y = x²' },
            { a: '1, 2, 3', b: '1, 2, 3', law: 'y > x', label: 'Desigualdade: y > x' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProdCartesiano1EmKeydown === 'function') handleProdCartesiano1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'conceito-funcao-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'definicao'; // 'definicao' ou 'dci'
        activeCalcState.defSubMode = 'flechas'; // 'flechas' ou 'reta_vertical'
        activeCalcState.activePart = 'defSetup';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1A: Diagrama de Flechas
        activeCalcState.defSetA = [1, 2, 3];
        activeCalcState.defSetB = [2, 4, 6, 8];
        activeCalcState.defArrows = [[1, 2], [2, 4], [3, 6]];
        activeCalcState.defAnalysis = null;
        activeCalcState.ansExist = '';
        activeCalcState.ansUniq = '';
        activeCalcState.ansIsFunc = '';

        activeCalcState.presetsFlechas = [
            { a: [1, 2, 3], b: [2, 4, 6, 8], arrows: [[1, 2], [2, 4], [3, 6]], label: 'É Função (Sobra em B)' },
            { a: [1, 2, 3], b: [2, 4, 6], arrows: [[1, 2], [2, 4]], label: 'Não é Função (Sobra em A)' },
            { a: [1, 2, 3], b: [2, 4, 6], arrows: [[1, 2], [1, 4], [2, 6], [3, 6]], label: 'Não é Função (2 Flechas)' },
            { a: [-1, 0, 1], b: [0, 1, 2], arrows: [[-1, 1], [0, 0], [1, 1]], label: 'É Função (Mesma Imagem)' }
        ];

        // Aba 1B: Teste da Reta Vertical
        activeCalcState.curveType = 'parabola_v';
        activeCalcState.sweepX = 1;
        activeCalcState.ansVertHits = '';
        activeCalcState.ansVertIsFunc = '';

        activeCalcState.presetsVertical = [
            { curve: 'parabola_v', defaultX: 1, label: 'Parábola Vertical (É Função)' },
            { curve: 'circulo', defaultX: 1, label: 'Circunferência (Não é Função)' },
            { curve: 'parabola_h', defaultX: 1, label: 'Parábola Horizontal (Não é Função)' },
            { curve: 'reta', defaultX: 0, label: 'Reta Oblíqua (É Função)' }
        ];

        // Aba 2: Domínio, Contradomínio e Imagem
        activeCalcState.dciAInput = '-1, 0, 1, 2';
        activeCalcState.dciBInput = '-2, -1, 0, 1, 3, 5, 7';
        activeCalcState.dciLaw = '2x + 1';
        activeCalcState.dciElemsA = [-1, 0, 1, 2];
        activeCalcState.dciElemsB = [-2, -1, 0, 1, 3, 5, 7];
        activeCalcState.dciPairs = [];
        activeCalcState.expDom = [];
        activeCalcState.expCod = [];
        activeCalcState.expImg = [];
        activeCalcState.inDom = '';
        activeCalcState.inCod = '';
        activeCalcState.inImg = '';

        activeCalcState.presetsDCI = [
            { a: '-1, 0, 1, 2', b: '-2, -1, 0, 1, 3, 5, 7', law: '2x + 1', label: 'f(x) = 2x + 1' },
            { a: '-2, -1, 0, 1, 2', b: '0, 1, 2, 4, 9', law: 'x²', label: 'f(x) = x² (Im ≠ CD)' },
            { a: '1, 2, 3', b: '1, 4, 7, 10', law: '3x - 2', label: 'f(x) = 3x - 2' },
            { a: '-2, -1, 0, 2', b: '0, 1, 2, 3', law: '|x|', label: 'f(x) = |x|' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleConceitoFuncao1EmKeydown === 'function') handleConceitoFuncao1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'analise-grafica-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'dom_img'; // 'dom_img' ou 'paridade'
        activeCalcState.activePart = 'inDMin';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Domínio e Imagem pelo Gráfico
        activeCalcState.leftClosed = true;
        activeCalcState.rightClosed = false;
        activeCalcState.bounds = null;
        activeCalcState.inDMin = '';
        activeCalcState.inDMax = '';
        activeCalcState.inDLeftClosed = true;
        activeCalcState.inDRightClosed = true;
        activeCalcState.inIMin = '';
        activeCalcState.inIMax = '';
        activeCalcState.inIBotClosed = true;
        activeCalcState.inITopClosed = true;

        activeCalcState.presetsDomImg = [
            {
                label: 'Poligonal [-3, 4[',
                desc: 'Linha poligonal definida de x = -3 até x = 4, atingindo ponto máximo interno em (1, 3).',
                lc: true, rc: false,
                pts: [{ x: -3, y: -2 }, { x: 1, y: 3 }, { x: 4, y: 1 }]
            },
            {
                label: 'Extremos Abertos ]-3, 3[',
                desc: 'Curva com extremo esquerdo aberto em (-3, 3), mínimo interno em (0, -1) e direito aberto em (3, 2).',
                lc: false, rc: false,
                pts: [{ x: -3, y: 3 }, { x: 0, y: -1 }, { x: 3, y: 2 }]
            },
            {
                label: 'V Invertido [-4, 2[',
                desc: 'Gráfico que parte de (-4, -1), sobe até o pico (-1, 4) e desce até (2, -3).',
                lc: true, rc: false,
                pts: [{ x: -4, y: -1 }, { x: -1, y: 4 }, { x: 2, y: -3 }]
            },
            {
                label: 'Segmento Crescente [-2, 3]',
                desc: 'Segmento de reta que liga (-2, -3) a (3, 2).',
                lc: true, rc: true,
                pts: [{ x: -2, y: -3 }, { x: 3, y: 2 }]
            }
        ];

        // Aba 2: Leitura Gráfica e Paridade
        activeCalcState.inFa = '';
        activeCalcState.inFNegA = '';
        activeCalcState.inFZero = '';
        activeCalcState.inParity = '';

        activeCalcState.presetsParidade = [
            {
                label: 'Parábola f(x) = x² - 3 (Par)',
                a: 2, fa: 1, fNegA: 1, fZero: -3, parity: 'par',
                pts: [{ x: -2.6, y: 3.76 }, { x: -2, y: 1 }, { x: -1, y: -2 }, { x: 0, y: -3 }, { x: 1, y: -2 }, { x: 2, y: 1 }, { x: 2.6, y: 3.76 }]
            },
            {
                label: 'Simétrica à Origem (Ímpar)',
                a: 2, fa: 3, fNegA: -3, fZero: 0, parity: 'impar',
                pts: [{ x: -3, y: 1 }, { x: -2, y: -3 }, { x: 0, y: 0 }, { x: 2, y: 3 }, { x: 3, y: -1 }]
            },
            {
                label: 'Reta f(x) = x + 1 (Sem Paridade)',
                a: 2, fa: 3, fNegA: -1, fZero: 1, parity: 'nenhuma',
                pts: [{ x: -3, y: -2 }, { x: -2, y: -1 }, { x: 0, y: 1 }, { x: 2, y: 3 }, { x: 3, y: 4 }]
            },
            {
                label: 'Módulo f(x) = |x| - 2 (Par)',
                a: 3, fa: 1, fNegA: 1, fZero: -2, parity: 'par',
                pts: [{ x: -3, y: 1 }, { x: 0, y: -2 }, { x: 3, y: 1 }]
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAnaliseGrafica1EmKeydown === 'function') handleAnaliseGrafica1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'crescimento-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'algebrico'; // 'algebrico' ou 'intervalos'
        activeCalcState.activePart = 'x1Input';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Definição Algébrica
        activeCalcState.lawStr = '2x - 1';
        activeCalcState.x1Input = '1';
        activeCalcState.x2Input = '3';
        activeCalcState.algData = null;
        activeCalcState.inY1 = '';
        activeCalcState.inY2 = '';
        activeCalcState.inComp = '';
        activeCalcState.inClass = '';

        activeCalcState.presetsAlg = [
            { law: '2x - 1', x1: '1', x2: '3', label: 'f(x) = 2x - 1 (Crescente)' },
            { law: '-2x + 3', x1: '0', x2: '2', label: 'f(x) = -2x + 3 (Decrescente)' },
            { law: '4', x1: '-1', x2: '3', label: 'f(x) = 4 (Constante)' },
            { law: 'x²', x1: '-3', x2: '-1', label: 'f(x) = x² em x < 0 (Decrescente)' },
            { law: 'x²', x1: '1', x2: '3', label: 'f(x) = x² em x > 0 (Crescente)' }
        ];

        // Aba 2: Análise por Intervalos no Gráfico
        activeCalcState.userSegs = [];
        activeCalcState.inMaxY = '';
        activeCalcState.inMinY = '';

        activeCalcState.presetsGraf = [
            {
                label: 'Subida, Patamar e Descida',
                maxY: 3, minY: -2,
                segments: [
                    { min: -4, max: -1, y1: -2, y2: 3, cls: 'crescente' },
                    { min: -1, max: 1,  y1: 3,  y2: 3, cls: 'constante' },
                    { min: 1,  max: 4,  y1: 3,  y2: -1, cls: 'decrescente' }
                ]
            },
            {
                label: 'Vale em V (Mínimo Local)',
                maxY: 4, minY: -2,
                segments: [
                    { min: -4, max: 0, y1: 4,  y2: -2, cls: 'decrescente' },
                    { min: 0,  max: 4, y1: -2, y2: 3,  cls: 'crescente' }
                ]
            },
            {
                label: 'Montanha (Máximo Local)',
                maxY: 4, minY: -3,
                segments: [
                    { min: -3, max: 1, y1: -2, y2: 4,  cls: 'crescente' },
                    { min: 1,  max: 4, y1: 4,  y2: -3, cls: 'decrescente' }
                ]
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCrescimento1EmKeydown === 'function') handleCrescimento1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'raizes-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'algebrico'; // 'algebrico' ou 'grafico'
        activeCalcState.activePart = 'inR1';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Cálculo Algébrico [f(x) = 0]
        activeCalcState.inCount = '';
        activeCalcState.inR1 = '';
        activeCalcState.inR2 = '';

        activeCalcState.presetsAlg = [
            { kind: 'afim', law: '2x - 6', a: 2, b: -6, roots: [3], yVertex: -6, hint: '2x − 6 = 0 ⇒ 2x = 6 ⇒ x = 3', label: 'f(x) = 2x - 6 (1 Raiz)' },
            { kind: 'afim', law: '-3x + 6', a: -3, b: 6, roots: [2], yVertex: 6, hint: '−3x + 6 = 0 ⇒ 3x = 6 ⇒ x = 2', label: 'f(x) = -3x + 6 (1 Raiz)' },
            { kind: 'quad', law: 'x² - 4', a: 1, b: 0, c: -4, roots: [-2, 2], yVertex: -4, hint: 'x² − 4 = 0 ⇒ x² = 4 ⇒ x = ±2', label: 'f(x) = x² - 4 (2 Raízes)' },
            { kind: 'quad', law: 'x² - 4x + 3', a: 1, b: -4, c: 3, roots: [1, 3], yVertex: -1, hint: 'Δ = 16 − 12 = 4 ⇒ x = (4 ± 2) / 2', label: 'f(x) = x² - 4x + 3 (2 Raízes)' },
            { kind: 'quad', law: 'x² - 4x + 4', a: 1, b: -4, c: 4, roots: [2], yVertex: 0, hint: 'Δ = 16 − 16 = 0 ⇒ raiz dupla x = 2', label: 'f(x) = x² - 4x + 4 (Raiz Dupla)' },
            { kind: 'quad', law: 'x² + 2', a: 1, b: 0, c: 2, roots: [], yVertex: 2, hint: 'x² + 2 = 0 ⇒ x² = −2 (não existe raiz real)', label: 'f(x) = x² + 2 (Sem Raiz Real)' }
        ];

        // Aba 2: Leitura Gráfica e Estudo do Sinal
        activeCalcState.userRoots = [];
        activeCalcState.inSign1 = '';
        activeCalcState.inSign2 = '';

        activeCalcState.presetsGraf = [
            {
                label: 'Reta Crescente (Zero em x = 2)',
                roots: [2],
                q1: 'Para x < 2 (à esquerda do zero):', sign1: '-',
                q2: 'Para x > 2 (à direita do zero):', sign2: '+',
                pts: [{ x: -2, y: -4 }, { x: 0, y: -2 }, { x: 2, y: 0 }, { x: 4, y: 2 }]
            },
            {
                label: 'Reta Decrescente (Zero em x = -1)',
                roots: [-1],
                q1: 'Para x < −1 (à esquerda do zero):', sign1: '+',
                q2: 'Para x > −1 (à direita do zero):', sign2: '-',
                pts: [{ x: -4, y: 3 }, { x: -1, y: 0 }, { x: 0, y: -1 }, { x: 3, y: -4 }]
            },
            {
                label: 'Parábola (Zeros em -2 e 2)',
                roots: [-2, 2],
                q1: 'Entre as raízes (−2 < x < 2):', sign1: '-',
                q2: 'Fora das raízes (x < −2 ou x > 2):', sign2: '+',
                pts: [{ x: -2.8, y: 3.84 }, { x: -2, y: 0 }, { x: -1, y: -3 }, { x: 0, y: -4 }, { x: 1, y: -3 }, { x: 2, y: 0 }, { x: 2.8, y: 3.84 }]
            },
            {
                label: 'Curva com 3 Zeros (-3, 0 e 3)',
                roots: [-3, 0, 3],
                q1: 'No intervalo −3 < x < 0:', sign1: '+',
                q2: 'No intervalo 0 < x < 3:', sign2: '-',
                pts: [{ x: -4, y: -3 }, { x: -3, y: 0 }, { x: -1.5, y: 3 }, { x: 0, y: 0 }, { x: 1.5, y: -3 }, { x: 3, y: 0 }, { x: 4, y: 3 }]
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRaizes1EmKeydown === 'function') handleRaizes1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'tipos-funcoes-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'flechas'; // 'flechas' ou 'grafico'
        activeCalcState.validated = false;
        activeCalcState.presetIdx = 0;

        // Aba 1: Diagrama de Flechas
        activeCalcState.setA = [1, 2, 3];
        activeCalcState.setB = [2, 4, 6];
        activeCalcState.arrows = [[1, 2], [2, 4], [3, 6]];
        activeCalcState.analysis = null;
        activeCalcState.inInj = '';
        activeCalcState.inSob = '';
        activeCalcState.inClass = '';

        activeCalcState.presetsFlechas = [
            { a: [1, 2, 3], b: [2, 4, 6], arrows: [[1, 2], [2, 4], [3, 6]], label: 'Bijetora (1-para-1 e Im = CD)' },
            { a: [1, 2, 3], b: [2, 4, 6, 8], arrows: [[1, 2], [2, 4], [3, 6]], label: 'Apenas Injetora (Sobra em B)' },
            { a: [1, 2, 3, 4], b: [1, 2, 3], arrows: [[1, 1], [2, 2], [3, 3], [4, 3]], label: 'Apenas Sobrejetora (Im = CD)' },
            { a: [1, 2, 3], b: [2, 4, 6], arrows: [[1, 2], [2, 2], [3, 4]], label: 'Nem Injetora nem Sobrejetora' }
        ];

        // Aba 2: Teste da Reta Horizontal (Gráficos em R -> R)
        activeCalcState.curveType = 'reta';
        activeCalcState.sweepY = 1;

        activeCalcState.presetsGraf = [
            { curve: 'reta', defaultY: 1, label: 'Reta f(x) = 2x - 1 (Bijetora)' },
            { curve: 'parabola', defaultY: 1, label: 'Parábola f(x) = x² - 2 (Nem Inj./Sob.)' },
            { curve: 'cubica', defaultY: 1, label: 'Cúbica f(x) = x³ (Bijetora)' },
            { curve: 'exponencial', defaultY: 2, label: 'Exponencial f(x) = 2ˣ (Injetora)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTiposFuncoes1EmKeydown === 'function') handleTiposFuncoes1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'func-composta-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'numerico'; // 'numerico' ou 'lei'
        activeCalcState.activePart = 'x0Input';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        activeCalcState.fLaw = '2x + 1';
        activeCalcState.gLaw = 'x²';
        activeCalcState.compOrder = 'fog'; // 'fog' ou 'gof'
        activeCalcState.x0Input = '3';

        activeCalcState.numData = null;
        activeCalcState.inMidVal = '';
        activeCalcState.inFinalVal = '';

        activeCalcState.leiData = null;
        activeCalcState.inSubExpr = '';
        activeCalcState.inFinalLaw = '';

        activeCalcState.presetsNum = [
            { f: '2x + 1', g: 'x²', order: 'fog', x0: '3', label: '(f ∘ g)(3): f(x)=2x+1, g(x)=x²' },
            { f: '2x + 1', g: 'x²', order: 'gof', x0: '3', label: '(g ∘ f)(3): Ordem Invertida' },
            { f: '3x - 2', g: 'x + 2', order: 'fog', x0: '1', label: '(f ∘ g)(1): Duas Afins' },
            { f: 'x² - 1', g: 'x - 3', order: 'fog', x0: '5', label: '(f ∘ g)(5): Quadrática e Afim' }
        ];

        activeCalcState.presetsLei = [
            { f: '2x + 1', g: 'x - 3', order: 'fog', label: 'f(g(x)): f(x)=2x+1, g(x)=x-3' },
            { f: '2x + 1', g: 'x - 3', order: 'gof', label: 'g(f(x)): Ordem Invertida (g ∘ f)' },
            { f: '3x - 2', g: 'x²', order: 'fog', label: 'f(g(x)): f(x)=3x-2, g(x)=x²' },
            { f: 'x² - 1', g: 'x + 2', order: 'fog', label: 'f(g(x)): f(x)=x²-1, g(x)=x+2' },
            { f: '-2x + 5', g: '3x - 2', order: 'fog', label: 'f(g(x)): Coeficiente Negativo' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFuncComposta1EmKeydown === 'function') handleFuncComposta1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'func-inversa-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'algebrico'; // 'algebrico' ou 'diagrama'
        activeCalcState.activePart = 'inSwapExpr';
        activeCalcState.validated = false;
        activeCalcState.presetIdx = 0;

        activeCalcState.inSwapExpr = '';
        activeCalcState.inInvLaw = '';
        activeCalcState.inSymVal = '';

        activeCalcState.presetsAlg = [
            {
                law: '2x - 4', swapDisp: '2y − 4', invDisp: '(x + 4) / 2',
                fEval: (x) => 2 * x - 4, invEval: (x) => (x + 4) / 2,
                ptX: 3, ptY: 2, label: 'f(x) = 2x - 4'
            },
            {
                law: '3x + 6', swapDisp: '3y + 6', invDisp: '(x − 6) / 3',
                fEval: (x) => 3 * x + 6, invEval: (x) => (x - 6) / 3,
                ptX: -1, ptY: 3, label: 'f(x) = 3x + 6'
            },
            {
                law: 'x + 3', swapDisp: 'y + 3', invDisp: 'x − 3',
                fEval: (x) => x + 3, invEval: (x) => x - 3,
                ptX: 1, ptY: 4, label: 'f(x) = x + 3'
            },
            {
                law: '-x + 3', swapDisp: '−y + 3', invDisp: '−x + 3',
                fEval: (x) => -x + 3, invEval: (x) => -x + 3,
                ptX: 1, ptY: 2, label: 'f(x) = -x + 3 (Autoinversa)'
            },
            {
                law: '(x - 1) / 2', swapDisp: '(y − 1) / 2', invDisp: '2x + 1',
                fEval: (x) => (x - 1) / 2, invEval: (x) => 2 * x + 1,
                ptX: 3, ptY: 1, label: 'f(x) = (x - 1) / 2'
            }
        ];

        activeCalcState.inBij = '';
        activeCalcState.inExists = '';
        activeCalcState.inReason = '';
        activeCalcState.inInvV1 = '';
        activeCalcState.inInvV2 = '';

        activeCalcState.presetsDiag = [
            {
                isBij: true, a: [1, 2, 3], b: [2, 4, 6], arrows: [[1, 2], [2, 4], [3, 6]],
                q1Arg: 4, q1Exp: 2, q2Arg: 6, q2Exp: 3,
                label: 'Bijetora: f(x) = 2x (∃ f⁻¹)'
            },
            {
                isBij: false, failReason: 'not_inj', a: [1, 2, 3], b: [2, 4], arrows: [[1, 2], [2, 2], [3, 4]],
                label: 'Não Injetora: f(1) = f(2) = 2 (∄ f⁻¹)'
            },
            {
                isBij: false, failReason: 'not_sob', a: [1, 2], b: [1, 2, 3], arrows: [[1, 1], [2, 2]],
                label: 'Não Sobrejetora: Sobra 3 em B (∄ f⁻¹)'
            },
            {
                isBij: true, a: [-1, 0, 2], b: [4, 5, 7], arrows: [[-1, 4], [0, 5], [2, 7]],
                q1Arg: 4, q1Exp: -1, q2Arg: 7, q2Exp: 2,
                label: 'Bijetora: f(x) = x + 5 (∃ f⁻¹)'
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFuncInversa1EmKeydown === 'function') handleFuncInversa1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'afim-graf-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'construcao'; // 'construcao' ou 'taxa'
        activeCalcState.activePart = 'coefA';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Construção e Interceptos
        activeCalcState.coefA = '2';
        activeCalcState.coefB = '-4';
        activeCalcState.constData = null;
        activeCalcState.inA = '';
        activeCalcState.inB = '';
        activeCalcState.inCutY = '';
        activeCalcState.inRootX = '';
        activeCalcState.inGrowth = '';
        activeCalcState.inType = '';

        activeCalcState.presetsConst = [
            { a: '2', b: '-4', label: 'f(x) = 2x - 4 (Crescente)' },
            { a: '-3', b: '6', label: 'f(x) = -3x + 6 (Decrescente)' },
            { a: '3', b: '0', label: 'f(x) = 3x (Linear, passa na Origem)' },
            { a: '-2', b: '-5', label: 'f(x) = -2x - 5 (Zero Decimal -2,5)' },
            { a: '0', b: '4', label: 'f(x) = 4 (Constante)' }
        ];

        // Aba 2: Taxa de Variação
        activeCalcState.txX1 = '1';
        activeCalcState.txY1 = '3';
        activeCalcState.txX2 = '4';
        activeCalcState.txY2 = '9';
        activeCalcState.taxaData = null;
        activeCalcState.inDy = '';
        activeCalcState.inDx = '';
        activeCalcState.inRateA = '';
        activeCalcState.inLinearB = '';

        activeCalcState.presetsTaxa = [
            { x1: '1', y1: '3', x2: '4', y2: '9', label: 'P₁(1, 3) e P₂(4, 9) → a = 2' },
            { x1: '0', y1: '5', x2: '2', y2: '-1', label: 'P₁(0, 5) e P₂(2, -1) → a = -3' },
            { x1: '-2', y1: '-3', x2: '2', y2: '5', label: 'P₁(-2, -3) e P₂(2, 5) → a = 2' },
            { x1: '1', y1: '4', x2: '5', y2: '4', label: 'P₁(1, 4) e P₂(5, 4) → a = 0 (Const.)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAfimGraf1EmKeydown === 'function') handleAfimGraf1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'afim-sinal-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'algebrico'; // 'algebrico' ou 'grafico'
        activeCalcState.activePart = 'coefA';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Estudo Algébrico Completo
        activeCalcState.coefA = '2';
        activeCalcState.coefB = '-6';
        activeCalcState.sinalData = null;
        activeCalcState.inRoot = '';
        activeCalcState.inSlope = '';
        activeCalcState.inSignLeft = '';
        activeCalcState.inSignRight = '';

        activeCalcState.presetsAlg = [
            { a: '2', b: '-6', label: 'f(x) = 2x - 6 (Crescente, Raiz 3)' },
            { a: '-3', b: '6', label: 'f(x) = -3x + 6 (Decrescente, Raiz 2)' },
            { a: '4', b: '2', label: 'f(x) = 4x + 2 (Raiz -0,5)' },
            { a: '-2', b: '-4', label: 'f(x) = -2x - 4 (Decrescente, Raiz -2)' },
            { a: '3', b: '0', label: 'f(x) = 3x (Linear, Raiz 0)' }
        ];

        // Aba 2: Leitura Gráfica e Sinal em x_p
        activeCalcState.inGrafRoot = '';
        activeCalcState.inPosInterval = '';
        activeCalcState.inNegInterval = '';
        activeCalcState.inTestSign = '';

        activeCalcState.presetsGraf = [
            { a: 1, b: -2, root: 2, posCond: 'maior', negCond: 'menor', testX: -1, testSign: '-', label: 'Crescente (Zero em 2) → f(-1)' },
            { a: -1, b: 1, root: 1, posCond: 'menor', negCond: 'maior', testX: 3, testSign: '-', label: 'Decrescente (Zero em 1) → f(3)' },
            { a: -2, b: -2, root: -1, posCond: 'menor', negCond: 'maior', testX: -3, testSign: '+', label: 'Decrescente (Zero em -1) → f(-3)' },
            { a: 2, b: 4, root: -2, posCond: 'maior', negCond: 'menor', testX: 1, testSign: '+', label: 'Crescente (Zero em -2) → f(1)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAfimSinal1EmKeydown === 'function') handleAfimSinal1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'ineq1-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'simples'; // 'simples' ou 'quadro'
        activeCalcState.activePart = 'coefA';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Inequação Simples
        activeCalcState.coefA = '-3';
        activeCalcState.coefB = '6';
        activeCalcState.ineqOp = '≥';
        activeCalcState.coefC = '0';
        activeCalcState.simData = null;
        activeCalcState.inIsoRhs = '';
        activeCalcState.inFinalOp = '';
        activeCalcState.inRoot = '';
        activeCalcState.inDotType = '';

        activeCalcState.presetsSimples = [
            { a: '-3', b: '6', op: '≥', c: '0', label: '-3x + 6 ≥ 0 (a < 0: Inverte Sinal!)' },
            { a: '2', b: '-6', op: '>', c: '0', label: '2x - 6 > 0 (a > 0: x > 3)' },
            { a: '4', b: '2', op: '<', c: '10', label: '4x + 2 < 10 (x < 2)' },
            { a: '-2', b: '-3', op: '≤', c: '5', label: '-2x - 3 ≤ 5 (x ≥ -4)' },
            { a: '5', b: '-10', op: '≥', c: '0', label: '5x - 10 ≥ 0 (x ≥ 2)' }
        ];

        // Aba 2: Inequação Produto e Quociente
        activeCalcState.inR1 = '';
        activeCalcState.inR2 = '';
        activeCalcState.userSigns = [['', '', ''], ['', '', ''], ['', '', '']];
        activeCalcState.inRegion = '';
        activeCalcState.inDot1 = '';
        activeCalcState.inDot2 = '';

        activeCalcState.presetsQuadro = [
            {
                isQuoc: false,
                exprDisp: '(x − 2) · (x − 5) > 0',
                fShort: 'f(x) = x − 2',
                gShort: 'g(x) = x − 5',
                resShort: 'f(x) · g(x)',
                opSym: '>',
                r1: 2, r2: 5,
                expSigns: [['-', '+', '+'], ['-', '-', '+'], ['+', '-', '+']],
                expRegion: 'extremos',
                expDot1: 'aberta', expDot2: 'aberta',
                solText: 'S = { x ∈ ℝ | x < 2 ou x > 5 }'
            },
            {
                isQuoc: true,
                exprDisp: '(2x − 4) / (x − 5) ≤ 0',
                fShort: 'f(x) = 2x − 4',
                gShort: 'g(x) = x − 5',
                resShort: 'f(x) / g(x)',
                opSym: '≤',
                r1: 2, r2: 5,
                expSigns: [['-', '+', '+'], ['-', '-', '+'], ['+', '-', '+']],
                expRegion: 'meio',
                expDot1: 'fechada', expDot2: 'aberta',
                solText: 'S = { x ∈ ℝ | 2 ≤ x < 5 } (Denominador x ≠ 5!)'
            },
            {
                isQuoc: false,
                exprDisp: '(−x + 3) · (x + 1) ≥ 0',
                fShort: 'f(x) = −x + 3',
                gShort: 'g(x) = x + 1',
                resShort: 'f(x) · g(x)',
                opSym: '≥',
                r1: -1, r2: 3,
                expSigns: [['+', '+', '-'], ['-', '+', '+'], ['-', '+', '-']],
                expRegion: 'meio',
                expDot1: 'fechada', expDot2: 'fechada',
                solText: 'S = { x ∈ ℝ | −1 ≤ x ≤ 3 }'
            },
            {
                isQuoc: true,
                exprDisp: '(x + 2) / (−x + 4) > 0',
                fShort: 'f(x) = x + 2',
                gShort: 'g(x) = −x + 4',
                resShort: 'f(x) / g(x)',
                opSym: '>',
                r1: -2, r2: 4,
                expSigns: [['-', '+', '+'], ['+', '+', '-'], ['-', '+', '-']],
                expRegion: 'meio',
                expDot1: 'aberta', expDot2: 'aberta',
                solText: 'S = { x ∈ ℝ | −2 < x < 4 }'
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleIneq11EmKeydown === 'function') handleIneq11EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'quad-graf-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'construcao'; // 'construcao' ou 'leitura'
        activeCalcState.activePart = 'coefA';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Construção da Parábola
        activeCalcState.coefA = '1';
        activeCalcState.coefB = '-4';
        activeCalcState.coefC = '3';
        activeCalcState.quadData = null;
        activeCalcState.inConcav = '';
        activeCalcState.inCutY = '';
        activeCalcState.inDelta = '';
        activeCalcState.inCount = '';
        activeCalcState.inX1 = '';
        activeCalcState.inX2 = '';

        activeCalcState.presetsConst = [
            { a: '1', b: '-4', c: '3', label: 'f(x) = x² - 4x + 3 (2 Zeros)' },
            { a: '-1', b: '2', c: '3', label: 'f(x) = -x² + 2x + 3 (Concav. Baixo)' },
            { a: '1', b: '0', c: '-4', label: 'f(x) = x² - 4 (Simétrica, ±2)' },
            { a: '1', b: '-4', c: '4', label: 'f(x) = x² - 4x + 4 (Zero Duplo)' },
            { a: '1', b: '-2', c: '3', label: 'f(x) = x² - 2x + 3 (Sem Zeros)' }
        ];

        // Aba 2: Leitura Gráfica (Sinais de a, b, c, Δ)
        activeCalcState.inSignA = '';
        activeCalcState.inSignB = '';
        activeCalcState.inSignC = '';
        activeCalcState.inSignDelta = '';

        activeCalcState.presetsLeit = [
            { a: 1, b: -3, c: 2, sA: 'pos', sB: 'neg', sC: 'pos', sDelta: 'pos', label: 'Caso 1 (a > 0, b < 0, c > 0, Δ > 0)' },
            { a: -1, b: 2, c: 3, sA: 'neg', sB: 'pos', sC: 'pos', sDelta: 'pos', label: 'Caso 2 (a < 0, b > 0, c > 0, Δ > 0)' },
            { a: 1, b: 0, c: -4, sA: 'pos', sB: 'zero', sC: 'neg', sDelta: 'pos', label: 'Caso 3 (Simétrica: b = 0, c < 0)' },
            { a: 1, b: 2, c: 2, sA: 'pos', sB: 'pos', sC: 'pos', sDelta: 'neg', label: 'Caso 4 (Flutuante: Δ < 0)' },
            { a: -1, b: -4, c: -4, sA: 'neg', sB: 'neg', sC: 'neg', sDelta: 'zero', label: 'Caso 5 (Tangente: Δ = 0)' }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleQuadGraf1EmKeydown === 'function') handleQuadGraf1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'vertice-parabola-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'coordenadas'; // 'coordenadas' ou 'otimizacao'
        activeCalcState.activePart = 'coefA';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Coordenadas do Vértice e Conjunto Imagem
        activeCalcState.coefA = '1';
        activeCalcState.coefB = '-4';
        activeCalcState.coefC = '3';
        activeCalcState.vertData = null;
        activeCalcState.inDelta = '';
        activeCalcState.inXv = '';
        activeCalcState.inYv = '';
        activeCalcState.inExtType = '';
        activeCalcState.inImgDir = '';
        activeCalcState.inImgBound = '';

        activeCalcState.presetsCoord = [
            { a: '1', b: '-4', c: '3', label: 'f(x) = x² - 4x + 3 → V(2, -1)' },
            { a: '-1', b: '6', c: '-5', label: 'f(x) = -x² + 6x - 5 → V(3, 4)' },
            { a: '2', b: '-8', c: '6', label: 'f(x) = 2x² - 8x + 6 → V(2, -2)' },
            { a: '-2', b: '4', c: '6', label: 'f(x) = -2x² + 4x + 6 → V(1, 8)' },
            { a: '1', b: '-3', c: '2', label: 'f(x) = x² - 3x + 2 → V(1,5; -0,25)' }
        ];

        // Aba 2: Problemas de Otimização
        activeCalcState.inOptType = '';
        activeCalcState.inOptXv = '';
        activeCalcState.inOptYv = '';

        activeCalcState.presetsOpt = [
            {
                label: 'Lançamento Vertical (Altura Máx.)',
                title: 'Trajetória de um Projétil',
                statement: 'Um projétil é lançado verticalmente e a sua altura h (em metros) após t segundos é dada por:',
                modelStr: 'h(t) = −5t² + 20t',
                a: -5, b: 20, c: 0,
                extType: 'maximo',
                xv: 2, yv: 20,
                qXv: 'Instante da altura máxima (tᵥ = −b/2a)',
                qYv: 'Altura máxima atingida (hₘáₓ)',
                xUnit: 's', yUnit: 'm'
            },
            {
                label: 'Área Máxima Cercada',
                title: 'Retângulo Encostado num Muro',
                statement: 'Com 40 m de tela cerca-se um terreno retangular de largura x encostado num muro. A área A(x) é:',
                modelStr: 'A(x) = −2x² + 40x',
                a: -2, b: 40, c: 0,
                extType: 'maximo',
                xv: 10, yv: 200,
                qXv: 'Largura ótima (xᵥ)',
                qYv: 'Área máxima obtida (Aₘáₓ)',
                xUnit: 'm', yUnit: 'm²'
            },
            {
                label: 'Lucro Máximo de Vendas',
                title: 'Otimização de Lucro Mensal',
                statement: 'O lucro diário L(x) pela venda de x lotes de um produto obedece à lei quadrática:',
                modelStr: 'L(x) = −x² + 14x − 24',
                a: -1, b: 14, c: -24,
                extType: 'maximo',
                xv: 7, yv: 25,
                qXv: 'Quantidade ótima de lotes (xᵥ)',
                qYv: 'Lucro máximo diário (Lₘáₓ)',
                xUnit: 'lotes', yUnit: 'mil R$'
            },
            {
                label: 'Custo Mínimo de Produção',
                title: 'Redução de Custos Industriais',
                statement: 'O custo operacional C(x) por hora em função da velocidade x da máquina é modelado por:',
                modelStr: 'C(x) = 2x² − 16x + 50',
                a: 2, b: -16, c: 50,
                extType: 'minimo',
                xv: 4, yv: 18,
                qXv: 'Velocidade ideal de operação (xᵥ)',
                qYv: 'Custo mínimo operacional (Cₘᵢₙ)',
                xUnit: 'un/h', yUnit: 'R$'
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleVertice1EmKeydown === 'function') handleVertice1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'quad-sinal-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'algebrico'; // 'algebrico' ou 'grafico'
        activeCalcState.activePart = 'coefA';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Estudo Completo (Regra MA-CA-MA)
        activeCalcState.coefA = '1';
        activeCalcState.coefB = '-5';
        activeCalcState.coefC = '6';
        activeCalcState.sinalData = null;
        activeCalcState.inDelta = '';
        activeCalcState.inX1 = '';
        activeCalcState.inX2 = '';
        activeCalcState.inSignLeft = '';
        activeCalcState.inSignMid = '';
        activeCalcState.inSignRight = '';

        activeCalcState.presetsAlg = [
            { a: '1', b: '-5', c: '6', label: 'f(x) = x² - 5x + 6 (Δ > 0, a > 0)' },
            { a: '-1', b: '4', c: '-3', label: 'f(x) = -x² + 4x - 3 (Δ > 0, a < 0)' },
            { a: '1', b: '-4', c: '4', label: 'f(x) = x² - 4x + 4 (Δ = 0, Tangente)' },
            { a: '-1', b: '2', c: '-1', label: 'f(x) = -x² + 2x - 1 (Δ = 0, a < 0)' },
            { a: '1', b: '0', c: '2', label: 'f(x) = x² + 2 (Δ < 0, Sempre +)' },
            { a: '-1', b: '0', c: '-1', label: 'f(x) = -x² - 1 (Δ < 0, Sempre −)' }
        ];

        // Aba 2: Leitura Gráfica e Sinal em x₀
        activeCalcState.inGrafSignA = '';
        activeCalcState.inGrafDelta = '';
        activeCalcState.inGrafPosSet = '';
        activeCalcState.inGrafTestSign = '';

        activeCalcState.presetsGraf = [
            {
                label: '2 Zeros (-1 e 3), a > 0 → f(1)',
                a: 1, b: -2, c: -3, roots: [-1, 3],
                sA: 'pos', sDelta: 'pos',
                posOpt: 'ext',
                posChoices: [
                    { v: 'ext', l: 'x < −1 ou x > 3' },
                    { v: 'mid', l: '−1 < x < 3' },
                    { v: 'none', l: 'Nenhum x ∈ ℝ' }
                ],
                testX: 1, testSign: '-',
                footerNote: 'Parábola corta o eixo x em −1 e 3 (concavidade para cima)'
            },
            {
                label: '2 Zeros (-2 e 2), a < 0 → f(0)',
                a: -1, b: 0, c: 4, roots: [-2, 2],
                sA: 'neg', sDelta: 'pos',
                posOpt: 'mid',
                posChoices: [
                    { v: 'ext', l: 'x < −2 ou x > 2' },
                    { v: 'mid', l: '−2 < x < 2' },
                    { v: 'all', l: 'Todo x ∈ ℝ' }
                ],
                testX: 0, testSign: '+',
                footerNote: 'Parábola corta o eixo x em −2 e 2 (concavidade para baixo)'
            },
            {
                label: 'Tangente em x = 1, a > 0 → f(-2)',
                a: 1, b: -2, c: 1, roots: [1],
                sA: 'pos', sDelta: 'zero',
                posOpt: 'neq1',
                posChoices: [
                    { v: 'neq1', l: 'Todo x ≠ 1' },
                    { v: 'all', l: 'Todo x ∈ ℝ' },
                    { v: 'none', l: 'Nenhum x ∈ ℝ' }
                ],
                testX: -2, testSign: '+',
                footerNote: 'Parábola tangencia o eixo x em x = 1 (f(1) = 0)'
            },
            {
                label: 'Sem Zeros (Δ < 0), a < 0 → f(2)',
                a: -1, b: 0, c: -1, roots: [],
                sA: 'neg', sDelta: 'neg',
                posOpt: 'none',
                posChoices: [
                    { v: 'none', l: 'Nenhum x ∈ ℝ (∅)' },
                    { v: 'all', l: 'Todo x ∈ ℝ' },
                    { v: 'gt0', l: 'x > 0' }
                ],
                testX: 2, testSign: '-',
                footerNote: 'Parábola totalmente abaixo do eixo x (não corta o eixo x)'
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleQuadSinal1EmKeydown === 'function') handleQuadSinal1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'ineq2-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'simples'; // 'simples' ou 'sistema'
        activeCalcState.activePart = 'coefA';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Inequação Simples
        activeCalcState.coefA = '1';
        activeCalcState.coefB = '-5';
        activeCalcState.coefC = '6';
        activeCalcState.ineqOp = '>';
        activeCalcState.simData = null;
        activeCalcState.inDelta = '';
        activeCalcState.inX1 = '';
        activeCalcState.inX2 = '';
        activeCalcState.inSolType = '';
        activeCalcState.inDotType = '';

        activeCalcState.presetsSimples = [
            { a: '1', b: '-5', c: '6', op: '>', label: 'x² - 5x + 6 > 0 (Extremos Aberto)' },
            { a: '1', b: '-4', c: '3', op: '≤', label: 'x² - 4x + 3 ≤ 0 (Meio Fechado)' },
            { a: '-1', b: '4', c: '-3', op: '>', label: '-x² + 4x - 3 > 0 (a < 0: Meio)' },
            { a: '1', b: '-4', c: '4', op: '>', label: 'x² - 4x + 4 > 0 (Δ = 0: x ≠ 2)' },
            { a: '1', b: '0', c: '2', op: '>', label: 'x² + 2 > 0 (Δ < 0: Todo ℝ)' },
            { a: '-1', b: '0', c: '-1', op: '>', label: '-x² - 1 > 0 (Δ < 0: Vazio ∅)' }
        ];

        // Aba 2: Sistema e Inequação Simultânea
        activeCalcState.inS1 = '';
        activeCalcState.inS2 = '';
        activeCalcState.inSFinal = '';

        activeCalcState.presetsSist = [
            {
                label: 'Sistema: x² - 4 < 0  e  x - 1 ≥ 0',
                title: 'Sistema de Inequações (2º e 1º Graus)',
                ineq1Disp: 'x² − 4 < 0',
                ineq2Disp: 'x − 1 ≥ 0',
                axisMin: -3, axisMax: 3, ticks: [-2, 1, 2],
                segs1: [{ from: -2, fromClosed: false, to: 2, toClosed: false }],
                segs2: [{ from: 1, fromClosed: true, to: '+inf', toClosed: false }],
                segsFinal: [{ from: 1, fromClosed: true, to: 2, toClosed: false }],
                expS1: 'ok',
                optsS1: [
                    { v: 'ok', l: '−2 < x < 2' },
                    { v: 'w1', l: 'x < −2 ou x > 2' },
                    { v: 'w2', l: '−2 ≤ x ≤ 2' }
                ],
                expS2: 'ok',
                optsS2: [
                    { v: 'ok', l: 'x ≥ 1' },
                    { v: 'w1', l: 'x > 1' },
                    { v: 'w2', l: 'x ≤ 1' }
                ],
                expFinal: 'ok',
                optsFinal: [
                    { v: 'ok', l: '[1, 2[ (1 ≤ x < 2)' },
                    { v: 'w1', l: ']−2, 2[' },
                    { v: 'w2', l: '[1, +∞[' }
                ],
                solFinalDisp: 'S = S₁ ∩ S₂ = { x ∈ ℝ | 1 ≤ x < 2 }'
            },
            {
                label: 'Simultânea: 0 < x² - 3x ≤ 4',
                title: 'Inequação Simultânea (Dupla Desigualdade)',
                ineq1Disp: 'x² − 3x > 0',
                ineq2Disp: 'x² − 3x − 4 ≤ 0',
                axisMin: -2, axisMax: 5, ticks: [-1, 0, 3, 4],
                segs1: [
                    { from: '-inf', fromClosed: false, to: 0, toClosed: false },
                    { from: 3, fromClosed: false, to: '+inf', toClosed: false }
                ],
                segs2: [{ from: -1, fromClosed: true, to: 4, toClosed: true }],
                segsFinal: [
                    { from: -1, fromClosed: true, to: 0, toClosed: false },
                    { from: 3, fromClosed: false, to: 4, toClosed: true }
                ],
                expS1: 'ok',
                optsS1: [
                    { v: 'ok', l: 'x < 0 ou x > 3' },
                    { v: 'w1', l: '0 < x < 3' },
                    { v: 'w2', l: 'x ≤ 0 ou x ≥ 3' }
                ],
                expS2: 'ok',
                optsS2: [
                    { v: 'ok', l: '−1 ≤ x ≤ 4' },
                    { v: 'w1', l: 'x ≤ −1 ou x ≥ 4' },
                    { v: 'w2', l: '−1 < x < 4' }
                ],
                expFinal: 'ok',
                optsFinal: [
                    { v: 'ok', l: '[−1, 0[ ∪ ]3, 4]' },
                    { v: 'w1', l: '[−1, 4]' },
                    { v: 'w2', l: ']0, 3[' }
                ],
                solFinalDisp: 'S = { x ∈ ℝ | −1 ≤ x < 0 ou 3 < x ≤ 4 }'
            },
            {
                label: 'Sistema: -x² + 9 > 0  e  2x + 2 > 0',
                title: 'Sistema de Inequações (a < 0 e 1º Grau)',
                ineq1Disp: '−x² + 9 > 0',
                ineq2Disp: '2x + 2 > 0',
                axisMin: -4, axisMax: 4, ticks: [-3, -1, 3],
                segs1: [{ from: -3, fromClosed: false, to: 3, toClosed: false }],
                segs2: [{ from: -1, fromClosed: false, to: '+inf', toClosed: false }],
                segsFinal: [{ from: -1, fromClosed: false, to: 3, toClosed: false }],
                expS1: 'ok',
                optsS1: [
                    { v: 'ok', l: '−3 < x < 3' },
                    { v: 'w1', l: 'x < −3 ou x > 3' },
                    { v: 'w2', l: '−3 ≤ x ≤ 3' }
                ],
                expS2: 'ok',
                optsS2: [
                    { v: 'ok', l: 'x > −1' },
                    { v: 'w1', l: 'x > 1' },
                    { v: 'w2', l: 'x < −1' }
                ],
                expFinal: 'ok',
                optsFinal: [
                    { v: 'ok', l: ']−1, 3[ (−1 < x < 3)' },
                    { v: 'w1', l: ']−3, 3[' },
                    { v: 'w2', l: ']−3, −1[' }
                ],
                solFinalDisp: 'S = S₁ ∩ S₂ = { x ∈ ℝ | −1 < x < 3 }'
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleIneq21EmKeydown === 'function') handleIneq21EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'afim-lei-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'pontos'; // 'pontos' ou 'modelagem'
        activeCalcState.activePart = 'ptX1';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Lei a partir de Dois Pontos
        activeCalcState.ptX1 = '1';
        activeCalcState.ptY1 = '5';
        activeCalcState.ptX2 = '3';
        activeCalcState.ptY2 = '11';
        activeCalcState.evalX = '4';
        activeCalcState.ptsData = null;
        activeCalcState.inA = '';
        activeCalcState.inB = '';
        activeCalcState.inLaw = '';
        activeCalcState.inEval = '';

        activeCalcState.presetsPontos = [
            { x1: '1', y1: '5', x2: '3', y2: '11', evalX: '4', label: 'P₁(1, 5) e P₂(3, 11) → f(x) = 3x + 2' },
            { x1: '-1', y1: '6', x2: '2', y2: '0', evalX: '3', label: 'P₁(-1, 6) e P₂(2, 0) → f(x) = -2x + 4' },
            { x1: '0', y1: '-3', x2: '4', y2: '5', evalX: '2', label: 'Com Corte y: (0, -3) e (4, 5)' },
            { x1: '0', y1: '0', x2: '3', y2: '-6', evalX: '-2', label: 'Linear (Origem): (0, 0) e (3, -6)' },
            { x1: '2', y1: '3', x2: '6', y2: '5', evalX: '8', label: 'Coeficiente Decimal: (2, 3) e (6, 5)' }
        ];

        // Aba 2: Modelagem Aplicada (Valor Fixo + Variável)
        activeCalcState.inModA = '';
        activeCalcState.inModB = '';
        activeCalcState.inModLaw = '';
        activeCalcState.inModEval = '';

        activeCalcState.presetsMod = [
            {
                label: 'Corrida de Aplicativo (R$)',
                title: 'Tarifa de Transporte por Quilómetro',
                statement: 'Uma corrida de aplicativo cobra bandeirada fixa de R$ 5,00 mais R$ 2,50 por quilómetro rodado (x).',
                fnName: 'C', a: 2.5, b: 5,
                targetX: 10, targetY: 30,
                qEval: 'Custo total para x = 10 km (R$)',
                xUnit: 'km', yUnit: 'R$'
            },
            {
                label: 'Salário + Comissão (R$)',
                title: 'Remuneração Mensal de Vendedor',
                statement: 'Um vendedor recebe salário fixo de R$ 1.500,00 mais comissão de R$ 50,00 por produto vendido (x).',
                fnName: 'S', a: 50, b: 1500,
                targetX: 12, targetY: 2100,
                qEval: 'Salário total com x = 12 vendas (R$)',
                xUnit: 'vendas', yUnit: 'R$'
            },
            {
                label: 'Reservatório Esvaziando (L)',
                title: 'Vazão Constante de Água',
                statement: 'Um reservatório com 200 litros de água é esvaziado a uma taxa constante de 15 litros por minuto (x).',
                fnName: 'V', a: -15, b: 200,
                targetX: 8, targetY: 80,
                qEval: 'Volume restante após x = 8 min (L)',
                xUnit: 'min', yUnit: 'L'
            },
            {
                label: 'Aluguel de Bicicleta (R$)',
                title: 'Tarifa por Hora de Uso',
                statement: 'O aluguel de uma bicicleta elétrica custa R$ 4,00 de desbloqueio mais R$ 3,00 por hora (x) de utilização.',
                fnName: 'P', a: 3, b: 4,
                targetX: 5, targetY: 19,
                qEval: 'Valor pago por x = 5 horas (R$)',
                xUnit: 'h', yUnit: 'R$'
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAfimLei1EmKeydown === 'function') handleAfimLei1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'modular-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activeTab = 'grafico'; // 'grafico' ou 'equacoes'
        activeCalcState.activePart = 'coefA';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.presetIdx = 0;

        // Aba 1: Gráfico em V, Vértice e Conjunto Imagem
        activeCalcState.coefA = '1';
        activeCalcState.coefB = '-2';
        activeCalcState.coefC = '0';
        activeCalcState.modData = null;
        activeCalcState.inXv = '';
        activeCalcState.inYv = '';
        activeCalcState.inCutY = '';
        activeCalcState.inImgDir = '';
        activeCalcState.inImgMin = '';

        activeCalcState.presetsGraf = [
            { a: '1', b: '-2', c: '0', label: 'f(x) = |x - 2| (Reflexão no Eixo x)' },
            { a: '1', b: '0', c: '0', label: 'f(x) = |x| (Básica, V(0, 0))' },
            { a: '2', b: '-4', c: '1', label: 'f(x) = |2x - 4| + 1 → V(2, 1)' },
            { a: '1', b: '3', c: '-2', label: 'f(x) = |x + 3| - 2 → V(-3, -2)' },
            { a: '-1', b: '2', c: '1', label: 'f(x) = |-x + 2| + 1 → V(2, 1)' }
        ];

        // Aba 2: Equações e Inequações Modulares
        activeCalcState.inHasSol = '';
        activeCalcState.inR1 = '';
        activeCalcState.inR2 = '';
        activeCalcState.inSolKind = '';

        activeCalcState.presetsEq = [
            {
                label: 'Equação: |x - 3| = 2',
                exprDisp: '|x − 3| = 2',
                ruleHint: 'x − 3 = −2 ou x − 3 = +2 (pontos a distância 2 de x = 3)',
                hasSol: true, r1: 1, r2: 5, center: 3, kVal: 2,
                solKind: 'pontos', closed: true,
                geomNote: 'Dois pontos simétricos em torno de x = 3',
                solText: 'S = { 1, 5 }'
            },
            {
                label: 'Equação: |2x - 4| = 6',
                exprDisp: '|2x − 4| = 6',
                ruleHint: '2x − 4 = −6 (x = −1) ou 2x − 4 = +6 (x = 5)',
                hasSol: true, r1: -1, r2: 5, center: 2, kVal: 6,
                solKind: 'pontos', closed: true,
                geomNote: 'Dois pontos simétricos em torno do vértice x = 2',
                solText: 'S = { −1, 5 }'
            },
            {
                label: 'Inequação (<): |x - 2| < 3',
                exprDisp: '|x − 2| < 3',
                ruleHint: '−3 < x − 2 < 3 ⇒ distância até x = 2 menor que 3',
                hasSol: true, r1: -1, r2: 5, center: 2, kVal: 3,
                solKind: 'meio', closed: false,
                geomNote: 'Intervalo aberto entre as raízes (−1 < x < 5)',
                solText: 'S = { x ∈ ℝ | −1 < x < 5 } = ]−1, 5['
            },
            {
                label: 'Inequação (≥): |x - 1| ≥ 2',
                exprDisp: '|x − 1| ≥ 2',
                ruleHint: 'x − 1 ≤ −2 ou x − 1 ≥ 2 ⇒ distância até x = 1 maior ou igual a 2',
                hasSol: true, r1: -1, r2: 3, center: 1, kVal: 2,
                solKind: 'extremos', closed: true,
                geomNote: 'Semirretas exteriores com extremos fechados',
                solText: 'S = { x ∈ ℝ | x ≤ −1 ou x ≥ 3 }'
            },
            {
                label: 'Impossível: |2x + 1| = -4',
                exprDisp: '|2x + 1| = −4',
                ruleHint: 'Como |u| ≥ 0 para todo u ∈ ℝ, o módulo nunca é negativo.',
                hasSol: false, r1: 0, r2: 0, center: 0, kVal: -4,
                solKind: 'vazio', closed: false,
                geomNote: '',
                solText: 'S = ∅ (Conjunto vazio)'
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleModular1EmKeydown === 'function') handleModular1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'rev-potencias-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.revPotPresets = [
            { id: 'prod', label: '2³ · 2⁴', type: 'produto', base: 2, exp1: 3, exp2: 4 },
            { id: 'quoc', label: '3⁷ ÷ 3⁴', type: 'quociente', base: 3, exp1: 7, exp2: 4 },
            { id: 'pot', label: '(2³)²', type: 'potencia', base: 2, exp1: 3, exp2: 2 },
            { id: 'neg', label: '2⁻³', type: 'negativo', base: 2, exp1: -3, exp2: 0 },
            { id: 'fracneg', label: '(2/3)⁻²', type: 'frac-neg', base: 2, baseDen: 3, exp1: -2, exp2: 0 },
            { id: 'frac', label: '8^(2/3)', type: 'fracionario', base: 8, exp1: 2, exp2: 3 },
            { id: 'prodsinal', label: '5⁴ · 5⁻²', type: 'produto', base: 5, exp1: 4, exp2: -2 }
        ];
        activeCalcState.revPotPresetIdx = 0;
        activeCalcState.revPotCustomMode = false;
        activeCalcState.revPotSetup = {
            type: 'produto',
            base: '2',
            baseDen: '3',
            exp1: '3',
            exp2: '4'
        };
        activeCalcState.revPotProblem = null;
        activeCalcState.revPotInputs = {
            op1: '',
            op2: '',
            resExp: '',
            invNum: '',
            invDen: '',
            posExp: '',
            radIdx: '',
            radExp: '',
            finalNum: '',
            finalDen: ''
        };
        activeCalcState.revPotStatus = {
            op1: null,
            op2: null,
            resExp: null,
            invNum: null,
            invDen: null,
            posExp: null,
            radIdx: null,
            radExp: null,
            finalNum: null,
            finalDen: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRevPot1EmKeydown === 'function') handleRevPot1EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'cilindros-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.cilindros2EmPresetIdx = 0;
        activeCalcState.cilindros2EmCustomMode = false;
        activeCalcState.cilindros2EmPresets = [
            { mode: 'reto', r: '3', h: '5', label: 'Reto (r = 3, h = 5)', desc: 'Cilindro circular reto de raio r = 3 cm e altura h = 5 cm' },
            { mode: 'equilatero', r: '4', h: '8', label: 'Equilátero (r = 4)', desc: 'Cilindro equilátero de raio r = 4 cm (secção meridiana quadrada: h = 2r)' },
            { mode: 'reto', r: '5', h: '10', label: 'Reto (r = 5, h = 10)', desc: 'Cilindro circular reto de raio r = 5 cm e altura h = 10 cm' },
            { mode: 'equilatero', r: '3', h: '6', label: 'Equilátero (d = 6)', desc: 'Cilindro equilátero de diâmetro d = 6 cm (raio r = 3 cm e h = 2r)' },
            { mode: 'secao', r: '2', h: '7', label: 'Secção (r = 2, h = 7)', desc: 'Cilindro reto (r = 2 cm, h = 7 cm) — Secção meridiana, áreas e volume' }
        ];
        activeCalcState.cilindros2EmSetup = { mode: 'reto', r: '4', h: '6' };
        activeCalcState.cilindros2EmProblem = null;
        activeCalcState.cilindros2EmInputs = { inH: '', inAb: '', inAl: '', inAt: '', inVol: '' };
        activeCalcState.cilindros2EmStatus = { inH: null, inAb: null, inAl: null, inAt: null, inVol: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCilindros2EmKeydown === 'function') handleCilindros2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'cones-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.cones2EmPresetIdx = 0;
        activeCalcState.cones2EmCustomMode = false;
        activeCalcState.cones2EmPresets = [
            { mode: 'reto', r: '3', h: '4', label: 'Reto (r = 3, h = 4)', desc: 'Cone circular reto de raio r = 3 cm e altura h = 4 cm' },
            { mode: 'equilatero', r: '3', h: '6', label: 'Equilátero (r = 3)', desc: 'Cone equilátero de raio r = 3 cm (secção meridiana equilátera: g = 2r)' },
            { mode: 'reto', r: '5', h: '12', label: 'Reto (r = 5, h = 12)', desc: 'Cone circular reto de raio r = 5 cm e altura h = 12 cm' },
            { mode: 'equilatero', r: '6', h: '12', label: 'Equilátero (r = 6)', desc: 'Cone equilátero de raio r = 6 cm (geratriz g = 2r)' },
            { mode: 'reto', r: '6', h: '8', label: 'Reto (r = 6, h = 8)', desc: 'Cone circular reto de raio r = 6 cm e altura h = 8 cm' }
        ];
        activeCalcState.cones2EmSetup = { mode: 'reto', r: '3', h: '4' };
        activeCalcState.cones2EmProblem = null;
        activeCalcState.cones2EmInputs = { inG: '', inAb: '', inAl: '', inAt: '', inHCoef: '', inVol: '' };
        activeCalcState.cones2EmStatus = { inG: null, inAb: null, inAl: null, inAt: null, inHCoef: null, inVol: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCones2EmKeydown === 'function') handleCones2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'tronco-cone-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.troncoCone2EmPresetIdx = 0;
        activeCalcState.troncoCone2EmCustomMode = false;
        activeCalcState.troncoCone2EmPresets = [
            { R: '5', r: '2', h: '4', label: 'R = 5, r = 2, h = 4', desc: 'Tronco de cone reto com R = 5 cm, r = 2 cm e altura h = 4 cm' },
            { R: '6', r: '2', h: '3', label: 'R = 6, r = 2, h = 3', desc: 'Tronco de cone reto com R = 6 cm, r = 2 cm e altura h = 3 cm' },
            { R: '8', r: '2', h: '8', label: 'R = 8, r = 2, h = 8', desc: 'Tronco de cone reto com R = 8 cm, r = 2 cm e altura h = 8 cm' },
            { R: '7', r: '2', h: '12', label: 'R = 7, r = 2, h = 12', desc: 'Tronco de cone reto com R = 7 cm, r = 2 cm e altura h = 12 cm' },
            { R: '4', r: '1', h: '4', label: 'R = 4, r = 1, h = 4', desc: 'Tronco de cone reto com R = 4 cm, r = 1 cm e altura h = 4 cm' }
        ];
        activeCalcState.troncoCone2EmSetup = { R: '5', r: '2', h: '4' };
        activeCalcState.troncoCone2EmProblem = null;
        activeCalcState.troncoCone2EmInputs = { inG: '', inAl: '', inAt: '', inVol: '' };
        activeCalcState.troncoCone2EmStatus = { inG: null, inAl: null, inAt: null, inVol: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTroncoCone2EmKeydown === 'function') handleTroncoCone2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'esferas-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.esferas2EmPresetIdx = 0;
        activeCalcState.esferas2EmCustomMode = false;
        activeCalcState.esferas2EmPresets = [
            { mode: 'esfera', R: '3', d: '0', alpha: '360', label: 'Esfera (R = 3)', desc: 'Esfera de raio R = 3 cm — Superfície esférica e volume' },
            { mode: 'secao', R: '5', d: '3', alpha: '360', label: 'Secção (R = 5, d = 3)', desc: 'Esfera de raio R = 5 cm seccionada a d = 3 cm do centro' },
            { mode: 'esfera', R: '6', d: '0', alpha: '360', label: 'Esfera (R = 6)', desc: 'Esfera de raio R = 6 cm — Superfície esférica e volume' },
            { mode: 'fuso', R: '3', d: '0', alpha: '90', label: 'Fuso/Cunha (R = 3, 90°)', desc: 'Fuso e cunha esférica de raio R = 3 cm e ângulo α = 90°' },
            { mode: 'fuso', R: '6', d: '0', alpha: '60', label: 'Fuso/Cunha (R = 6, 60°)', desc: 'Fuso e cunha esférica de raio R = 6 cm e ângulo α = 60°' }
        ];
        activeCalcState.esferas2EmSetup = { mode: 'esfera', R: '3', d: '3', alpha: '90' };
        activeCalcState.esferas2EmProblem = null;
        activeCalcState.esferas2EmInputs = { inArea: '', inVol: '', inRSec: '', inAreaSec: '', inAreaMax: '', inAreaEsf: '', inAreaFuso: '', inVolCunha: '', inAreaTotalCunha: '' };
        activeCalcState.esferas2EmStatus = { inArea: null, inVol: null, inRSec: null, inAreaSec: null, inAreaMax: null, inAreaEsf: null, inAreaFuso: null, inVolCunha: null, inAreaTotalCunha: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEsferas2EmKeydown === 'function') handleEsferas2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'partes-esfera-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.partesEsfera2EmPresetIdx = 0;
        activeCalcState.partesEsfera2EmCustomMode = false;
        activeCalcState.partesEsfera2EmPresets = [
            { mode: 'hemisferio', R: '3', h: '3', label: 'Hemisfério (R = 3)', desc: 'Hemisfério (semiesfera) de raio R = 3 cm — Áreas e volume' },
            { mode: 'calota', R: '15', h: '3', label: 'Calota (R = 15, h = 3)', desc: 'Calota e segmento esférico de 1 base (R = 15 cm, h = 3 cm)' },
            { mode: 'zona', R: '5', h: '4', label: 'Zona Esf. (R = 5, h = 4)', desc: 'Zona esférica de altura h = 4 cm em esfera de raio R = 5 cm' },
            { mode: 'hemisferio', R: '6', h: '6', label: 'Hemisfério (R = 6)', desc: 'Hemisfério (semiesfera) de raio R = 6 cm — Áreas e volume' },
            { mode: 'calota', R: '15', h: '6', label: 'Calota (R = 15, h = 6)', desc: 'Calota e segmento esférico de 1 base (R = 15 cm, h = 6 cm)' }
        ];
        activeCalcState.partesEsfera2EmSetup = { mode: 'hemisferio', R: '3', h: '3' };
        activeCalcState.partesEsfera2EmProblem = null;
        activeCalcState.partesEsfera2EmInputs = { inACal: '', inABase: '', inRBase: '', inAZona: '', inATotal: '', inVol: '', inAEsf: '', inARest: '' };
        activeCalcState.partesEsfera2EmStatus = { inACal: null, inABase: null, inRBase: null, inAZona: null, inATotal: null, inVol: null, inAEsf: null, inARest: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePartesEsfera2EmKeydown === 'function') handlePartesEsfera2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'matrizes-def-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.matrizesDef2EmPresetIdx = 0;
        activeCalcState.matrizesDef2EmCustomMode = false;
        activeCalcState.matrizesDef2EmPresets = [
            { mode: 'linear', m: 2, n: 3, ci: 2, cj: -1, c0: 0, label: '2×3: aᵢⱼ = 2i − j', formulaHtml: 'a<sub>ij</sub> = 2i &minus; j', desc: 'Matriz A = (aᵢⱼ)₂ₓ₃ definida por aᵢⱼ = 2i − j' },
            { mode: 'identidade', m: 3, n: 3, ci: 1, cj: 0, c0: 0, label: '3×3: Identidade I₃', formulaHtml: 'a<sub>ij</sub> = 1 (se i = j) ou 0 (se i &ne; j)', desc: 'Matriz A = (aᵢⱼ)₃ₓ₃ definida por aᵢⱼ = 1 (i = j) e 0 (i ≠ j)' },
            { mode: 'linear', m: 3, n: 3, ci: 1, cj: 2, c0: 0, label: '3×3: aᵢⱼ = i + 2j', formulaHtml: 'a<sub>ij</sub> = i + 2j', desc: 'Matriz A = (aᵢⱼ)₃ₓ₃ definida por aᵢⱼ = i + 2j' },
            { mode: 'triangular', m: 3, n: 3, ci: 1, cj: 1, c0: 0, label: '3×3: Triangular Sup.', formulaHtml: 'a<sub>ij</sub> = i + j (se i &le; j) ou 0 (se i &gt; j)', desc: 'Matriz A = (aᵢⱼ)₃ₓ₃ com aᵢⱼ = i + j (i ≤ j) e 0 (i > j)' },
            { mode: 'quadratica', m: 3, n: 2, ci: 1, cj: -1, c0: 0, label: '3×2: aᵢⱼ = i² − j', formulaHtml: 'a<sub>ij</sub> = i&sup2; &minus; j', desc: 'Matriz A = (aᵢⱼ)₃ₓ₂ definida por aᵢⱼ = i² − j' }
        ];
        activeCalcState.matrizesDef2EmSetup = { mode: 'linear', m: 2, n: 3, ci: '2', cj: '-1', c0: '0' };
        activeCalcState.matrizesDef2EmProblem = null;
        activeCalcState.matrizesDef2EmInputs = {};
        activeCalcState.matrizesDef2EmStatus = {};
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleMatrizesDef2EmKeydown === 'function') handleMatrizesDef2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'op-mat-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.opMat2EmPresetIdx = 0;
        activeCalcState.opMat2EmCustomMode = false;
        activeCalcState.opMat2EmPresets = [
            {
                op: 'soma',
                m: 2,
                n: 3,
                kA: 1,
                kB: 1,
                A: [[2, -1, 4], [0, 3, -2]],
                B: [[1, 5, -3], [4, -2, 6]],
                label: '2×3: A + B',
                desc: 'Adição de matrizes 2 × 3: calcule C = A + B'
            },
            {
                op: 'subtracao',
                m: 2,
                n: 2,
                kA: 1,
                kB: -1,
                A: [[5, -2], [3, 4]],
                B: [[2, 3], [-1, 6]],
                label: '2×2: A − B',
                desc: 'Subtração de matrizes 2 × 2: calcule C = A − B'
            },
            {
                op: 'combinacao',
                m: 2,
                n: 2,
                kA: 2,
                kB: -3,
                A: [[3, -1], [0, 4]],
                B: [[1, 2], [-2, 1]],
                label: '2×2: 2A − 3B',
                desc: 'Combinação linear 2 × 2: calcule C = 2A − 3B'
            },
            {
                op: 'soma',
                m: 3,
                n: 2,
                kA: 1,
                kB: 1,
                A: [[1, 4], [-2, 3], [5, 0]],
                B: [[3, -1], [2, -5], [-4, 2]],
                label: '3×2: A + B',
                desc: 'Adição de matrizes 3 × 2: calcule C = A + B'
            },
            {
                op: 'combinacao',
                m: 2,
                n: 3,
                kA: 3,
                kB: 2,
                A: [[1, 0, -2], [2, -1, 3]],
                B: [[-1, 4, 1], [0, 2, -2]],
                label: '2×3: 3A + 2B',
                desc: 'Combinação linear 2 × 3: calcule C = 3A + 2B'
            }
        ];
        activeCalcState.opMat2EmSetup = {
            m: 2,
            n: 2,
            kA: '2',
            kB: '1',
            A: [['2', '1'], ['0', '3']],
            B: [['1', '-1'], ['4', '2']]
        };
        activeCalcState.opMat2EmProblem = null;
        activeCalcState.opMat2EmInputs = {};
        activeCalcState.opMat2EmStatus = {};
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleOpMat2EmKeydown === 'function') handleOpMat2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'mult-mat-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.multMat2EmPresetIdx = 0;
        activeCalcState.multMat2EmCustomMode = false;
        activeCalcState.multMat2EmPresets = [
            {
                m: 2,
                p: 2,
                n: 2,
                A: [[2, 1], [3, 4]],
                B: [[1, -2], [5, 0]],
                label: '2×2 · 2×2',
                desc: 'Produto de matrizes quadradas: A₂ₓ₂ · B₂ₓ₂'
            },
            {
                m: 2,
                p: 3,
                n: 2,
                A: [[1, 2, -1], [0, 3, 2]],
                B: [[2, 0], [-1, 4], [3, 1]],
                label: '2×3 · 3×2',
                desc: 'Produto retangular compatível: A₂ₓ₃ · B₃ₓ₂'
            },
            {
                m: 2,
                p: 3,
                n: 1,
                A: [[3, -1, 2], [1, 4, -2]],
                B: [[2], [5], [1]],
                label: '2×3 · 3×1',
                desc: 'Matriz 2 × 3 multiplicada por vetor coluna 3 × 1'
            },
            {
                m: 3,
                p: 2,
                n: 2,
                A: [[1, -2], [3, 0], [-1, 4]],
                B: [[2, 5], [-1, 3]],
                label: '3×2 · 2×2',
                desc: 'Produto compatível: A₃ₓ₂ · B₂ₓ₂'
            },
            {
                m: 2,
                p: 2,
                n: 2,
                A: [[4, -3], [2, 7]],
                B: [[1, 0], [0, 1]],
                label: '2×2: A · I₂',
                desc: 'Elemento neutro da multiplicação: A₂ₓ₂ · I₂'
            }
        ];
        activeCalcState.multMat2EmSetup = {
            m: 2,
            p: 2,
            n: 2,
            A: [['2', '1'], ['0', '3']],
            B: [['1', '-1'], ['4', '2']]
        };
        activeCalcState.multMat2EmProblem = null;
        activeCalcState.multMat2EmInputs = {};
        activeCalcState.multMat2EmStatus = {};
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleMultMat2EmKeydown === 'function') handleMultMat2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'inversa-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.inversa2EmPresetIdx = 0;
        activeCalcState.inversa2EmCustomMode = false;
        activeCalcState.inversa2EmPresets = [
            {
                a: 3, b: 2, c: 4, d: 3,
                label: 'det = 1: [[3,2],[4,3]]',
                desc: 'Matriz 2 × 2 unimodular (det A = 1) — Inversa com entradas inteiras'
            },
            {
                a: 2, b: 5, c: 1, d: 3,
                label: 'det = 1: [[2,5],[1,3]]',
                desc: 'Matriz 2 × 2 invertível (det A = 1) — Troca da diagonal e sinais'
            },
            {
                a: 2, b: 3, c: 1, d: 1,
                label: 'det = −1: [[2,3],[1,1]]',
                desc: 'Matriz 2 × 2 com determinante negativo (det A = −1)'
            },
            {
                a: 4, b: 2, c: 3, d: 2,
                label: 'det = 2: [[4,2],[3,2]]',
                desc: 'Matriz 2 × 2 com det A = 2 — Divisão da adjunta por det(A)'
            },
            {
                a: 5, b: 3, c: 3, d: 2,
                label: 'det = 1: [[5,3],[3,2]]',
                desc: 'Matriz 2 × 2 simétrica invertível (det A = 1)'
            }
        ];
        activeCalcState.inversa2EmSetup = { a: '3', b: '2', c: '4', d: '3' };
        activeCalcState.inversa2EmProblem = null;
        activeCalcState.inversa2EmInputs = {
            inDet: '', adj_1_1: '', adj_1_2: '', adj_2_1: '', adj_2_2: '',
            inv_1_1: '', inv_1_2: '', inv_2_1: '', inv_2_2: '', inId11: '', inId12: ''
        };
        activeCalcState.inversa2EmStatus = {
            inDet: null, adj_1_1: null, adj_1_2: null, adj_2_1: null, adj_2_2: null,
            inv_1_1: null, inv_1_2: null, inv_2_1: null, inv_2_2: null, inId11: null, inId12: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleInversa2EmKeydown === 'function') handleInversa2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'det-sar-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.detSar2EmPresetIdx = 0;
        activeCalcState.detSar2EmCustomMode = false;
        activeCalcState.detSar2EmPresets = [
            {
                order: 3,
                M: [[2, 1, 3], [0, -1, 4], [1, 2, 1]],
                label: '3×3: Sarrus Padrão',
                desc: 'Determinante de ordem 3 pela Regra de Sarrus'
            },
            {
                order: 2,
                M: [[4, -3], [2, 5]],
                label: '2×2: Ordem 2',
                desc: 'Determinante de ordem 2: det(A) = a₁₁·a₂₂ − a₁₂·a₂₁'
            },
            {
                order: 3,
                M: [[3, 2, -1], [1, 4, 2], [0, -2, 5]],
                label: '3×3: Sarrus c/ Zero',
                desc: 'Determinante 3 × 3 com elemento nulo na 3ª linha'
            },
            {
                order: 3,
                M: [[1, 2, 3], [2, 4, 6], [-1, 0, 2]],
                label: '3×3: Singular (det = 0)',
                desc: 'Matriz 3 × 3 com linhas proporcionais (L₂ = 2·L₁ ⇒ det = 0)'
            },
            {
                order: 2,
                M: [[-3, 7], [0, 6]],
                label: '2×2: Triangular',
                desc: 'Matriz triangular 2 × 2 (produto da diagonal principal)'
            }
        ];
        activeCalcState.detSar2EmSetup = {
            order: 3,
            M: [['2', '1', '3'], ['0', '-1', '4'], ['1', '2', '1']]
        };
        activeCalcState.detSar2EmProblem = null;
        activeCalcState.detSar2EmInputs = {
            p1: '', p2: '', p3: '', s1: '', s2: '', s3: '',
            inSumP: '', inSumS: '', inDet: '', inDet2A: ''
        };
        activeCalcState.detSar2EmStatus = {
            p1: null, p2: null, p3: null, s1: null, s2: null, s3: null,
            inSumP: null, inSumS: null, inDet: null, inDet2A: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleDetSar2EmKeydown === 'function') handleDetSar2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'laplace-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.laplace2EmPresetIdx = 0;
        activeCalcState.laplace2EmCustomMode = false;
        activeCalcState.laplace2EmPresets = [
            {
                method: 'laplace',
                order: 3,
                lineType: 'row',
                lineIdx: 0,
                M: [[2, 0, -3], [1, 4, 2], [-1, 3, 5]],
                label: 'Laplace 3×3 (L₁ c/ zero)',
                desc: 'Teorema de Laplace 3 × 3 — Expansão pela 1ª linha'
            },
            {
                method: 'chio',
                order: 3,
                lineType: 'row',
                lineIdx: 0,
                M: [[1, 2, -1], [3, 5, 2], [-2, 1, 4]],
                label: 'Chió 3×3 (a₁₁ = 1)',
                desc: 'Regra de Chió 3 × 3 — Abaixamento de ordem com pivô a₁₁ = 1'
            },
            {
                method: 'laplace',
                order: 4,
                lineType: 'col',
                lineIdx: 1,
                M: [[3, 0, 1, 2], [-1, 2, 0, 4], [2, 0, 3, -1], [1, 0, 2, 5]],
                label: 'Laplace 4×4 (C₂ c/ 3 zeros)',
                desc: 'Teorema de Laplace 4 × 4 — Expansão pela 2ª coluna'
            },
            {
                method: 'chio',
                order: 3,
                lineType: 'row',
                lineIdx: 0,
                M: [[1, -3, 2], [2, 0, 5], [4, -1, 3]],
                label: 'Chió 3×3 (c/ zero)',
                desc: 'Regra de Chió 3 × 3 — Redução para determinante 2 × 2'
            },
            {
                method: 'laplace',
                order: 3,
                lineType: 'row',
                lineIdx: 2,
                M: [[4, -1, 2], [3, 2, -2], [0, 5, 1]],
                label: 'Laplace 3×3 (L₃ c/ zero)',
                desc: 'Teorema de Laplace 3 × 3 — Expansão pela 3ª linha'
            }
        ];
        activeCalcState.laplace2EmSetup = {
            method: 'laplace',
            M: [['2', '0', '-3'], ['1', '4', '2'], ['-1', '3', '5']]
        };
        activeCalcState.laplace2EmProblem = null;
        activeCalcState.laplace2EmInputs = {};
        activeCalcState.laplace2EmStatus = {};
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleLaplace2EmKeydown === 'function') handleLaplace2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'sist-lin-intro-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.sistLinIntro2EmPresetIdx = 0;
        activeCalcState.sistLinIntro2EmCustomMode = false;
        activeCalcState.sistLinIntro2EmPresets = [
            {
                m: 2,
                n: 2,
                vars: ['x', 'y'],
                A: [[2, 3], [1, -2]],
                B: [8, -3],
                cand: [1, 2],
                label: '2×2: Sistema Padrão',
                desc: 'Sistema linear 2 × 2 — Forma matricial A · X = B e verificação de (1, 2)'
            },
            {
                m: 3,
                n: 3,
                vars: ['x', 'y', 'z'],
                A: [[1, 1, 1], [2, -1, 1], [1, 2, -1]],
                B: [6, 3, 2],
                cand: [1, 2, 3],
                label: '3×3: Sistema 3×3',
                desc: 'Sistema linear 3 × 3 — Matriz dos coeficientes e verificação de (1, 2, 3)'
            },
            {
                m: 2,
                n: 2,
                vars: ['x', 'y'],
                A: [[3, -2], [1, 4]],
                B: [0, 0],
                cand: [0, 0],
                label: '2×2: Homogêneo',
                desc: 'Sistema linear homogêneo (B = 0) e solução trivial (0, 0)'
            },
            {
                m: 2,
                n: 2,
                vars: ['x', 'y'],
                A: [[4, 0], [-2, 5]],
                B: [12, 4],
                cand: [3, 2],
                label: '2×2: Coef. Nulo',
                desc: 'Sistema linear 2 × 2 com incógnita ausente (coeficiente 0)'
            },
            {
                m: 2,
                n: 2,
                vars: ['x', 'y'],
                A: [[2, 1], [3, -1]],
                B: [7, 3],
                cand: [3, 1],
                label: '2×2: Teste de Solução',
                desc: 'Verifique se o par ordenado (3, 1) é solução de ambas as equações'
            }
        ];
        activeCalcState.sistLinIntro2EmSetup = {
            a11: '2', a12: '3', b1: '8',
            a21: '1', a22: '-2', b2: '-3',
            cx: '1', cy: '2'
        };
        activeCalcState.sistLinIntro2EmProblem = null;
        activeCalcState.sistLinIntro2EmInputs = {};
        activeCalcState.sistLinIntro2EmStatus = {};
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleSistLinIntro2EmKeydown === 'function') handleSistLinIntro2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'gauss-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.gauss2EmPresetIdx = 0;
        activeCalcState.gauss2EmCustomMode = false;
        activeCalcState.gauss2EmPresets = [
            {
                n: 2,
                vars: ['x', 'y'],
                aug: [[1, 2, 5], [2, 5, 12]],
                targetRow: 1,
                srcRow: 0,
                mult: -2,
                opHtml: 'L<sub>2</sub> &larr; L<sub>2</sub> &minus; 2L<sub>1</sub>',
                label: '2×2: L₂ ← L₂ − 2L₁',
                desc: 'Escalonamento 2 × 2 — Zere x na 2ª linha e resolva por substituição'
            },
            {
                n: 2,
                vars: ['x', 'y'],
                aug: [[1, -1, 1], [-3, 5, 1]],
                targetRow: 1,
                srcRow: 0,
                mult: 3,
                opHtml: 'L<sub>2</sub> &larr; L<sub>2</sub> + 3L<sub>1</sub>',
                label: '2×2: L₂ ← L₂ + 3L₁',
                desc: 'Escalonamento 2 × 2 — Eliminação de x com multiplicador positivo'
            },
            {
                n: 3,
                vars: ['x', 'y', 'z'],
                aug: [[1, 1, 1, 6], [2, 3, -1, 5], [0, 0, 2, 6]],
                targetRow: 1,
                srcRow: 0,
                mult: -2,
                opHtml: 'L<sub>2</sub> &larr; L<sub>2</sub> &minus; 2L<sub>1</sub>',
                label: '3×3: L₂ ← L₂ − 2L₁',
                desc: 'Escalonamento 3 × 3 — Obtenha forma triangular e resolva (x, y, z)'
            },
            {
                n: 3,
                vars: ['x', 'y', 'z'],
                aug: [[1, -1, 2, 7], [0, 1, 1, 3], [0, -2, 1, 3]],
                targetRow: 2,
                srcRow: 1,
                mult: 2,
                opHtml: 'L<sub>3</sub> &larr; L<sub>3</sub> + 2L<sub>2</sub>',
                label: '3×3: L₃ ← L₃ + 2L₂',
                desc: 'Escalonamento 3 × 3 — Elimine y na 3ª linha e retroceda'
            },
            {
                n: 2,
                vars: ['x', 'y'],
                aug: [[1, 3, 10], [4, 10, 34]],
                targetRow: 1,
                srcRow: 0,
                mult: -4,
                opHtml: 'L<sub>2</sub> &larr; L<sub>2</sub> &minus; 4L<sub>1</sub>',
                label: '2×2: L₂ ← L₂ − 4L₁',
                desc: 'Escalonamento 2 × 2 — Redução à forma escalonada e substituição'
            }
        ];
        activeCalcState.gauss2EmSetup = {
            a12: '2', b1: '5',
            a21: '2', a22: '5', b2: '12'
        };
        activeCalcState.gauss2EmProblem = null;
        activeCalcState.gauss2EmInputs = {};
        activeCalcState.gauss2EmStatus = {};
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleGauss2EmKeydown === 'function') handleGauss2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'cramer-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.cramer2EmPresetIdx = 0;
        activeCalcState.cramer2EmCustomMode = false;
        activeCalcState.cramer2EmPresets = [
            {
                n: 2,
                vars: ['x', 'y'],
                A: [[2, 3], [4, -1]],
                B: [13, 5],
                label: '2×2: Sistema Padrão',
                desc: 'Regra de Cramer 2 × 2 — Determinantes D, Dx, Dy e razões x, y'
            },
            {
                n: 2,
                vars: ['x', 'y'],
                A: [[3, 2], [1, 4]],
                B: [12, 14],
                label: '2×2: Det. Positivo',
                desc: 'Regra de Cramer 2 × 2 com determinante principal D = 10'
            },
            {
                n: 2,
                vars: ['x', 'y'],
                A: [[5, -2], [2, 3]],
                B: [-11, 7],
                label: '2×2: Solução Negativa',
                desc: 'Regra de Cramer 2 × 2 com incógnita negativa (x = −1, y = 3)'
            },
            {
                n: 3,
                vars: ['x', 'y', 'z'],
                A: [[1, 1, 1], [2, -1, 1], [1, 2, -1]],
                B: [6, 3, 2],
                label: '3×3: Sistema 3×3',
                desc: 'Regra de Cramer 3 × 3 — Determinantes D, Dx, Dy, Dz e solução (1, 2, 3)'
            },
            {
                n: 3,
                vars: ['x', 'y', 'z'],
                A: [[1, 2, 0], [0, 2, 1], [1, 0, 1]],
                B: [5, 8, 5],
                label: '3×3: Com Coef. Nulo',
                desc: 'Regra de Cramer 3 × 3 com coeficientes nulos (D = 4)'
            }
        ];
        activeCalcState.cramer2EmSetup = {
            a11: '2', a12: '3', b1: '13',
            a21: '4', a22: '-1', b2: '5'
        };
        activeCalcState.cramer2EmProblem = null;
        activeCalcState.cramer2EmInputs = {
            inD: '', inDx: '', inDy: '', inDz: '',
            sol_x: '', sol_y: '', sol_z: ''
        };
        activeCalcState.cramer2EmStatus = {
            inD: null, inDx: null, inDy: null, inDz: null,
            sol_x: null, sol_y: null, sol_z: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCramer2EmKeydown === 'function') handleCramer2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'discussao-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.discussao2EmPresetIdx = 0;
        activeCalcState.discussao2EmCustomMode = false;
        activeCalcState.discussao2EmPresets = [
            {
                n: 2,
                vars: ['x', 'y'],
                eqHtml: ['kx + 2y = 6', '3x + y = 3'],
                matHtml: [['k', '2'], ['3', '1']],
                alpha: 1,
                beta: -6,
                kCrit: 6,
                dxCrit: 0,
                dyCrit: 0,
                classCrit: 1,
                isHomog: false,
                label: '2×2: SPD / SPI (k = 6)',
                desc: 'Discussão 2 × 2 com parâmetro k — D(k) = k − 6'
            },
            {
                n: 2,
                vars: ['x', 'y'],
                eqHtml: ['2x + ky = 5', '4x + 6y = 7'],
                matHtml: [['2', 'k'], ['4', '6']],
                alpha: -4,
                beta: 12,
                kCrit: 3,
                dxCrit: 9,
                dyCrit: -6,
                classCrit: 2,
                isHomog: false,
                label: '2×2: SPD / SI (k = 3)',
                desc: 'Discussão 2 × 2 com parâmetro k — D(k) = −4k + 12'
            },
            {
                n: 2,
                vars: ['x', 'y'],
                eqHtml: ['3x &minus; 2y = 4', '6x + ky = 8'],
                matHtml: [['3', '&minus;2'], ['6', 'k']],
                alpha: 3,
                beta: 12,
                kCrit: -4,
                dxCrit: 0,
                dyCrit: 0,
                classCrit: 1,
                isHomog: false,
                label: '2×2: Raiz Negativa (k = −4)',
                desc: 'Discussão 2 × 2 com valor crítico negativo — D(k) = 3k + 12'
            },
            {
                n: 2,
                vars: ['x', 'y'],
                eqHtml: ['kx + 3y = 0', '2x + y = 0'],
                matHtml: [['k', '3'], ['2', '1']],
                alpha: 1,
                beta: -6,
                kCrit: 6,
                dxCrit: 0,
                dyCrit: 0,
                classCrit: 1,
                isHomog: true,
                label: '2×2 Homogêneo (k = 6)',
                desc: 'Sistema homogêneo com parâmetro k — Solução trivial vs. não-trivial'
            },
            {
                n: 3,
                vars: ['x', 'y', 'z'],
                eqHtml: ['x + y + z = 3', 'x + 2y + z = 4', '2x + 3y + kz = 7'],
                matHtml: [['1', '1', '1'], ['1', '2', '1'], ['2', '3', 'k']],
                alpha: 1,
                beta: -2,
                kCrit: 2,
                dxCrit: 0,
                dyCrit: 0,
                classCrit: 1,
                isHomog: false,
                label: '3×3: SPD / SPI (k = 2)',
                desc: 'Discussão 3 × 3 com parâmetro k na 3ª linha — D(k) = k − 2'
            }
        ];
        activeCalcState.discussao2EmSetup = {
            b1: '2', c1: '6',
            a2: '3', b2: '1', c2: '3'
        };
        activeCalcState.discussao2EmProblem = null;
        activeCalcState.discussao2EmInputs = {
            inAlpha: '', inBeta: '', inKCrit: '',
            inDxCrit: '', inDyCrit: '', inClassCrit: ''
        };
        activeCalcState.discussao2EmStatus = {
            inAlpha: null, inBeta: null, inKCrit: null,
            inDxCrit: null, inDyCrit: null, inClassCrit: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleDiscussao2EmKeydown === 'function') handleDiscussao2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'pfc-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.pfc2EmPresetIdx = 0;
        activeCalcState.pfc2EmCustomMode = false;
        activeCalcState.pfc2EmPresets = [
            {
                label: 'Senhas (c/ Repetição)',
                desc: 'Senhas de 3 dígitos usando {1, 2, 3, 4, 5} podendo repetir',
                ruleNote: 'Cada posição aceita qualquer um dos 5 dígitos disponíveis',
                slots: [
                    { name: '1º Dígito', choices: 5, hint: 'Qualquer um dos 5 dígitos {1,2,3,4,5}: 5 opções.' },
                    { name: '2º Dígito', choices: 5, hint: 'Como pode repetir, continuam 5 opções.' },
                    { name: '3º Dígito', choices: 5, hint: 'Como pode repetir, continuam 5 opções.' }
                ],
                altLabel: 'Se os 3 dígitos fossem distintos:',
                altVal: 60,
                altHint: 'Sem repetição, reduzimos 1 opção a cada etapa: 5 × 4 × 3 = 60.'
            },
            {
                label: 'Senhas Distintas',
                desc: 'Códigos de 3 letras distintas usando {A, B, C, D, E, F}',
                ruleNote: 'Sem repetição: cada escolha reduz 1 letra para a próxima etapa',
                slots: [
                    { name: '1ª Letra', choices: 6, hint: 'Todas as 6 letras estão disponíveis: 6 opções.' },
                    { name: '2ª Letra', choices: 5, hint: 'Excluindo a 1ª letra já usada, restam 5 opções.' },
                    { name: '3ª Letra', choices: 4, hint: 'Excluindo as 2 letras já usadas, restam 4 opções.' }
                ],
                altLabel: 'Se pudesse repetir letras:',
                altVal: 216,
                altHint: 'Com repetição nas 3 posições: 6 × 6 × 6 = 216.'
            },
            {
                label: '3 Alg. Distintos (c/ 0)',
                desc: 'Números de 3 algarismos distintos com {0, 1, 2, 3, 4}',
                ruleNote: 'Restrição: a centena não pode ser 0 (4 opções); depois libera o 0!',
                slots: [
                    { name: 'Centena (≠ 0)', choices: 4, hint: 'O zero não pode iniciar o número: restam {1,2,3,4} = 4 opções.' },
                    { name: 'Dezena', choices: 4, hint: 'Dos 5 algarismos, tira o da centena e entra o 0: 4 opções.' },
                    { name: 'Unidade', choices: 3, hint: 'Excluindo os 2 algarismos já usados, restam 3 opções.' }
                ],
                altLabel: 'Com repetição (3 algarismos):',
                altVal: 100,
                altHint: 'Centena tem 4 opções (≠ 0), dezena e unidade têm 5: 4 × 5 × 5 = 100.'
            },
            {
                label: 'Pares 3 Alg. Distintos',
                desc: 'Números pares de 3 algarismos distintos com {1, 2, 3, 4, 5}',
                ruleNote: 'Comece pela restrição da unidade par {2, 4} (2 opções) e volte à centena',
                slots: [
                    { name: 'Centena', choices: 4, hint: 'Após fixar 1 par na unidade, sobram 4 algarismos para a centena.' },
                    { name: 'Dezena', choices: 3, hint: 'Após fixar unidade e centena, sobram 3 algarismos para a dezena.' },
                    { name: 'Unidade (par)', choices: 2, hint: 'Para ser par, a unidade só aceita {2, 4}: 2 opções.' }
                ],
                altLabel: 'Todos os 3 alg. distintos (par/ímpar):',
                altVal: 60,
                altHint: 'Sem restrição de paridade: 5 × 4 × 3 = 60 números.'
            },
            {
                label: 'Cardápio Completo',
                desc: 'Escolher 1 entrada (4), 1 prato principal (3) e 1 sobremesa (2)',
                ruleNote: 'Etapas independentes: multiplique o número de opções de cada etapa',
                slots: [
                    { name: 'Entrada', choices: 4, hint: 'Há 4 opções de entrada.' },
                    { name: 'Prato Princ.', choices: 3, hint: 'Há 3 opções de prato principal.' },
                    { name: 'Sobremesa', choices: 2, hint: 'Há 2 opções de sobremesa.' }
                ],
                altLabel: 'Sem sobremesa (entrada + prato):',
                altVal: 12,
                altHint: 'Apenas as duas primeiras etapas: 4 × 3 = 12 combinações.'
            }
        ];
        activeCalcState.pfc2EmSetup = { pool: '5', k: 3, distinct: true };
        activeCalcState.pfc2EmProblem = null;
        activeCalcState.pfc2EmInputs = { s0: '', s1: '', s2: '', s3: '', inTotal: '', inAlt: '' };
        activeCalcState.pfc2EmStatus = { s0: null, s1: null, s2: null, s3: null, inTotal: null, inAlt: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePfc2EmKeydown === 'function') handlePfc2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'perm-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.perm2EmPresetIdx = 0;
        activeCalcState.perm2EmCustomMode = false;
        activeCalcState.perm2EmPresets = [
            { mode: 'palavra', word: 'LIVRO', n: 5, label: 'Simples: LIVRO', desc: 'Anagramas da palavra LIVRO (5 letras distintas)' },
            { mode: 'palavra', word: 'ARARA', n: 5, label: 'Repetição: ARARA', desc: 'Anagramas da palavra ARARA (letras repetidas: 3 A e 2 R)' },
            { mode: 'circular', word: '', n: 5, label: 'Circular: 5 pessoas', desc: 'Permutação circular de 5 pessoas ao redor de uma mesa' },
            { mode: 'palavra', word: 'BANANA', n: 6, label: 'Repetição: BANANA', desc: 'Anagramas da palavra BANANA (letras repetidas: 3 A e 2 N)' },
            { mode: 'palavra', word: 'AMOR', n: 4, label: 'Simples: AMOR', desc: 'Anagramas da palavra AMOR (4 letras distintas)' }
        ];
        activeCalcState.perm2EmSetup = { mode: 'palavra', word: 'CASA', n: '5' };
        activeCalcState.perm2EmProblem = null;
        activeCalcState.perm2EmInputs = { inN: '', inNumFat: '', inDenFat: '', inNMinus1: '', inResult: '', inExtra: '' };
        activeCalcState.perm2EmStatus = { inN: null, inNumFat: null, inDenFat: null, inNMinus1: null, inResult: null, inExtra: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePerm2EmKeydown === 'function') handlePerm2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'arr-comb-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.arrComb2EmPresetIdx = 0;
        activeCalcState.arrComb2EmCustomMode = false;
        activeCalcState.arrComb2EmPresets = [
            {
                type: 'comb', n: 6, p: 3,
                label: 'Comissão: C(6, 3)',
                desc: 'Formar uma comissão de 3 alunos dentre 6 candidatos (sem cargos distintos)'
            },
            {
                type: 'arr', n: 5, p: 3,
                label: 'Pódio: A(5, 3)',
                desc: 'Definir 1º, 2º e 3º lugares (pódio) em uma corrida com 5 atletas'
            },
            {
                type: 'arr', n: 6, p: 2,
                label: 'Diretoria: A(6, 2)',
                desc: 'Eleger Presidente e Vice-Presidente dentre 6 sócios de um clube'
            },
            {
                type: 'comb', n: 7, p: 2,
                label: 'Duplas: C(7, 2)',
                desc: 'Escolher uma dupla de jogadores dentre 7 atletas disponíveis'
            },
            {
                type: 'comb', n: 8, p: 3,
                label: 'Equipe: C(8, 3)',
                desc: 'Selecionar 3 voluntários (mesma função) dentre 8 inscritos'
            }
        ];
        activeCalcState.arrComb2EmSetup = { type: 'comb', n: '6', p: '3' };
        activeCalcState.arrComb2EmProblem = null;
        activeCalcState.arrComb2EmInputs = { inOrderChoice: '', inN: '', inP: '', inDenFat: '', inResult: '', inCompare: '' };
        activeCalcState.arrComb2EmStatus = { inOrderChoice: null, inN: null, inP: null, inDenFat: null, inResult: null, inCompare: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleArrComb2EmKeydown === 'function') handleArrComb2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'prob-cond-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.probCond2EmPresetIdx = 0;
        activeCalcState.probCond2EmCustomMode = false;
        activeCalcState.probCond2EmPresets = [
            {
                nOmega: 6, nA: 3, nB: 4, nInter: 2,
                eventALabel: 'A: Face par {2, 4, 6}',
                eventBLabel: 'B: Face > 2 {3, 4, 5, 6}',
                label: 'Dado: Par | > 2',
                desc: 'Ao lançar 1 dado, sair face par (A), sabendo que saiu número maior que 2 (B)'
            },
            {
                nOmega: 30, nA: 12, nB: 18, nInter: 6,
                eventALabel: 'A: Fala inglês (12)',
                eventBLabel: 'B: Ser menina (18)',
                label: 'Turma: Inglês | Menina',
                desc: 'Turma de 30 alunos (18 meninas, 12 falam inglês, 6 meninas falam inglês): P(Inglês | Menina)'
            },
            {
                nOmega: 52, nA: 4, nB: 13, nInter: 1,
                eventALabel: 'A: Carta ser Ás (4)',
                eventBLabel: 'B: Naipe de Copas (13)',
                label: 'Cartas: Ás | Copas',
                desc: 'Baralho de 52 cartas: probabilidade de sair Ás (A), sabendo que a carta é de Copas (B)'
            },
            {
                nOmega: 36, nA: 10, nB: 6, nInter: 3,
                eventALabel: 'A: Soma ≥ 9 (10 pares)',
                eventBLabel: 'B: 1º dado = 5 (6 pares)',
                label: '2 Dados: Soma ≥ 9 | 1º=5',
                desc: 'Lançar 2 dados: probabilidade da soma ser ≥ 9 (A), sabendo que o 1º dado deu 5 (B)'
            },
            {
                nOmega: 50, nA: 8, nB: 20, nInter: 4,
                eventALabel: 'A: Peça defeituosa (8)',
                eventBLabel: 'B: Lote Turno I (20)',
                label: 'Urna: Defeito | Turno I',
                desc: '50 peças (20 do Turno I, 8 defeituosas no total, 4 em ambos): P(Defeituosa | Turno I)'
            }
        ];
        activeCalcState.probCond2EmSetup = { nOmega: '30', nA: '12', nB: '18', nInter: '6' };
        activeCalcState.probCond2EmProblem = null;
        activeCalcState.probCond2EmInputs = { inNB: '', inNInter: '', inCondAB: '', inCondBA: '' };
        activeCalcState.probCond2EmStatus = { inNB: null, inNInter: null, inCondAB: null, inCondBA: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProbCond2EmKeydown === 'function') handleProbCond2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'prob-av-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.probAv2EmPresetIdx = 0;
        activeCalcState.probAv2EmCustomMode = false;
        activeCalcState.probAv2EmPresets = [
            {
                mode: 'sem_rep',
                p1Num: 4, p1Den: 10,
                p2Num: 3, p2Den: 9,
                step1Label: '1ª bola azul P(A₁):',
                step2Label: '2ª azul dado 1ª P(A₂ | A₁):',
                compLabel: 'Pelo menos 1 vermelha (1 − P):',
                contextBadge: 'Sem reposição (eventos dependentes)',
                label: 'Urna: Sem Reposição',
                desc: 'Urna com 4 bolas azuis e 6 vermelhas: retirar 2 bolas seguidas SEM reposição e ambas serem azuis'
            },
            {
                mode: 'com_rep',
                p1Num: 4, p1Den: 10,
                p2Num: 4, p2Den: 10,
                step1Label: '1ª bola azul P(A₁):',
                step2Label: '2ª bola azul P(A₂):',
                compLabel: 'Pelo menos 1 vermelha (1 − P):',
                contextBadge: 'Com reposição (eventos independentes)',
                label: 'Urna: Com Reposição',
                desc: 'Urna com 4 bolas azuis e 6 vermelhas: retirar 2 bolas COM reposição e ambas serem azuis'
            },
            {
                mode: 'indep',
                p1Num: 1, p1Den: 2,
                p2Num: 2, p2Den: 6,
                step1Label: 'Cara na moeda P(A):',
                step2Label: 'Face > 4 no dado P(B):',
                compLabel: 'Não ocorrer ambos (1 − P):',
                contextBadge: 'Eventos independentes (E₁ e E₂)',
                label: 'Moeda + Dado (Indep.)',
                desc: 'Lançar 1 moeda honesta e 1 dado comum: sair Cara (A) e número maior que 4 (B)'
            },
            {
                mode: 'sem_rep',
                p1Num: 4, p1Den: 52,
                p2Num: 3, p2Den: 51,
                step1Label: '1ª carta ser Ás P(A₁):',
                step2Label: '2ª ser Ás dado 1ª P(A₂ | A₁):',
                compLabel: 'Pelo menos 1 não-Ás (1 − P):',
                contextBadge: 'Baralho 52 cartas — Sem reposição',
                label: 'Cartas: 2 Ases Seguidos',
                desc: 'Baralho de 52 cartas: sacar 2 cartas seguidas SEM reposição e ambas serem Ases'
            },
            {
                mode: 'indep',
                p1Num: 3, p1Den: 4,
                p2Num: 2, p2Den: 3,
                step1Label: '1º atirador acertar P(A):',
                step2Label: '2º atirador acertar P(B):',
                compLabel: 'Pelo menos 1 errar (1 − P):',
                contextBadge: 'Eventos independentes (disparos)',
                label: 'Alvo: 2 Disparos',
                desc: 'Dois atiradores independentes com chances 3/4 e 2/3 acertarem o alvo simultaneamente'
            }
        ];
        activeCalcState.probAv2EmSetup = { mode: 'sem_rep', fav: '4', other: '6' };
        activeCalcState.probAv2EmProblem = null;
        activeCalcState.probAv2EmInputs = { inP1: '', inP2: '', inBoth: '', inComp: '' };
        activeCalcState.probAv2EmStatus = { inP1: null, inP2: null, inBoth: null, inComp: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProbAv2EmKeydown === 'function') handleProbAv2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'binomio-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.binomio2EmPresetIdx = 0;
        activeCalcState.binomio2EmCustomMode = false;
        activeCalcState.binomio2EmPresets = [
            {
                a: 1, b: 2, n: 4, k: 3,
                label: '(x + 2)⁴ → 3º termo',
                desc: 'Desenvolvimento de (x + 2)⁴ — Calcule o 3º termo (T₃) e a soma dos coeficientes'
            },
            {
                a: 2, b: -1, n: 3, k: 2,
                label: '(2x − 1)³ → 2º termo',
                desc: 'Desenvolvimento de (2x − 1)³ — Calcule o 2º termo (T₂) e a soma dos coeficientes'
            },
            {
                a: 1, b: 1, n: 5, k: 4,
                label: '(x + 1)⁵ → 4º termo',
                desc: 'Desenvolvimento de (x + 1)⁵ — Coeficientes binomiais da 5ª linha de Pascal'
            },
            {
                a: 1, b: -3, n: 4, k: 5,
                label: '(x − 3)⁴ → Termo indep.',
                desc: 'Desenvolvimento de (x − 3)⁴ — Termo independente de x (5º termo, T₅)'
            },
            {
                a: 3, b: 2, n: 3, k: 3,
                label: '(3x + 2)³ → 3º termo',
                desc: 'Desenvolvimento de (3x + 2)³ — Calcule o 3º termo (T₃) e a soma dos coeficientes'
            }
        ];
        activeCalcState.binomio2EmSetup = { a: '1', b: '2', n: '4', k: '3' };
        activeCalcState.binomio2EmProblem = null;
        activeCalcState.binomio2EmInputs = { inP: '', inBinom: '', inExpX: '', inTermCoef: '', inSumCoef: '' };
        activeCalcState.binomio2EmStatus = { inP: null, inBinom: null, inExpX: null, inTermCoef: null, inSumCoef: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleBinomio2EmKeydown === 'function') handleBinomio2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'prob-uniao-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.probUniao2EmPresetIdx = 0;
        activeCalcState.probUniao2EmCustomMode = false;
        activeCalcState.probUniao2EmPresets = [
            {
                nOmega: 6, nA: 3, nB: 2, nInter: 1,
                eventALabel: 'A: Face par {2, 4, 6}',
                eventBLabel: 'B: Face > 4 {5, 6}',
                label: 'Dado: Par ou > 4',
                desc: 'Ao lançar 1 dado comum, probabilidade de sair número par (A) OU maior que 4 (B)'
            },
            {
                nOmega: 52, nA: 13, nB: 4, nInter: 1,
                eventALabel: 'A: Naipe de Copas (13)',
                eventBLabel: 'B: Carta ser Rei (4)',
                label: 'Cartas: Copas ou Rei',
                desc: 'Baralho de 52 cartas: sacar 1 carta e ela ser de Copas (A) OU Rei (B)'
            },
            {
                nOmega: 6, nA: 1, nB: 1, nInter: 0,
                eventALabel: 'A: Sair face 1 {1}',
                eventBLabel: 'B: Sair face 6 {6}',
                label: 'Mut. Exclusivos: 1 ou 6',
                desc: 'Lançar 1 dado: sair face 1 (A) OU face 6 (B) — Eventos mutuamente exclusivos'
            },
            {
                nOmega: 20, nA: 6, nB: 4, nInter: 1,
                eventALabel: 'A: Múltiplo de 3 (6)',
                eventBLabel: 'B: Múltiplo de 5 (4)',
                label: 'Urna (1–20): Múlt. 3 ou 5',
                desc: 'Sortear 1 número de 1 a 20: ser múltiplo de 3 (A) OU múltiplo de 5 (B)'
            },
            {
                nOmega: 40, nA: 22, nB: 15, nInter: 7,
                eventALabel: 'A: Estuda Inglês (22)',
                eventBLabel: 'B: Estuda Espanhol (15)',
                label: 'Turma (40): Inglês ou Esp.',
                desc: 'Turma de 40 alunos (22 estudam Inglês, 15 Espanhol e 7 ambos): P(Inglês ∪ Espanhol)'
            }
        ];
        activeCalcState.probUniao2EmSetup = { nOmega: '20', nA: '6', nB: '4', nInter: '1' };
        activeCalcState.probUniao2EmProblem = null;
        activeCalcState.probUniao2EmInputs = { inPA: '', inPB: '', inPInter: '', inPUnion: '', inPComp: '' };
        activeCalcState.probUniao2EmStatus = { inPA: null, inPB: null, inPInter: null, inPUnion: null, inPComp: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProbUniao2EmKeydown === 'function') handleProbUniao2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'prob-binomial-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.probBinomial2EmPresetIdx = 0;
        activeCalcState.probBinomial2EmCustomMode = false;
        activeCalcState.probBinomial2EmPresets = [
            {
                n: 4, k: 2, pNum: 1, pDen: 2,
                eventLabel: 'Sucesso: sair Cara (p = 1/2)',
                label: 'Moeda: 4 lanç., 2 caras',
                desc: 'Lançar uma moeda honesta 4 vezes: probabilidade de obter exatamente 2 caras'
            },
            {
                n: 3, k: 1, pNum: 1, pDen: 6,
                eventLabel: 'Sucesso: sair face 6 (p = 1/6)',
                label: 'Dado: 3 lanç., 1 face 6',
                desc: 'Lançar um dado comum 3 vezes: probabilidade de sair a face 6 exatamente 1 vez'
            },
            {
                n: 5, k: 3, pNum: 1, pDen: 2,
                eventLabel: 'Sucesso: acertar no chute (p = 1/2)',
                label: 'Prova V/F: 5 quest., 3 acertos',
                desc: 'Chutar 5 questões de Verdadeiro/Falso: probabilidade de acertar exatamente 3'
            },
            {
                n: 3, k: 2, pNum: 3, pDen: 4,
                eventLabel: 'Sucesso: converter pênalti (p = 3/4)',
                label: 'Pênaltis: 3 cobr., 2 gols',
                desc: 'Batedor com 3/4 de aproveitamento cobra 3 pênaltis: probabilidade de marcar 2 gols'
            },
            {
                n: 4, k: 1, pNum: 1, pDen: 5,
                eventLabel: 'Sucesso: peça defeituosa (p = 1/5)',
                label: 'Lote: 4 peças, 1 defeito',
                desc: 'Amostra de 4 peças (chance de defeito p = 1/5): probabilidade de haver 1 defeituosa'
            }
        ];
        activeCalcState.probBinomial2EmSetup = { n: '4', k: '2', pNum: '1', pDen: '2' };
        activeCalcState.probBinomial2EmProblem = null;
        activeCalcState.probBinomial2EmInputs = { inQ: '', inComb: '', inProbK: '', inProbZero: '' };
        activeCalcState.probBinomial2EmStatus = { inQ: null, inComb: null, inProbK: null, inProbZero: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProbBinomial2EmKeydown === 'function') handleProbBinomial2EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'rev-afim-quad-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.revAfimQuad3EmPresetIdx = 0;
        activeCalcState.revAfimQuad3EmCustomMode = false;
        activeCalcState.revAfimQuad3EmPresets = [
            {
                mode: 'afim', a: 2, b: -6, c: 0,
                label: 'Afim: f(x) = 2x − 6',
                desc: 'Função Afim f(x) = 2x − 6 — Zero da função, intercepto y e crescimento'
            },
            {
                mode: 'quad', a: 1, b: -4, c: 3,
                label: 'Quadrática: x² − 4x + 3',
                desc: 'Função Quadrática f(x) = x² − 4x + 3 — Discriminante, raízes e vértice'
            },
            {
                mode: 'quad', a: -1, b: 2, c: 3,
                label: 'Parábola Máx.: −x² + 2x + 3',
                desc: 'Parábola com concavidade para baixo f(x) = −x² + 2x + 3 — Ponto de máximo'
            },
            {
                mode: 'afim', a: -3, b: 9, c: 0,
                label: 'Afim Decresc.: −3x + 9',
                desc: 'Função Afim decrescente f(x) = −3x + 9 — Raiz e comportamento'
            },
            {
                mode: 'inter', a: 1, b: -3, c: 2, m: 1, n: -1,
                label: 'Interseção: Parábola ∩ Reta',
                desc: 'Interseção entre f(x) = x² − 3x + 2 e g(x) = x − 1'
            }
        ];
        activeCalcState.revAfimQuad3EmSetup = { mode: 'quad', a: '1', b: '-4', c: '3' };
        activeCalcState.revAfimQuad3EmProblem = null;
        activeCalcState.revAfimQuad3EmInputs = {
            inRoot: '', inY0: '', inF2: '', inMono: '',
            inDelta: '', inX1: '', inX2: '', inXv: '', inYv: '',
            inY1: '', inY2: ''
        };
        activeCalcState.revAfimQuad3EmStatus = {
            inRoot: null, inY0: null, inF2: null, inMono: null,
            inDelta: null, inX1: null, inX2: null, inXv: null, inYv: null,
            inY1: null, inY2: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRevAfimQuad3EmKeydown === 'function') handleRevAfimQuad3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'exponencial-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.exponencial3EmPresetIdx = 0;
        activeCalcState.exponencial3EmCustomMode = false;
        activeCalcState.exponencial3EmPresets = [
            {
                a: 1, bNum: 2, bDen: 1, k: 0, xEval: 3, xEq: 4,
                label: 'Crescimento: f(x) = 2ˣ',
                desc: 'Função Exponencial crescente f(x) = 2ˣ — Intercepto, assíntota e equação'
            },
            {
                a: 1, bNum: 1, bDen: 2, k: 0, xEval: 2, xEq: 3,
                label: 'Decaimento: f(x) = (1/2)ˣ',
                desc: 'Função Exponencial decrescente f(x) = (1/2)ˣ — Base entre 0 e 1'
            },
            {
                a: 1, bNum: 2, bDen: 1, k: -4, xEval: 3, xEq: 2,
                label: 'Deslocada: f(x) = 2ˣ − 4',
                desc: 'Exponencial deslocada f(x) = 2ˣ − 4 — Assíntota y = −4 e zero da função'
            },
            {
                a: 3, bNum: 2, bDen: 1, k: 0, xEval: 2, xEq: 3,
                label: 'Escala: f(x) = 3 · 2ˣ',
                desc: 'Crescimento exponencial f(x) = 3 · 2ˣ — Valor inicial f(0) = 3'
            },
            {
                a: 1, bNum: 3, bDen: 1, k: -9, xEval: 2, xEq: 3,
                label: 'Base 3: f(x) = 3ˣ − 9',
                desc: 'Exponencial de base 3 f(x) = 3ˣ − 9 — Assíntota y = −9 e equação'
            }
        ];
        activeCalcState.exponencial3EmSetup = { a: '1', baseId: '2', k: '-4' };
        activeCalcState.exponencial3EmProblem = null;
        activeCalcState.exponencial3EmInputs = { inY0: '', inAsymp: '', inMono: '', inFx: '', inEqX: '' };
        activeCalcState.exponencial3EmStatus = { inY0: null, inAsymp: null, inMono: null, inFx: null, inEqX: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleExponencial3EmKeydown === 'function') handleExponencial3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'logaritmica-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.logaritmica3EmPresetIdx = 0;
        activeCalcState.logaritmica3EmCustomMode = false;
        activeCalcState.logaritmica3EmPresets = [
            {
                baseId: '2', h: 0, k: 0, expEval: 3, expEq: 4,
                label: 'Crescimento: log₂(x)',
                desc: 'Função Logarítmica crescente f(x) = log₂(x) — Assíntota vertical, raiz e equação'
            },
            {
                baseId: '1/2', h: 0, k: 0, expEval: 2, expEq: 3,
                label: 'Decaimento: log₁/₂(x)',
                desc: 'Função Logarítmica decrescente f(x) = log₁/₂(x) — Base entre 0 e 1'
            },
            {
                baseId: '2', h: 1, k: -2, expEval: 3, expEq: 4,
                label: 'Deslocada: log₂(x − 1) − 2',
                desc: 'Logarítmica deslocada f(x) = log₂(x − 1) − 2 — Domínio x > 1 e zero da função'
            },
            {
                baseId: '3', h: -2, k: -1, expEval: 2, expEq: 3,
                label: 'Base 3: log₃(x + 2) − 1',
                desc: 'Logarítmica de base 3 f(x) = log₃(x + 2) − 1 — Assíntota x = −2 e equação'
            },
            {
                baseId: '2', h: -3, k: -1, expEval: 3, expEq: 4,
                label: 'Desloc. Esq.: log₂(x + 3) − 1',
                desc: 'Logarítmica f(x) = log₂(x + 3) − 1 — Condição de existência x + 3 > 0'
            }
        ];
        activeCalcState.logaritmica3EmSetup = { baseId: '2', h: '1', k: '-2' };
        activeCalcState.logaritmica3EmProblem = null;
        activeCalcState.logaritmica3EmInputs = { inAsymp: '', inRoot: '', inMono: '', inFx: '', inEqX: '' };
        activeCalcState.logaritmica3EmStatus = { inAsymp: null, inRoot: null, inMono: null, inFx: null, inEqX: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleLogaritmica3EmKeydown === 'function') handleLogaritmica3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'trigonometricas-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.trigonometricas3EmPresetIdx = 0;
        activeCalcState.trigonometricas3EmCustomMode = false;
        activeCalcState.trigonometricas3EmPresets = [
            {
                fn: 'sen', a: 0, b: 1, c: 1,
                label: 'Padrão: f(x) = sen(x)',
                desc: 'Função Seno fundamental f(x) = sen(x) — Imagem [−1, 1] e período 2π'
            },
            {
                fn: 'cos', a: 0, b: 2, c: 1,
                label: 'Amplitude: f(x) = 2·cos(x)',
                desc: 'Função Cosseno f(x) = 2·cos(x) — Amplitude 2 e período 2π'
            },
            {
                fn: 'sen', a: 1, b: 3, c: 2,
                label: 'Completa: 1 + 3·sen(2x)',
                desc: 'Senoide f(x) = 1 + 3·sen(2x) — Deslocamento vertical e frequência 2'
            },
            {
                fn: 'cos', a: -1, b: 2, c: 1,
                label: 'Deslocada: −1 + 2·cos(x)',
                desc: 'Cossenoide deslocada f(x) = −1 + 2·cos(x) — Imagem [−3, 1]'
            },
            {
                fn: 'sen', a: 2, b: -1, c: 2,
                label: 'Invertida: 2 − sen(2x)',
                desc: 'Senoide invertida f(x) = 2 − sen(2x) — Imagem [1, 3] e período π'
            }
        ];
        activeCalcState.trigonometricas3EmSetup = { fn: 'sen', a: '1', b: '3', c: 2 };
        activeCalcState.trigonometricas3EmProblem = null;
        activeCalcState.trigonometricas3EmInputs = { inYMin: '', inYMax: '', inAmp: '', inPeriodK: '', inFHalfPi: '' };
        activeCalcState.trigonometricas3EmStatus = { inYMin: null, inYMax: null, inAmp: null, inPeriodK: null, inFHalfPi: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTrigonometricas3EmKeydown === 'function') handleTrigonometricas3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'variacao-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.variacao3EmPresetIdx = 0;
        activeCalcState.variacao3EmCustomMode = false;
        activeCalcState.variacao3EmPresets = [
            {
                pts: [[-2, -3], [1, 3], [3, 1], [5, -2]],
                rateIdx: [0, 1],
                label: 'Gráfico 1: Domínio e Imagem',
                desc: 'Leitura gráfica no intervalo [−2, 5] — Domínio, Imagem, Zeros e Taxa de Variação'
            },
            {
                pts: [[0, -2], [4, 6], [6, 2], [8, -2]],
                rateIdx: [0, 1],
                label: 'Gráfico 2: Temperatura (°C)',
                desc: 'Variação da temperatura ao longo de 8 horas — Máximo térmico e taxa média'
            },
            {
                pts: [[0, 2], [2, -2], [4, 4], [6, -2]],
                rateIdx: [1, 2],
                label: 'Gráfico 3: Lucro (3 Zeros)',
                desc: 'Lucro mensal (em mil R$) — Três pontos de equilíbrio f(x) = 0 e lucro máximo'
            },
            {
                pts: [[0, 8], [2, 4], [4, 4], [6, 0]],
                rateIdx: [0, 1],
                label: 'Gráfico 4: Reservatório',
                desc: 'Nível de um reservatório — Trecho decrescente, patamar constante e esvaziamento'
            },
            {
                pts: [[-3, 2], [-1, 5], [2, 1], [4, 3]],
                rateIdx: [0, 1],
                label: 'Gráfico 5: Sem Zeros (f > 0)',
                desc: 'Função estritamente positiva f(x) > 0 em todo o domínio [−3, 4]'
            }
        ];
        activeCalcState.variacao3EmSetup = { y0: '-2', y1: '4', y2: '1', y3: '-1' };
        activeCalcState.variacao3EmProblem = null;
        activeCalcState.variacao3EmInputs = {
            inDomMin: '', inDomMax: '', inImMin: '', inImMax: '',
            inZeros: '', inXMax: '', inRate: ''
        };
        activeCalcState.variacao3EmStatus = {
            inDomMin: null, inDomMax: null, inImMin: null, inImMax: null,
            inZeros: null, inXMax: null, inRate: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleVariacao3EmKeydown === 'function') handleVariacao3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'perimetros-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.perimetros3EmPresetIdx = 0;
        activeCalcState.perimetros3EmCustomMode = false;
        activeCalcState.perimetros3EmPresets = [
            {
                W: 6, H: 5, nw: 2, nh: 2, k: 2,
                label: 'Figura em L (6×5, recorte 2×2)',
                desc: 'Polígono em L (base 6, altura 5, recorte 2×2) — Perímetro, Área e Ampliação 2×'
            },
            {
                W: 4, H: 3, nw: 0, nh: 0, k: 2,
                label: 'Retângulo 4×3 (Escala 2×)',
                desc: 'Retângulo 4 × 3 — Comparação entre crescimento linear (k) e quadrático (k²)'
            },
            {
                W: 8, H: 6, nw: 3, nh: 2, k: 2,
                label: 'Terreno em L (8×6, recorte 3×2)',
                desc: 'Terreno em L (8 m × 6 m com recorte 3 m × 2 m) — Cerca (P) e Gramado (A)'
            },
            {
                W: 5, H: 5, nw: 0, nh: 0, k: 3,
                label: 'Quadrado 5×5 (Escala 3×)',
                desc: 'Quadrado de lado 5 — Triplicando o lado (k = 3), P triplica e A multiplica por 9'
            },
            {
                W: 7, H: 4, nw: 3, nh: 1, k: 3,
                label: 'Pátio em L (7×4, recorte 3×1)',
                desc: 'Pátio composto 7 × 4 com recorte 3 × 1 — Perímetro, Área e Escala 3×'
            }
        ];
        activeCalcState.perimetros3EmSetup = { W: '6', H: '5', nw: '2', nh: '2', k: 2 };
        activeCalcState.perimetros3EmProblem = null;
        activeCalcState.perimetros3EmInputs = { inPerim: '', inArea: '', inScaledPerim: '', inScaledArea: '' };
        activeCalcState.perimetros3EmStatus = { inPerim: null, inArea: null, inScaledPerim: null, inScaledArea: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePerimetros3EmKeydown === 'function') handlePerimetros3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'quad-ret-tri-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.quadRetTri3EmPresetIdx = 0;
        activeCalcState.quadRetTri3EmCustomMode = false;
        activeCalcState.quadRetTri3EmPresets = [
            {
                shape: 'ret', b: 8, h: 6,
                label: 'Retângulo 8×6 (Pitágoras)',
                desc: 'Retângulo 8 × 6 — Área, Perímetro, Diagonal e Triângulo Metade'
            },
            {
                shape: 'tri_ret', b: 20, h: 15,
                label: 'Triâng. Retângulo (15, 20, 25)',
                desc: 'Triângulo Retângulo de catetos 15 e 20 — Hipotenusa, Área e Altura hc'
            },
            {
                shape: 'quad', l: 6,
                label: 'Quadrado (lado l = 6)',
                desc: 'Quadrado de lado 6 — Área, Perímetro, Diagonal d = l√2 e Ampliação 2×'
            },
            {
                shape: 'tri_iso', b: 6, side: 5,
                label: 'Triâng. Isósceles (5, 5, base 6)',
                desc: 'Triângulo Isósceles (lados 5, 5 e base 6) — Altura pelo Teorema de Pitágoras e Área'
            },
            {
                shape: 'tri_eq', l: 4,
                label: 'Triâng. Equilátero (lado l = 4)',
                desc: 'Triângulo Equilátero de lado 4 — Perímetro, Altura (l√3/2) e Área (l²√3/4)'
            }
        ];
        activeCalcState.quadRetTri3EmSetup = { shape: 'ret', b: '8', h: '6', l: '6' };
        activeCalcState.quadRetTri3EmProblem = null;
        activeCalcState.quadRetTri3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.quadRetTri3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleQuadRetTri3EmKeydown === 'function') handleQuadRetTri3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'trap-para-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.trapPara3EmPresetIdx = 0;
        activeCalcState.trapPara3EmCustomMode = false;
        activeCalcState.trapPara3EmPresets = [
            {
                shape: 'trap_iso', B: 14, b: 8, h: 4,
                label: 'Trapézio Isósceles (B=14, b=8, h=4)',
                desc: 'Trapézio Isósceles (B = 14, b = 8, h = 4) — Base média, Área, Perímetro e Mediana de Euler'
            },
            {
                shape: 'trap_ret', B: 10, b: 6, h: 3,
                label: 'Trapézio Retângulo (B=10, b=6, h=3)',
                desc: 'Trapézio Retângulo (B = 10, b = 6, h = 3) — Base média, Área e lado oblíquo'
            },
            {
                shape: 'para', b: 6, l: 5, h: 4,
                label: 'Paralelogramo (b=6, l=5, h=4)',
                desc: 'Paralelogramo (base 6, lado 5, altura 4) — Área, Perímetro e Diagonal menor'
            },
            {
                shape: 'losango', D: 8, d: 6,
                label: 'Losango (D=8, d=6)',
                desc: 'Losango de diagonais D = 8 e d = 6 — Área, Lado por Pitágoras e Perímetro'
            },
            {
                shape: 'trap_iso', B: 18, b: 6, h: 8,
                label: 'Trapézio Isósceles (B=18, b=6, h=8)',
                desc: 'Trapézio Isósceles (B = 18, b = 6, h = 8) — Base média, Área e Perímetro'
            }
        ];
        activeCalcState.trapPara3EmSetup = { shape: 'trap_iso', B: '14', b: '8', h: '4', l: '5', D: '8', d: '6' };
        activeCalcState.trapPara3EmProblem = null;
        activeCalcState.trapPara3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.trapPara3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTrapPara3EmKeydown === 'function') handleTrapPara3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'circulo-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.circulo3EmPresetIdx = 0;
        activeCalcState.circulo3EmCustomMode = false;
        activeCalcState.circulo3EmPresets = [
            {
                mode: 'circulo', r: 5,
                label: 'Círculo (raio r = 5)',
                desc: 'Círculo de raio r = 5 — Comprimento C = 2πr, Área A = πr² e Diâmetro'
            },
            {
                mode: 'setor', r: 6, angle: 60,
                label: 'Setor 60° (r = 6)',
                desc: 'Setor circular de raio r = 6 e ângulo central 60° — Arco L e Área do setor'
            },
            {
                mode: 'coroa', R: 5, r: 3,
                label: 'Coroa Circular (R = 5, r = 3)',
                desc: 'Coroa circular entre raios R = 5 e r = 3 — Área A = π(R² − r²)'
            },
            {
                mode: 'setor', r: 4, angle: 90,
                label: 'Quadrante 90° (r = 4)',
                desc: 'Setor de 90° (um quarto de círculo) de raio r = 4 — Arco e Área'
            },
            {
                mode: 'circulo', r: 8,
                label: 'Círculo (raio r = 8)',
                desc: 'Círculo de raio r = 8 — Comprimento, Área e ampliação 2× no raio'
            }
        ];
        activeCalcState.circulo3EmSetup = { mode: 'circulo', r: '5', R: '5', angle: 60 };
        activeCalcState.circulo3EmProblem = null;
        activeCalcState.circulo3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.circulo3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCirculo3EmKeydown === 'function') handleCirculo3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'ponto-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.ponto3EmPresetIdx = 0;
        activeCalcState.ponto3EmCustomMode = false;
        activeCalcState.ponto3EmPresets = [
            {
                xA: 1, yA: 2, xB: 3, yB: 4, xC: 5, yC: 6,
                label: 'Alinhados: A(1,2), B(3,4), C(5,6)',
                desc: 'Pontos A(1, 2), B(3, 4) e C(5, 6) — Ponto médio M_AB e condição D = 0'
            },
            {
                xA: 0, yA: 0, xB: 6, yB: 0, xC: 3, yC: 6,
                label: 'Triângulo: A(0,0), B(6,0), C(3,6)',
                desc: 'Vértices A(0, 0), B(6, 0) e C(3, 6) — Ponto médio, determinante D ≠ 0 e área'
            },
            {
                xA: 1, yA: 5, xB: 5, yB: 1, xC: 0, yC: 0,
                label: 'Det. Negativo: A(1,5), B(5,1), C(0,0)',
                desc: 'Pontos A(1, 5), B(5, 1) e C(0, 0) — Determinante negativo e área |D|/2'
            },
            {
                xA: -2, yA: 4, xB: 2, yB: 0, xC: 4, yC: -2,
                label: 'Colineares: A(−2,4), B(2,0), C(4,−2)',
                desc: 'Pontos A(−2, 4), B(2, 0) e C(4, −2) — Verificação de alinhamento no plano'
            },
            {
                xA: -1, yA: -1, xB: 3, yB: -1, xC: -1, yC: 5,
                label: 'Triâng. Ret.: A(−1,−1), B(3,−1), C(−1,5)',
                desc: 'Triângulo retângulo de vértices A(−1, −1), B(3, −1) e C(−1, 5)'
            }
        ];
        activeCalcState.ponto3EmSetup = { xA: '1', yA: '2', xB: '3', yB: '4', xC: '5', yC: '6' };
        activeCalcState.ponto3EmProblem = null;
        activeCalcState.ponto3EmInputs = { inMx: '', inMy: '', inDet: '', inAligned: '', inArea: '' };
        activeCalcState.ponto3EmStatus = { inMx: null, inMy: null, inDet: null, inAligned: null, inArea: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePonto3EmKeydown === 'function') handlePonto3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'reta-2pontos-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.reta2Pontos3EmPresetIdx = 0;
        activeCalcState.reta2Pontos3EmCustomMode = false;
        activeCalcState.reta2Pontos3EmPresets = [
            {
                xA: 1, yA: 3, xB: 4, yB: 9,
                label: 'Crescente: A(1, 3) e B(4, 9)',
                desc: 'Reta pelos pontos A(1, 3) e B(4, 9) — Coeficientes m, n e equação geral'
            },
            {
                xA: 0, yA: 4, xB: 2, yB: 0,
                label: 'Decrescente: A(0, 4) e B(2, 0)',
                desc: 'Reta pelos pontos A(0, 4) e B(2, 0) — Interceptos nos eixos e declividade negativa'
            },
            {
                xA: 2, yA: 1, xB: 6, yB: 3,
                label: 'Fracionário: A(2, 1) e B(6, 3)',
                desc: 'Reta pelos pontos A(2, 1) e B(6, 3) — Inclinação fracionária m = 1/2'
            },
            {
                xA: -2, yA: -1, xB: 2, yB: 7,
                label: 'Negativos: A(−2, −1) e B(2, 7)',
                desc: 'Reta pelos pontos A(−2, −1) e B(2, 7) — Equação reduzida y = mx + n e geral'
            },
            {
                xA: -3, yA: 4, xB: 5, yB: 4,
                label: 'Horizontal: A(−3, 4) e B(5, 4)',
                desc: 'Reta horizontal por A(−3, 4) e B(5, 4) — Declividade nula (m = 0)'
            }
        ];
        activeCalcState.reta2Pontos3EmSetup = { xA: '1', yA: '3', xB: '4', yB: '9' };
        activeCalcState.reta2Pontos3EmProblem = null;
        activeCalcState.reta2Pontos3EmInputs = { inM: '', inN: '', inGenB: '', inGenC: '' };
        activeCalcState.reta2Pontos3EmStatus = { inM: null, inN: null, inGenB: null, inGenC: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleReta2Pontos3EmKeydown === 'function') handleReta2Pontos3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'reta-inclinacao-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.retaInclinacao3EmPresetIdx = 0;
        activeCalcState.retaInclinacao3EmCustomMode = false;
        activeCalcState.retaInclinacao3EmPresets = [
            {
                givenType: 'ang', angle: 45, x0: 2, y0: 5,
                label: 'Ângulo 45° e P(2, 5)',
                desc: 'Reta com inclinação α = 45° passando por P(2, 5) — m = tg(45°) e y − y₀ = m(x − x₀)'
            },
            {
                givenType: 'ang', angle: 135, x0: 3, y0: 1,
                label: 'Ângulo 135° e P(3, 1)',
                desc: 'Reta obtusa com inclinação α = 135° passando por P(3, 1) — Declividade negativa'
            },
            {
                givenType: 'coef', mNum: 2, mDen: 1, x0: 1, y0: 4,
                label: 'P(1, 4) e coef. m = 2',
                desc: 'Equação fundamental da reta por P(1, 4) com coeficiente angular m = 2'
            },
            {
                givenType: 'coef', mNum: -1, mDen: 2, x0: 4, y0: 1,
                label: 'P(4, 1) e coef. m = −1/2',
                desc: 'Equação fundamental da reta por P(4, 1) com inclinação m = −1/2'
            },
            {
                givenType: 'ang', angle: 0, x0: -2, y0: 3,
                label: 'Ângulo 0° e P(−2, 3)',
                desc: 'Reta paralela ao eixo x (α = 0°) passando por P(−2, 3)'
            }
        ];
        activeCalcState.retaInclinacao3EmSetup = { givenType: 'ang', angle: 45, mStr: '2', x0: '2', y0: '5' };
        activeCalcState.retaInclinacao3EmProblem = null;
        activeCalcState.retaInclinacao3EmInputs = { inM: '', inN: '', inGenB: '', inGenC: '' };
        activeCalcState.retaInclinacao3EmStatus = { inM: null, inN: null, inGenB: null, inGenC: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRetaInclinacao3EmKeydown === 'function') handleRetaInclinacao3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'dist-pontos-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.distPontos3EmPresetIdx = 0;
        activeCalcState.distPontos3EmCustomMode = false;
        activeCalcState.distPontos3EmPresets = [
            {
                xA: 1, yA: 2, xB: 4, yB: 6,
                label: 'Terno (3, 4, 5): A(1,2) e B(4,6)',
                desc: 'Distância entre A(1, 2) e B(4, 6) — Triângulo pitagórico clássico (3, 4, 5)'
            },
            {
                xA: -2, yA: -3, xB: 3, yB: 9,
                label: 'Terno (5, 12, 13): A(−2,−3) e B(3,9)',
                desc: 'Distância entre A(−2, −3) e B(3, 9) — Terno pitagórico (5, 12, 13)'
            },
            {
                xA: -1, yA: 5, xB: 5, yB: -3,
                label: 'Terno (6, 8, 10): A(−1,5) e B(5,−3)',
                desc: 'Distância entre A(−1, 5) e B(5, −3) — Catetos 6 e 8 com coordenadas negativas'
            },
            {
                xA: 1, yA: 1, xB: 5, yB: 5,
                label: 'Radical: A(1,1) e B(5,5) → 4√2',
                desc: 'Distância entre A(1, 1) e B(5, 5) — Simplificação de radical d = √32 = 4√2'
            },
            {
                xA: -4, yA: 3, xB: 5, yB: 3,
                label: 'Horizontal: A(−4,3) e B(5,3)',
                desc: 'Segmento paralelo ao eixo x entre A(−4, 3) e B(5, 3) — Δy = 0'
            }
        ];
        activeCalcState.distPontos3EmSetup = { xA: '1', yA: '2', xB: '4', yB: '6' };
        activeCalcState.distPontos3EmProblem = null;
        activeCalcState.distPontos3EmInputs = { inDx: '', inDy: '', inDistSq: '', inDistVal: '' };
        activeCalcState.distPontos3EmStatus = { inDx: null, inDy: null, inDistSq: null, inDistVal: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleDistPontos3EmKeydown === 'function') handleDistPontos3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'pos-retas-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.posRetas3EmPresetIdx = 0;
        activeCalcState.posRetas3EmCustomMode = false;
        activeCalcState.posRetas3EmPresets = [
            {
                mrNum: 2, mrDen: 1, nrNum: 1, nrDen: 1,
                msNum: -1, msDen: 2, nsNum: 6, nsDen: 1,
                sEqHtml: 's: x + 2y &minus; 12 = 0',
                label: 'Perpendiculares: m = 2 e −1/2',
                desc: 'Retas r: y = 2x + 1 e s: x + 2y − 12 = 0 — Condição mr · ms = −1 e interseção'
            },
            {
                mrNum: 3, mrDen: 1, nrNum: -2, nrDen: 1,
                msNum: 3, msDen: 1, nsNum: 4, nsDen: 1,
                sEqHtml: 's: 3x &minus; y + 4 = 0',
                label: 'Paralelas: m = 3 e n ≠',
                desc: 'Retas r: y = 3x − 2 e s: 3x − y + 4 = 0 — Mesmo coeficiente angular e n distintos'
            },
            {
                mrNum: 2, mrDen: 1, nrNum: -1, nrDen: 1,
                msNum: -1, msDen: 1, nsNum: 5, nsDen: 1,
                sEqHtml: 's: x + y &minus; 5 = 0',
                label: 'Concorrentes: r ∩ s em (2, 3)',
                desc: 'Retas concorrentes oblíquas r: y = 2x − 1 e s: x + y − 5 = 0'
            },
            {
                mrNum: -2, mrDen: 1, nrNum: 4, nrDen: 1,
                msNum: -2, msDen: 1, nsNum: 4, nsDen: 1,
                sEqHtml: 's: 2x + y &minus; 4 = 0',
                label: 'Coincidentes: r ≡ s',
                desc: 'Retas coincidentes r: y = −2x + 4 e s: 2x + y − 4 = 0 — Infinitos pontos em comum'
            },
            {
                mrNum: 2, mrDen: 3, nrNum: 1, nrDen: 1,
                msNum: -3, msDen: 2, nsNum: 14, nsDen: 1,
                sEqHtml: 's: 3x + 2y &minus; 28 = 0',
                label: 'Perpend. Fração: 2/3 e −3/2',
                desc: 'Retas perpendiculares r: y = (2/3)x + 1 e s: 3x + 2y − 28 = 0'
            }
        ];
        activeCalcState.posRetas3EmSetup = { mr: '2', nr: '1', ms: '-1/2', ns: '6' };
        activeCalcState.posRetas3EmProblem = null;
        activeCalcState.posRetas3EmInputs = { inMr: '', inMs: '', inPos: '', inP3A: '', inP3B: '' };
        activeCalcState.posRetas3EmStatus = { inMr: null, inMs: null, inPos: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePosRetas3EmKeydown === 'function') handlePosRetas3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'dist-ponto-reta-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.distPontoReta3EmPresetIdx = 0;
        activeCalcState.distPontoReta3EmCustomMode = false;
        activeCalcState.distPontoReta3EmPresets = [
            {
                a: 3, b: 4, c: -10, x0: 6, y0: 3,
                label: 'Exata (3, 4, 5): P(6, 3) à reta r',
                desc: 'Distância de P(6, 3) à reta r: 3x + 4y − 10 = 0 — Denominador √(3² + 4²) = 5'
            },
            {
                a: 5, b: -12, c: 26, x0: -2, y0: 3,
                label: 'Fração (5, 12, 13): P(−2, 3)',
                desc: 'Distância de P(−2, 3) à reta r: 5x − 12y + 26 = 0 — Terno pitagórico (5, 12, 13)'
            },
            {
                a: 1, b: -1, c: 4, x0: 2, y0: 0,
                label: 'Racionalizar: P(2, 0) e x − y + 4 = 0',
                desc: 'Distância de P(2, 0) à reta r: x − y + 4 = 0 — Racionalização 6 / √2 = 3√2'
            },
            {
                a: 2, b: 1, c: -8, x0: 3, y0: 2,
                label: 'Ponto na Reta (d = 0): P(3, 2)',
                desc: 'Verificar se P(3, 2) pertence à reta r: 2x + y − 8 = 0 (distância nula)'
            },
            {
                a: 3, b: 4, c: 10, x0: 3, y0: -1,
                label: 'Retas Paralelas: r e s (3x + 4y)',
                desc: 'Distância entre r: 3x + 4y − 5 = 0 e s: 3x + 4y + 10 = 0 usando P(3, −1) ∈ r'
            }
        ];
        activeCalcState.distPontoReta3EmSetup = { a: '3', b: '4', c: '-10', x0: '6', y0: '3' };
        activeCalcState.distPontoReta3EmProblem = null;
        activeCalcState.distPontoReta3EmInputs = { inNum: '', inDenSq: '', inDist: '', inOnLine: '' };
        activeCalcState.distPontoReta3EmStatus = { inNum: null, inDenSq: null, inDist: null, inOnLine: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleDistPontoReta3EmKeydown === 'function') handleDistPontoReta3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'circunf-eq-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.circunfEq3EmPresetIdx = 0;
        activeCalcState.circunfEq3EmCustomMode = false;
        activeCalcState.circunfEq3EmPresets = [
            {
                mode: 'from_center', xc: 2, yc: 3, r: 4,
                label: 'Centro C(2, 3) e Raio R = 4',
                desc: 'Circunferência de centro C(2, 3) e raio R = 4 — Equação reduzida e geral'
            },
            {
                mode: 'from_center', xc: -1, yc: 4, r: 5,
                label: 'Centro C(−1, 4) e Raio R = 5',
                desc: 'Circunferência de centro C(−1, 4) e raio R = 5 — Expansão para forma geral'
            },
            {
                mode: 'from_general', D: -6, E: 8, F: 9,
                label: 'Geral: x² + y² − 6x + 8y + 9 = 0',
                desc: 'Equação geral x² + y² − 6x + 8y + 9 = 0 — Determinar centro C e raio R'
            },
            {
                mode: 'from_general', D: 4, E: -2, F: -4,
                label: 'Geral: x² + y² + 4x − 2y − 4 = 0',
                desc: 'Equação geral x² + y² + 4x − 2y − 4 = 0 — Completamento de quadrados'
            },
            {
                mode: 'from_center', xc: 0, yc: 0, r: 3,
                label: 'Origem C(0, 0) e Raio R = 3',
                desc: 'Circunferência centrada na origem C(0, 0) com raio R = 3 — x² + y² = R²'
            }
        ];
        activeCalcState.circunfEq3EmSetup = { mode: 'from_center', xc: '2', yc: '3', r: '4', D: '-6', E: '8', F: '9' };
        activeCalcState.circunfEq3EmProblem = null;
        activeCalcState.circunfEq3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.circunfEq3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCircunfEq3EmKeydown === 'function') handleCircunfEq3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'circunf-pos-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.circunfPos3EmPresetIdx = 0;
        activeCalcState.circunfPos3EmCustomMode = false;
        activeCalcState.circunfPos3EmPresets = [
            {
                mode: 'ponto', xc: 1, yc: 2, r: 5, x0: 7, y0: 10,
                label: 'Ponto Exterior: P(7, 10)',
                desc: 'Posição de P(7, 10) em relação à circunferência de centro C(1, 2) e raio R = 5'
            },
            {
                mode: 'ponto', xc: 2, yc: -1, r: 5, x0: 5, y0: 3,
                label: 'Ponto Pertencente: P(5, 3)',
                desc: 'Posição de P(5, 3) em relação à circunferência de centro C(2, −1) e raio R = 5'
            },
            {
                mode: 'ponto', xc: -1, yc: 2, r: 5, x0: 2, y0: 2,
                label: 'Ponto Interior: P(2, 2)',
                desc: 'Posição de P(2, 2) em relação à circunferência de centro C(−1, 2) e raio R = 5'
            },
            {
                mode: 'reta', xc: 1, yc: 2, r: 5, a: 3, b: 4, c: -26,
                label: 'Reta Secante: 3x + 4y − 26 = 0',
                desc: 'Posição da reta r: 3x + 4y − 26 = 0 à circunferência C(1, 2), R = 5 — Corda interceptada'
            },
            {
                mode: 'reta', xc: 0, yc: 0, r: 5, a: 3, b: 4, c: -25,
                label: 'Reta Tangente: 3x + 4y − 25 = 0',
                desc: 'Posição da reta r: 3x + 4y − 25 = 0 à circunferência C(0, 0), R = 5 — d(C, r) = R'
            }
        ];
        activeCalcState.circunfPos3EmSetup = {
            mode: 'ponto', xc: '1', yc: '2', r: '5',
            x0: '7', y0: '10', a: '3', b: '4', c: '-26'
        };
        activeCalcState.circunfPos3EmProblem = null;
        activeCalcState.circunfPos3EmInputs = { inP2A: '', inP2B: '', inPos: '', inP3A: '', inP3B: '' };
        activeCalcState.circunfPos3EmStatus = { inP2A: null, inP2B: null, inPos: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCircunfPos3EmKeydown === 'function') handleCircunfPos3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'conicas-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.conicas3EmPresetIdx = 0;
        activeCalcState.conicas3EmCustomMode = false;
        activeCalcState.conicas3EmPresets = [
            {
                type: 'elipse', orient: 'horiz', a: 5, b: 3,
                label: 'Elipse Horiz.: x²/25 + y²/9 = 1',
                desc: 'Elipse de eixo maior horizontal: x²/25 + y²/9 = 1 — Semieixos (5, 3, 4) e excentricidade'
            },
            {
                type: 'elipse', orient: 'vert', a: 5, b: 4,
                label: 'Elipse Vert.: x²/16 + y²/25 = 1',
                desc: 'Elipse de eixo maior vertical: x²/16 + y²/25 = 1 — Focos no eixo y e excentricidade'
            },
            {
                type: 'hiperbole', orient: 'horiz', a: 3, b: 4,
                label: 'Hipérbole Horiz.: x²/9 − y²/16 = 1',
                desc: 'Hipérbole de eixo real horizontal: x²/9 − y²/16 = 1 — Relação c² = a² + b² e e > 1'
            },
            {
                type: 'parabola', orient: 'horiz', p: 4,
                label: 'Parábola (Eixo x): y² = 8x',
                desc: 'Parábola y² = 8x com vértice na origem — Parâmetro p, foco F(2, 0) e diretriz x = −2'
            },
            {
                type: 'parabola', orient: 'vert', p: -6,
                label: 'Parábola (Eixo y): x² = −12y',
                desc: 'Parábola x² = −12y voltada para baixo — Parâmetro p, foco F(0, −3) e diretriz y = 3'
            }
        ];
        activeCalcState.conicas3EmSetup = { type: 'elipse', orient: 'horiz', a: '5', b: '3', p: '4' };
        activeCalcState.conicas3EmProblem = null;
        activeCalcState.conicas3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.conicas3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleConicas3EmKeydown === 'function') handleConicas3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'pos-retas-espaco-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.posRetasEspaco3EmPresetIdx = 0;
        activeCalcState.posRetasEspaco3EmCustomMode = false;
        activeCalcState.posRetasEspaco3EmPresets = [
            {
                rKey: 'AB', sKey: 'CG',
                label: 'Reversas Ortogonais: AB e CG',
                desc: 'Arestas AB e CG do cubo ABCDEFGH — Retas reversas que formam ângulo de 90°'
            },
            {
                rKey: 'AB', sKey: 'HG',
                label: 'Paralelas Distintas: AB e HG',
                desc: 'Arestas opostas AB e HG — Coplanares no plano diagonal ABGH sem pontos em comum'
            },
            {
                rKey: 'AB', sKey: 'BC',
                label: 'Concorrentes Perpend.: AB e BC',
                desc: 'Arestas AB e BC da base ABCD — Concorrentes no vértice B a 90°'
            },
            {
                rKey: 'AB', sKey: 'AC',
                label: 'Concorrentes (45°): AB e AC',
                desc: 'Lado AB e diagonal AC da base ABCD — Coplanares concorrentes em A a 45°'
            },
            {
                rKey: 'AB', sKey: 'FH',
                label: 'Reversas (45°): AB e FH',
                desc: 'Aresta AB da base e diagonal FH do topo — Retas reversas com ângulo de 45°'
            }
        ];
        activeCalcState.posRetasEspaco3EmSetup = { rKey: 'AB', sKey: 'CG' };
        activeCalcState.posRetasEspaco3EmProblem = null;
        activeCalcState.posRetasEspaco3EmInputs = { inCoplanar: '', inInter: '', inPos: '', inAngle: '' };
        activeCalcState.posRetasEspaco3EmStatus = { inCoplanar: null, inInter: null, inPos: null, inAngle: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePosRetasEspaco3EmKeydown === 'function') handlePosRetasEspaco3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'pos-reta-plano-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.posRetaPlano3EmPresetIdx = 0;
        activeCalcState.posRetaPlano3EmCustomMode = false;
        activeCalcState.posRetaPlano3EmPresets = [
            {
                rKey: 'AE', planeKey: 'ABCD',
                label: 'Perpendicular: Reta AE e Plano ABCD',
                desc: 'Aresta vertical AE e plano da base ABCD — Reta perpendicular ao plano em A (90°)'
            },
            {
                rKey: 'EF', planeKey: 'ABCD',
                label: 'Paralela: Reta EF e Plano ABCD',
                desc: 'Aresta superior EF e plano da base ABCD — Reta paralela ao plano sem pontos em comum'
            },
            {
                rKey: 'AC', planeKey: 'ABCD',
                label: 'Contida: Reta AC e Plano ABCD',
                desc: 'Diagonal AC da base e plano ABCD — Reta totalmente contida no plano (infinitos pontos)'
            },
            {
                rKey: 'EB', planeKey: 'ABCD',
                label: 'Secante (45°): Reta EB e Plano ABCD',
                desc: 'Diagonal frontal EB e plano da base ABCD — Secante oblíqua em B formando 45°'
            },
            {
                rKey: 'FH', planeKey: 'ACGE',
                label: 'Perpend. Diagonal: Reta FH e Plano ACGE',
                desc: 'Diagonal superior FH e plano diagonal ACGE — Reta perpendicular ao plano (90°)'
            }
        ];
        activeCalcState.posRetaPlano3EmSetup = { rKey: 'AE', planeKey: 'ABCD' };
        activeCalcState.posRetaPlano3EmProblem = null;
        activeCalcState.posRetaPlano3EmInputs = { inInter: '', inPos: '', inPerp: '', inAngle: '' };
        activeCalcState.posRetaPlano3EmStatus = { inInter: null, inPos: null, inPerp: null, inAngle: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePosRetaPlano3EmKeydown === 'function') handlePosRetaPlano3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'pos-planos-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.posPlanos3EmPresetIdx = 0;
        activeCalcState.posPlanos3EmCustomMode = false;
        activeCalcState.posPlanos3EmPresets = [
            {
                alphaKey: 'ABCD', betaKey: 'EFGH',
                label: 'Paralelos: Base ABCD e Topo EFGH',
                desc: 'Faces opostas ABCD e EFGH — Planos paralelos distintos sem pontos em comum'
            },
            {
                alphaKey: 'ABCD', betaKey: 'ABFE',
                label: 'Secantes Perpend.: ABCD e ABFE',
                desc: 'Faces adjacentes ABCD e ABFE — Planos secantes perpendiculares na aresta AB (90°)'
            },
            {
                alphaKey: 'ABCD', betaKey: 'ABGH',
                label: 'Secantes Oblíquos (45°): ABCD e ABGH',
                desc: 'Base ABCD e plano diagonal ABGH — Diedro agudo de 45° ao longo da reta AB'
            },
            {
                alphaKey: 'ACGE', betaKey: 'BDHF',
                label: 'Diagonais Perpend.: ACGE e BDHF',
                desc: 'Planos diagonais ACGE e BDHF — Secantes ortogonais (90°) no eixo central do cubo'
            },
            {
                alphaKey: 'ABCD', betaKey: 'ACBD',
                label: 'Coincidentes: Plano ABCD ≡ ACBD',
                desc: 'Três pontos não colineares determinam um único plano — Planos coincidentes (α ≡ β)'
            }
        ];
        activeCalcState.posPlanos3EmSetup = { alphaKey: 'ABCD', betaKey: 'EFGH' };
        activeCalcState.posPlanos3EmProblem = null;
        activeCalcState.posPlanos3EmInputs = { inInter: '', inPos: '', inPerp: '', inAngle: '' };
        activeCalcState.posPlanos3EmStatus = { inInter: null, inPos: null, inPerp: null, inAngle: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePosPlanos3EmKeydown === 'function') handlePosPlanos3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'projecoes-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.projecoes3EmPresetIdx = 0;
        activeCalcState.projecoes3EmCustomMode = false;
        activeCalcState.projecoes3EmPresets = [
            {
                mode: 'prism', a: 3, b: 4, c: 12,
                label: 'Paralelepípedo 3×4×12',
                desc: 'Paralelepípedo 3 × 4 × 12 — Projeção AC na base e diagonal espacial AG'
            },
            {
                mode: 'incline', L: 10, angle: 60,
                label: 'Segmento L = 10 a 60°',
                desc: 'Segmento oblíquo L = 10 inclinado a 60° — Projeção ortogonal L′ e altura h'
            },
            {
                mode: 'prism', a: 6, b: 8, c: 24,
                label: 'Paralelepípedo 6×8×24',
                desc: 'Paralelepípedo 6 × 8 × 24 — Projeção na base (10) e diagonal espacial (26)'
            },
            {
                mode: 'prism', a: 6, b: 6, c: 6,
                label: 'Cubo (aresta l = 6)',
                desc: 'Cubo de aresta 6 — Projeção AC = 6√2 e diagonal do cubo AG = 6√3'
            },
            {
                mode: 'incline', L: 8, angle: 45,
                label: 'Segmento L = 8 a 45°',
                desc: 'Segmento oblíquo L = 8 inclinado a 45° — Projeção L′ = 4√2 e altura h = 4√2'
            }
        ];
        activeCalcState.projecoes3EmSetup = { mode: 'prism', a: '3', b: '4', c: '12', L: '10', angle: 60 };
        activeCalcState.projecoes3EmProblem = null;
        activeCalcState.projecoes3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.projecoes3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleProjecoes3EmKeydown === 'function') handleProjecoes3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'areas-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.areas3EmPresetIdx = 0;
        activeCalcState.areas3EmCustomMode = false;
        activeCalcState.areas3EmPresets = [
            {
                solid: 'cubo', a: 4,
                label: 'Cubo (aresta a = 4)',
                desc: 'Cubo de aresta a = 4 — Área da base (a²), área lateral (4a²) e área total (6a²)'
            },
            {
                solid: 'paralelepipedo', a: 5, b: 3, h: 4,
                label: 'Paralelepípedo (5×3×4)',
                desc: 'Paralelepípedo reto 5 × 3 × 4 — Área da base, área lateral e área total 2Ab + Al'
            },
            {
                solid: 'pir_quad', l: 6, g: 5,
                label: 'Pirâmide Quad. (l = 6, g = 5)',
                desc: 'Pirâmide quadrangular regular (base l = 6, apótema g = 5) — Área total Ab + Al'
            },
            {
                solid: 'prisma_tri', l: 4, h: 5,
                label: 'Prisma Triang. Reg. (l = 4, h = 5)',
                desc: 'Prisma triangular regular (aresta da base l = 4, altura h = 5) — Áreas e faces'
            },
            {
                solid: 'pir_quad', l: 8, g: 5,
                label: 'Pirâmide Quad. (l = 8, g = 5)',
                desc: 'Pirâmide quadrangular regular (base l = 8, apótema g = 5) — Ab = 64 e Al = 80'
            }
        ];
        activeCalcState.areas3EmSetup = { solid: 'cubo', a: '4', b: '3', h: '4', l: '6', g: '5' };
        activeCalcState.areas3EmProblem = null;
        activeCalcState.areas3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.areas3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAreas3EmKeydown === 'function') handleAreas3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'vol-prismas-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.volPrismas3EmPresetIdx = 0;
        activeCalcState.volPrismas3EmCustomMode = false;
        activeCalcState.volPrismas3EmPresets = [
            {
                solid: 'paralelepipedo', a: 5, b: 3, h: 4,
                label: 'Paralelepípedo (5×3×4)',
                desc: 'Paralelepípedo reto 5 × 3 × 4 — Área da base Ab, volume V = Ab · h e capacidade'
            },
            {
                solid: 'cubo', a: 5,
                label: 'Cubo (aresta a = 5)',
                desc: 'Cubo de aresta a = 5 — Volume V = a³ e efeito de dobrar a aresta (8V)'
            },
            {
                solid: 'prisma_tri', l: 4, h: 6,
                label: 'Prisma Triang. Reg. (l = 4, h = 6)',
                desc: 'Prisma triangular regular (base l = 4, altura h = 6) — Volume V = (l²√3/4) · h'
            },
            {
                solid: 'prisma_hex', l: 2, h: 5,
                label: 'Prisma Hexag. Reg. (l = 2, h = 5)',
                desc: 'Prisma hexagonal regular (base l = 2, altura h = 5) — Base hexagonal e volume'
            },
            {
                solid: 'prisma_tri_ret', a: 3, b: 4, h: 10,
                label: 'Prisma Triang. Ret. (3, 4, h = 10)',
                desc: 'Prisma reto de base triangular retângulo (catetos 3 e 4, altura 10)'
            }
        ];
        activeCalcState.volPrismas3EmSetup = { solid: 'paralelepipedo', a: '5', b: '3', h: '4', l: '4' };
        activeCalcState.volPrismas3EmProblem = null;
        activeCalcState.volPrismas3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.volPrismas3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleVolPrismas3EmKeydown === 'function') handleVolPrismas3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'vol-piramides-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.volPiramides3EmPresetIdx = 0;
        activeCalcState.volPiramides3EmCustomMode = false;
        activeCalcState.volPiramides3EmPresets = [
            {
                solid: 'pir_quad_h', l: 6, h: 4,
                label: 'Pirâmide Quad. (l = 6, h = 4)',
                desc: 'Pirâmide quadrangular regular (base l = 6, altura h = 4) — Apótema g e volume V = (Ab · h)/3'
            },
            {
                solid: 'pir_quad_g', l: 10, g: 13,
                label: 'Pirâmide Quad. (l = 10, g = 13)',
                desc: 'Pirâmide quadrangular regular (base l = 10, apótema g = 13) — Altura h pelo triângulo (5, 12, 13)'
            },
            {
                solid: 'pir_quad_h', l: 12, h: 8,
                label: 'Pirâmide Quad. (l = 12, h = 8)',
                desc: 'Pirâmide quadrangular regular (base l = 12, altura h = 8) — Terno pitagórico (6, 8, 10) e volume'
            },
            {
                solid: 'pir_tri', l: 6, h: 5,
                label: 'Pirâmide Triang. Reg. (l = 6, h = 5)',
                desc: 'Pirâmide triangular regular (base l = 6, altura h = 5) — Base equilátera e volume (Ab · h)/3'
            },
            {
                solid: 'pir_hex', l: 2, h: 6,
                label: 'Pirâmide Hexag. Reg. (l = 2, h = 6)',
                desc: 'Pirâmide hexagonal regular (base l = 2, altura h = 6) — Base hexagonal e volume V = 12√3'
            }
        ];
        activeCalcState.volPiramides3EmSetup = { solid: 'pir_quad_h', l: '6', h: '4', g: '13' };
        activeCalcState.volPiramides3EmProblem = null;
        activeCalcState.volPiramides3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.volPiramides3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleVolPiramides3EmKeydown === 'function') handleVolPiramides3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'tronco-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.tronco3EmPresetIdx = 0;
        activeCalcState.tronco3EmCustomMode = false;
        activeCalcState.tronco3EmPresets = [
            {
                mode: 'quad', L: 8, l: 2, h: 4,
                label: 'Tronco Quad. (L=8, l=2, h=4)',
                desc: 'Tronco de pirâmide quadrangular regular (L = 8, l = 2, h = 4) — Volume e apótema gt = 5'
            },
            {
                mode: 'quad', L: 10, l: 4, h: 4,
                label: 'Tronco Quad. (L=10, l=4, h=4)',
                desc: 'Tronco de pirâmide quadrangular regular (L = 10, l = 4, h = 4) — Bases e volume V = 208'
            },
            {
                mode: 'quad', L: 6, l: 3, h: 4,
                label: 'Tronco Quad. (L=6, l=3, h=4)',
                desc: 'Tronco de pirâmide quadrangular regular (L = 6, l = 3, h = 4) — Média geométrica √(AB·Ab)'
            },
            {
                mode: 'secao', ab: 36, H: 6, hSup: 3,
                label: 'Secção à Metade (AB=36, H=6)',
                desc: 'Pirâmide de base AB = 36 e altura H = 6 seccionada em h_sup = 3 — Razão k² e k³'
            },
            {
                mode: 'secao', ab: 81, H: 9, hSup: 6,
                label: 'Secção k = 2/3 (AB=81, H=9)',
                desc: 'Pirâmide de base AB = 81 e altura H = 9 seccionada em h_sup = 6 — Tronco de altura h = 3'
            }
        ];
        activeCalcState.tronco3EmSetup = { mode: 'quad', L: '8', l: '2', h: '4', ab: '36', H: '6', hSup: '3' };
        activeCalcState.tronco3EmProblem = null;
        activeCalcState.tronco3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.tronco3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTronco3EmKeydown === 'function') handleTronco3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'cilindros-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.cilindros3EmPresetIdx = 0;
        activeCalcState.cilindros3EmCustomMode = false;
        activeCalcState.cilindros3EmPresets = [
            {
                mode: 'reto_areas', r: 3, h: 5,
                label: 'Cilindro Reto: Áreas (r=3, h=5)',
                desc: 'Cilindro circular reto (r = 3, h = 5) — Área da base, lateral, total e volume'
            },
            {
                mode: 'reto_vol', r: 4, h: 6,
                label: 'Cilindro Reto: Volume (r=4, h=6)',
                desc: 'Cilindro circular reto (r = 4, h = 6) — Volume V = πr²h e secção meridiana'
            },
            {
                mode: 'equilatero', r: 3,
                label: 'Cilindro Equilátero (r=3, h=2r)',
                desc: 'Cilindro equilátero de raio r = 3 (h = 2r = 6) — Áreas e volume em função de r'
            },
            {
                mode: 'secao_meridiana', r: 5, aSec: 40,
                label: 'Secção Merid. (r=5, A_sec=40)',
                desc: 'Cilindro reto com raio r = 5 e secção meridiana retangular A_sec = 40'
            },
            {
                mode: 'obliquo', r: 3, g: 10, angle: 30,
                label: 'Cilindro Oblíquo (r=3, g=10, 30°)',
                desc: 'Cilindro circular oblíquo (r = 3, geratriz g = 10, inclinação 30°) — Princípio de Cavalieri'
            }
        ];
        activeCalcState.cilindros3EmSetup = {
            mode: 'reto_areas', r: '3', h: '5', aSec: '40', g: '10', angle: 30
        };
        activeCalcState.cilindros3EmProblem = null;
        activeCalcState.cilindros3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.cilindros3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCilindros3EmKeydown === 'function') handleCilindros3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'cones-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.cones3EmPresetIdx = 0;
        activeCalcState.cones3EmCustomMode = false;
        activeCalcState.cones3EmPresets = [
            {
                mode: 'reto_geratriz', r: 3, h: 4,
                label: 'Cone Reto: Geratriz (r=3, h=4)',
                desc: 'Cone circular reto (r = 3, h = 4) — Geratriz g = √(r² + h²), áreas e volume'
            },
            {
                mode: 'reto_altura', r: 6, g: 10,
                label: 'Cone Reto: Altura (r=6, g=10)',
                desc: 'Cone circular reto (r = 6, geratriz g = 10) — Altura h = √(g² − r²) e volume'
            },
            {
                mode: 'equilatero', r: 3,
                label: 'Cone Equilátero (r=3, g=2r)',
                desc: 'Cone equilátero de raio r = 3 (g = 2r = 6) — Secção meridiana equilátera'
            },
            {
                mode: 'setor_planif', g: 10, angle: 216,
                label: 'Planificação (g=10, θ=216°)',
                desc: 'Setor circular de raio g = 10 e ângulo θ = 216° enrolado em cone reto'
            },
            {
                mode: 'secao_meridiana', r: 6, aSec: 48,
                label: 'Secção Merid. (r=6, A_sec=48)',
                desc: 'Cone reto de raio r = 6 e secção meridiana triangular A_sec = r · h = 48'
            }
        ];
        activeCalcState.cones3EmSetup = {
            mode: 'reto_geratriz', r: '3', h: '4', g: '10', angle: '216', aSec: '48'
        };
        activeCalcState.cones3EmProblem = null;
        activeCalcState.cones3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.cones3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCones3EmKeydown === 'function') handleCones3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'esferas-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.esferas3EmPresetIdx = 0;
        activeCalcState.esferas3EmCustomMode = false;
        activeCalcState.esferas3EmPresets = [
            {
                mode: 'esfera_raio', R: 3,
                label: 'Esfera: Área e Volume (R=3)',
                desc: 'Esfera de raio R = 3 — Superfície esférica A = 4πR² e volume V = (4/3)πR³'
            },
            {
                mode: 'esfera_inverso', vCoef: 288,
                label: 'Dado Volume V=288π (Achar R)',
                desc: 'Esfera de volume V = 288π — Determinar o raio R, superfície e equador'
            },
            {
                mode: 'secao_esferica', R: 5, d: 3,
                label: 'Secção Plana (R=5, d=3)',
                desc: 'Secção plana a distância d = 3 do centro de uma esfera R = 5 — Relação R² = r² + d²'
            },
            {
                mode: 'fuso_cunha', R: 6, angle: 60,
                label: 'Fuso e Cunha (R=6, α=60°)',
                desc: 'Fuso esférico e cunha esférica de raio R = 6 e ângulo diedro α = 60°'
            },
            {
                mode: 'hemisferio', R: 3,
                label: 'Hemisfério / Semisfera (R=3)',
                desc: 'Semisfera fechada de raio R = 3 — Calota (2πR²), área total (3πR²) e volume'
            }
        ];
        activeCalcState.esferas3EmSetup = {
            mode: 'esfera_raio', R: '3', vCoef: '288', d: '3', angle: '60'
        };
        activeCalcState.esferas3EmProblem = null;
        activeCalcState.esferas3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.esferas3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEsferas3EmKeydown === 'function') handleEsferas3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'tronco-cone-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.troncoCone3EmPresetIdx = 0;
        activeCalcState.troncoCone3EmCustomMode = false;
        activeCalcState.troncoCone3EmPresets = [
            {
                mode: 'reto_geratriz', R: 5, r: 2, h: 4,
                label: 'Geratriz e Áreas (R=5, r=2, h=4)',
                desc: 'Tronco de cone reto (R = 5, r = 2, h = 4) — Geratriz g = 5, áreas e volume V = 52π'
            },
            {
                mode: 'reto_altura', R: 7, r: 1, g: 10,
                label: 'Altura e Volume (R=7, r=1, g=10)',
                desc: 'Tronco de cone reto (R = 7, r = 1, geratriz g = 10) — Altura h = 8 e volume V = 152π'
            },
            {
                mode: 'secao_metade', R: 6, H: 8,
                label: 'Secção à Metade (R=6, H=8)',
                desc: 'Cone reto (R = 6, H = 8) seccionado à metade da altura — Razão k = 1/2 (k³ = 1/8)'
            },
            {
                mode: 'secao_tercos', R: 9, H: 9, hSup: 6,
                label: 'Secção k = 2/3 (R=9, H=9, h_sup=6)',
                desc: 'Cone reto (R = 9, H = 9) seccionado em h_sup = 6 — Razão k = 2/3 e tronco de altura 3'
            },
            {
                mode: 'equilatero', R: 4, r: 1,
                label: 'Tronco Equilátero (R=4, r=1)',
                desc: 'Tronco de cone equilátero (R = 4, r = 1) — Geratriz g = 2(R − r) = 6 e volume'
            }
        ];
        activeCalcState.troncoCone3EmSetup = {
            mode: 'reto_geratriz', R: '5', r: '2', h: '4', g: '10', H: '8', hSup: '6'
        };
        activeCalcState.troncoCone3EmProblem = null;
        activeCalcState.troncoCone3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.troncoCone3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTroncoCone3EmKeydown === 'function') handleTroncoCone3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'insc-circ-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.inscCirc3EmPresetIdx = 0;
        activeCalcState.inscCirc3EmCustomMode = false;
        activeCalcState.inscCirc3EmPresets = [
            {
                mode: 'esf_in_cubo', a: 6,
                label: 'Esfera Insc. no Cubo (a=6)',
                desc: 'Esfera inscrita no cubo de aresta a = 6 — Raio R = a/2 e volumes'
            },
            {
                mode: 'cubo_in_esf', a: 4,
                label: 'Cubo Insc. na Esfera (a=4)',
                desc: 'Cubo de aresta a = 4 inscrito na esfera — Raio R = (a√3)/2 e áreas'
            },
            {
                mode: 'esf_in_cil', r: 3,
                label: 'Esfera Insc. no Cilindro (r=3)',
                desc: 'Esfera inscrita num cilindro equilátero (r = 3) — Proporção de Arquimedes (V_e = 2/3 V_c)'
            },
            {
                mode: 'cil_in_esf', r: 4,
                label: 'Cilindro Eq. Insc. na Esfera (r=4)',
                desc: 'Cilindro equilátero (r = 4) inscrito numa esfera — Relação pitagórica entre áreas'
            },
            {
                mode: 'cone_in_esf', r: 4, h: 8,
                label: 'Cone Insc. na Esfera (r=4, h=8)',
                desc: 'Cone reto (r = 4, h = 8) inscrito numa esfera — Relação métrica R = g²/(2h)'
            }
        ];
        activeCalcState.inscCirc3EmSetup = {
            mode: 'esf_in_cubo', a: '6', r: '4', h: '8'
        };
        activeCalcState.inscCirc3EmProblem = null;
        activeCalcState.inscCirc3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.inscCirc3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleInscCirc3EmKeydown === 'function') handleInscCirc3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'conceitos-fin-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.conceitosFin3EmPresetIdx = 0;
        activeCalcState.conceitosFin3EmCustomMode = false;
        activeCalcState.conceitosFin3EmPresets = [
            {
                mode: 'taxa_conv', C: 400, p: 15,
                label: 'Taxa e Fator (C=400, i=15%)',
                desc: 'Capital C = R$ 400 e taxa i = 15% — Forma unitária, fator (1 + i), juros e montante'
            },
            {
                mode: 'aumento_pct', C: 320, p: 25,
                label: 'Aumento % (+25% em R$ 320)',
                desc: 'Aumento percentual de 25% sobre R$ 320 — Fator de correção (1 + i) e valor final'
            },
            {
                mode: 'desconto_pct', C: 450, p: 20,
                label: 'Desconto % (−20% em R$ 450)',
                desc: 'Desconto percentual de 20% sobre R$ 450 — Fator de redução (1 − i) e valor líquido'
            },
            {
                mode: 'aumentos_suc', C: 500, p1: 10, p2: 20,
                label: 'Sucessivos (+10% e +20%)',
                desc: 'Aumentos sucessivos de 10% e 20% sobre R$ 500 — Fator acumulado e taxa equivalente'
            },
            {
                mode: 'lucro_margem', C: 200, p: 25,
                label: 'Lucro/Margem (C=200, +25%)',
                desc: 'Custo R$ 200 com lucro de 25% sobre o custo — Preço de venda e margem sobre a venda'
            }
        ];
        activeCalcState.conceitosFin3EmSetup = {
            mode: 'taxa_conv', C: '400', p: '15', p1: '10', p2: '20'
        };
        activeCalcState.conceitosFin3EmProblem = null;
        activeCalcState.conceitosFin3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.conceitosFin3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleConceitosFin3EmKeydown === 'function') handleConceitosFin3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'juros-simples-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.jurosSimples3EmPresetIdx = 0;
        activeCalcState.jurosSimples3EmCustomMode = false;
        activeCalcState.jurosSimples3EmPresets = [
            {
                mode: 'calc_montante', C: 1200, p: 2, t: 5,
                label: 'Juros e Montante (C=1200, 2%, 5m)',
                desc: 'Capital R$ 1.200 a 2% a.m. por 5 meses — Juros J = C·i·t e montante M = C + J'
            },
            {
                mode: 'calc_capital', J: 360, p: 3, t: 6,
                label: 'Achar Capital (J=360, 3%, 6m)',
                desc: 'Rendimento de R$ 360 a 3% a.m. durante 6 meses — Determinar o capital inicial C'
            },
            {
                mode: 'calc_taxa', C: 800, M: 992, t: 8,
                label: 'Achar Taxa (C=800, M=992, 8m)',
                desc: 'Capital R$ 800 gera montante R$ 992 em 8 meses — Descobrir a taxa mensal i (%)'
            },
            {
                mode: 'calc_tempo', C: 1500, M: 2040, p: 3,
                label: 'Achar Tempo (C=1500, M=2040, 3%)',
                desc: 'Capital R$ 1.500 atinge R$ 2.040 a 3% a.m. — Calcular o prazo t em meses'
            },
            {
                mode: 'taxa_proporcional', C: 2000, pAnual: 24, t: 5,
                label: 'Taxa Proporcional (24% a.a., 5m)',
                desc: 'Capital R$ 2.000 aplicado a 24% ao ano por 5 meses — Conversão proporcional para mensal'
            }
        ];
        activeCalcState.jurosSimples3EmSetup = {
            mode: 'calc_montante', C: '1200', J: '360', M: '992', p: '2', pAnual: '24', t: '5'
        };
        activeCalcState.jurosSimples3EmProblem = null;
        activeCalcState.jurosSimples3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.jurosSimples3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleJurosSimples3EmKeydown === 'function') handleJurosSimples3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'juros-comp-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.jurosComp3EmPresetIdx = 0;
        activeCalcState.jurosComp3EmCustomMode = false;
        activeCalcState.jurosComp3EmPresets = [
            {
                mode: 'calc_montante', C: 1000, p: 10, t: 2,
                label: 'Montante e Juros (C=1000, 10%, 2m)',
                desc: 'Capital R$ 1.000 a 10% a.m. por 2 meses — Fator (1 + i)^t, montante M e juros compostos'
            },
            {
                mode: 'calc_capital', M: 1331, p: 10, t: 3,
                label: 'Achar Capital (M=1331, 10%, 3m)',
                desc: 'Montante R$ 1.331 após 3 meses a 10% a.m. — Valor presente C = M / (1 + i)^t'
            },
            {
                mode: 'taxa_equivalente', C: 1000, p: 10, t: 3,
                label: 'Taxa Equivalente (10% a.m. em 3m)',
                desc: 'Capital R$ 1.000 a 10% a.m. por 3 meses — Taxa equivalente ((1+i)^t − 1) e comparação linear'
            },
            {
                mode: 'calc_taxa', C: 500, M: 720, t: 2,
                label: 'Achar Taxa (C=500, M=720, 2m)',
                desc: 'Capital R$ 500 atinge R$ 720 em 2 meses — Determinar a taxa mensal composta i (%)'
            },
            {
                mode: 'calc_tempo', C: 2000, M: 2420, p: 10,
                label: 'Achar Tempo (C=2000, M=2420, 10%)',
                desc: 'Capital R$ 2.000 atinge R$ 2.420 a 10% a.m. — Encontrar o prazo t em meses'
            }
        ];
        activeCalcState.jurosComp3EmSetup = {
            mode: 'calc_montante', C: '1000', M: '1331', p: '10', t: '2'
        };
        activeCalcState.jurosComp3EmProblem = null;
        activeCalcState.jurosComp3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.jurosComp3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleJurosComp3EmKeydown === 'function') handleJurosComp3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'amortizacao-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.amortizacao3EmPresetIdx = 0;
        activeCalcState.amortizacao3EmCustomMode = false;
        activeCalcState.amortizacao3EmPresets = [
            {
                mode: 'sac_1', pv: 1200, p: 5, n: 4,
                label: 'SAC: 1ª Parcela (PV=1200, 5%, 4m)',
                desc: 'Sistema SAC: dívida R$ 1.200 a 5% a.m. em 4 meses — Amortização constante, 1ª parcela e saldo'
            },
            {
                mode: 'sac_k', pv: 2000, p: 4, n: 5, k: 3,
                label: 'SAC: 3ª Parcela (PV=2000, 4%, 5m)',
                desc: 'Sistema SAC: dívida R$ 2.000 a 4% a.m. em 5 meses — Decréscimo mensal e 3ª prestação'
            },
            {
                mode: 'price_1', pv: 2100, pmt: 1210, p: 10,
                label: 'Price: 1º e 2º Mês (PV=2100, PMT=1210)',
                desc: 'Tabela Price: dívida R$ 2.100 a 10% a.m. com parcela fixa R$ 1.210 — Juros e amortização'
            },
            {
                mode: 'americano', pv: 3000, p: 4, n: 5,
                label: 'Sist. Americano (PV=3000, 4%, 5m)',
                desc: 'Sistema Americano: R$ 3.000 a 4% a.m. em 5 meses — Pagamento mensal de juros e quitação final'
            },
            {
                mode: 'sac_total', pv: 1600, p: 5, n: 4,
                label: 'SAC: Total Pago (PV=1600, 5%, 4m)',
                desc: 'Sistema SAC: R$ 1.600 a 5% a.m. em 4 meses — Primeira, última parcela e total desembolsado'
            }
        ];
        activeCalcState.amortizacao3EmSetup = {
            mode: 'sac_1', pv: '1200', p: '5', n: '4', k: '3', pmt: '1210'
        };
        activeCalcState.amortizacao3EmProblem = null;
        activeCalcState.amortizacao3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.amortizacao3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAmortizacao3EmKeydown === 'function') handleAmortizacao3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'pop-amostra-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.popAmostra3EmPresetIdx = 0;
        activeCalcState.popAmostra3EmCustomMode = false;
        activeCalcState.popAmostra3EmPresets = [
            {
                mode: 'amostra_prop', N: 2000, n: 50, k: 12,
                label: 'Proporção Amostral (N=2000, n=50)',
                desc: 'População N = 2.000 e amostra n = 50 (12 ocorrências) — Fração amostral e estimativa'
            },
            {
                mode: 'estratificada', n1: 600, n2: 400, n: 50,
                label: 'Estratificada (N₁=600, N₂=400, n=50)',
                desc: 'Amostragem estratificada proporcional: estratos 600 e 400 para amostra total n = 50'
            },
            {
                mode: 'sistematica', N: 1200, n: 40, r1: 7,
                label: 'Sistemática (N=1200, n=40, r₁=7)',
                desc: 'Amostragem sistemática em N = 1.200 com n = 40 e 1º sorteado r₁ = 7 — Salto k'
            },
            {
                mode: 'tamanho_amostra', N: 800, p: 20,
                label: 'Tamanho da Amostra (N=800, 20%)',
                desc: 'População N = 800 com fração amostral de 20% — Cálculo de n e razão N/n'
            },
            {
                mode: 'captura_recaptura', M: 80, n: 50, m: 10,
                label: 'Captura-Recaptura (M=80, n=50, m=10)',
                desc: 'Estimativa populacional: M = 80 marcados, amostra n = 50 com m = 10 recapturados'
            }
        ];
        activeCalcState.popAmostra3EmSetup = {
            mode: 'amostra_prop', N: '2000', n: '50', k: '12', n1: '600', n2: '400', r1: '7', p: '20', M: '80', m: '10'
        };
        activeCalcState.popAmostra3EmProblem = null;
        activeCalcState.popAmostra3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.popAmostra3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePopAmostra3EmKeydown === 'function') handlePopAmostra3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'dist-graf-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.distGraf3EmPresetIdx = 0;
        activeCalcState.distGraf3EmCustomMode = false;
        activeCalcState.distGraf3EmPresets = [
            {
                mode: 'freq_relativa', f1: 6, f2: 10, f3: 4,
                label: 'Freq. Relativa (f₁=6, f₂=10, f₃=4)',
                desc: 'Tabela de frequências (f₁ = 6, f₂ = 10, f₃ = 4) — Frequência relativa (%) e acumulada'
            },
            {
                mode: 'grafico_setores', f1: 12, f2: 6, f3: 2,
                label: 'Gráfico de Setores (f₁=12, f₂=6, f₃=2)',
                desc: 'Gráfico de setores (f₁ = 12, f₂ = 6, f₃ = 2) — Ângulos centrais em graus e percentuais'
            },
            {
                mode: 'histograma_classes', limInf: 10, amp: 10, f1: 4, f2: 10, f3: 6,
                label: 'Histograma ([10,20), [20,30), [30,40))',
                desc: 'Histograma em intervalos de classe com amplitude h = 10 e frequências 4, 10 e 6'
            },
            {
                mode: 'freq_acumulada', f1: 5, f2: 8, f3: 7,
                label: 'Freq. Acumulada (f₁=5, f₂=8, f₃=7)',
                desc: 'Distribuição acumulada (f₁ = 5, f₂ = 8, f₃ = 7) — Frequências acumuladas absoluta e relativa'
            },
            {
                mode: 'grafico_linhas', v1: 40, v2: 60, v3: 45,
                label: 'Gráfico de Linhas (40, 60, 45)',
                desc: 'Série temporal em 3 períodos (40, 60, 45) — Variações percentuais e média'
            }
        ];
        activeCalcState.distGraf3EmSetup = {
            mode: 'freq_relativa', f1: '6', f2: '10', f3: '4', limInf: '10', amp: '10', v1: '40', v2: '60', v3: '45'
        };
        activeCalcState.distGraf3EmProblem = null;
        activeCalcState.distGraf3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.distGraf3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleDistGraf3EmKeydown === 'function') handleDistGraf3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'tend-central-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.tendCentral3EmPresetIdx = 0;
        activeCalcState.tendCentral3EmCustomMode = false;
        activeCalcState.tendCentral3EmPresets = [
            {
                mode: 'rol_impar', v1: 8, v2: 4, v3: 10, v4: 8, v5: 5,
                label: 'Rol Ímpar (8, 4, 10, 8, 5)',
                desc: 'Conjunto com 5 valores (8, 4, 10, 8, 5) — Média aritmética, mediana (termo central) e moda'
            },
            {
                mode: 'rol_par', v1: 12, v2: 6, v3: 10, v4: 4,
                label: 'Rol Par (12, 6, 10, 4)',
                desc: 'Conjunto com 4 valores (12, 6, 10, 4) — Média aritmética e mediana (média dos dois centrais)'
            },
            {
                mode: 'ponderada', x1: 6, p1: 2, x2: 8, p2: 3, x3: 10, p3: 5,
                label: 'Média Ponderada (6, 8, 10)',
                desc: 'Notas 6, 8 e 10 com pesos 2, 3 e 5 — Soma ponderada, média ponderada e média simples'
            },
            {
                mode: 'tabela_freq', x1: 2, f1: 3, x2: 4, f2: 5, x3: 6, f3: 2,
                label: 'Tabela Freq. (x: 2, 4, 6)',
                desc: 'Tabela de frequências (valores 2, 4, 6 com f = 3, 5, 2) — Média, moda e mediana'
            },
            {
                mode: 'achar_valor', v1: 7, v2: 6, v3: 9, mediaAlvo: 8,
                label: 'Achar Nota x (Média = 8)',
                desc: 'Três notas (7, 6, 9) e média alvo 8 em 4 provas — Determinar a 4ª nota x e mediana'
            }
        ];
        activeCalcState.tendCentral3EmSetup = {
            mode: 'rol_impar',
            v1: '8', v2: '4', v3: '10', v4: '8', v5: '5',
            x1: '6', p1: '2', x2: '8', p2: '3', x3: '10', p3: '5',
            f1: '3', f2: '5', f3: '2',
            mediaAlvo: '8'
        };
        activeCalcState.tendCentral3EmProblem = null;
        activeCalcState.tendCentral3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.tendCentral3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTendCentral3EmKeydown === 'function') handleTendCentral3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'dispersao-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.dispersao3EmPresetIdx = 0;
        activeCalcState.dispersao3EmCustomMode = false;
        activeCalcState.dispersao3EmPresets = [
            {
                mode: 'disp_exata', v1: 2, v2: 4, v3: 5, v4: 6, v5: 8,
                label: 'Desvio Exato (2, 4, 5, 6, 8)',
                desc: 'Conjunto (2, 4, 5, 6, 8) — Média x̄ = 5, variância σ² = 4 e desvio padrão σ = 2'
            },
            {
                mode: 'disp_completa', v1: 4, v2: 6, v3: 8, v4: 10,
                label: 'Variância e Desvio (4, 6, 8, 10)',
                desc: 'Conjunto (4, 6, 8, 10) — Média x̄ = 7, variância σ² = 5 e desvio padrão σ ≈ 2,24'
            },
            {
                mode: 'desvio_medio', v1: 4, v2: 6, v3: 10, v4: 12,
                label: 'Desvio Médio e Amp. (4, 6, 10, 12)',
                desc: 'Conjunto (4, 6, 10, 12) — Desvio médio absoluto DM = 3 e amplitude total At = 8'
            },
            {
                mode: 'coef_variacao', v1: 13, v2: 19, v3: 21, v4: 27,
                label: 'Coef. Variação (13, 19, 21, 27)',
                desc: 'Conjunto (13, 19, 21, 27) — Desvio padrão σ = 5 e coeficiente de variação CV = 25%'
            },
            {
                mode: 'amostral', v1: 2, v2: 2, v3: 5, v4: 8, v5: 8,
                label: 'Variância Amostral (2, 2, 5, 8, 8)',
                desc: 'Amostra n = 5 (2, 2, 5, 8, 8) — Variância amostral s² = 9 e desvio amostral s = 3'
            }
        ];
        activeCalcState.dispersao3EmSetup = {
            mode: 'disp_exata', v1: '2', v2: '4', v3: '5', v4: '6', v5: '8'
        };
        activeCalcState.dispersao3EmProblem = null;
        activeCalcState.dispersao3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.dispersao3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleDispersao3EmKeydown === 'function') handleDispersao3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'fatorial-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.fatorial3EmPresetIdx = 0;
        activeCalcState.fatorial3EmCustomMode = false;
        activeCalcState.fatorial3EmPresets = [
            {
                mode: 'calc_direto', n: 5,
                label: 'Definição: 5! e 4! (n=5)',
                desc: 'Fatorial de n = 5 (5! = 5·4·3·2·1 = 120) — Expansão multiplicativa e propriedades'
            },
            {
                mode: 'simplificacao', n: 8, k: 6,
                label: 'Simplificação: 8! / 6!',
                desc: 'Simplificação de razão fatorial 8! / 6! — Cancelamento de fatores comuns (8 · 7 = 56)'
            },
            {
                mode: 'evidencia', n: 6,
                label: 'Fator Comum: (6! + 5!) / 5!',
                desc: 'Fatoração de soma fatorial (6! + 5!) / 5! — Colocando (n − 1)! em evidência'
            },
            {
                mode: 'equacao_simples', fatVal: 24,
                label: 'Equação: (n − 1)! = 24',
                desc: 'Equação fatorial (n − 1)! = 24 — Identificação do fatorial inverso e cálculo de n'
            },
            {
                mode: 'equacao_fracao', prodVal: 30,
                label: 'Equação: n! / (n − 2)! = 30',
                desc: 'Equação racional n! / (n − 2)! = 30 — Redução a n(n − 1) = 30 e raiz positiva'
            }
        ];
        activeCalcState.fatorial3EmSetup = {
            mode: 'calc_direto', n: '5', k: '6', fatVal: '24', prodVal: '30'
        };
        activeCalcState.fatorial3EmProblem = null;
        activeCalcState.fatorial3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.fatorial3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFatorial3EmKeydown === 'function') handleFatorial3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'arranjo-comb-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.arranjoComb3EmPresetIdx = 0;
        activeCalcState.arranjoComb3EmCustomMode = false;
        activeCalcState.arranjoComb3EmPresets = [
            {
                mode: 'arranjo', n: 6, p: 2,
                label: 'Arranjo Simples: A(6, 2)',
                desc: 'Arranjo simples A(6, 2) = 6! / (6 − 2)! — Ordem importa: A(6, 2) = 30 e comparação com C(6, 2)'
            },
            {
                mode: 'combinacao', n: 7, p: 3,
                label: 'Combinação Simples: C(7, 3)',
                desc: 'Combinação simples C(7, 3) = 7! / (3! · 4!) — Ordem não importa: C(7, 3) = 35'
            },
            {
                mode: 'complementar', n: 8, p: 6,
                label: 'Complementar: C(8, 6) = C(8, 2)',
                desc: 'Propriedade complementar C(8, 6) = C(8, 2) — Redução simétrica para cálculo rápido'
            },
            {
                mode: 'comissao', n1: 5, p1: 2, n2: 4, p2: 2,
                label: 'Comissão Mista: C(5,2) · C(4,2)',
                desc: 'Formação de comissão mista C(5, 2) · C(4, 2) — Combinação aliada ao princípio multiplicativo'
            },
            {
                mode: 'equacao_comb', combVal: 21,
                label: 'Equação: C(n, 2) = 21',
                desc: 'Equação combinatória C(n, 2) = 21 — Redução a n(n − 1) = 42 e determinação de n = 7'
            }
        ];
        activeCalcState.arranjoComb3EmSetup = {
            mode: 'arranjo', n: '6', p: '2', n1: '5', p1: '2', n2: '4', p2: '2', combVal: '21'
        };
        activeCalcState.arranjoComb3EmProblem = null;
        activeCalcState.arranjoComb3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.arranjoComb3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleArranjoComb3EmKeydown === 'function') handleArranjoComb3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'permutacao-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.permutacao3EmPresetIdx = 0;
        activeCalcState.permutacao3EmCustomMode = false;
        activeCalcState.permutacao3EmPresets = [
            {
                mode: 'perm_simples', n: 5, v: 2,
                label: 'Perm. Simples: LIVRO (n=5)',
                desc: 'Anagramas da palavra LIVRO (n = 5 letras distintas, 2 vogais) — P₅ = 5! = 120'
            },
            {
                mode: 'perm_repeticao', n: 6, r1: 3, r2: 2,
                label: 'Com Repetição: BANANA (6; 3,2)',
                desc: 'Anagramas de BANANA (6 letras: 3 A e 2 N) — Permutação com repetição P₆^(3,2) = 60'
            },
            {
                mode: 'perm_circular', n: 6,
                label: 'Perm. Circular: 6 Pessoas (PC₆)',
                desc: 'Disposição de 6 pessoas em mesa circular — PC₆ = (6 − 1)! = 120 e com 2 juntas'
            },
            {
                mode: 'bloco_junto', n: 6, k: 2,
                label: 'Bloco Junto: MATRIZ (n=6, k=2)',
                desc: 'Anagramas de MATRIZ (6 letras) com as 2 vogais sempre juntas — (6 − 2 + 1)! · 2! = 240'
            },
            {
                mode: 'extremidades', n: 5, f: 2,
                label: 'Posições Fixas: TEMPO (n=5, fixas=2)',
                desc: 'Anagramas de TEMPO (5 letras) com 2 posições fixas nas extremidades — (5 − 2)! = 6'
            }
        ];
        activeCalcState.permutacao3EmSetup = {
            mode: 'perm_simples', n: '5', v: '2', r1: '3', r2: '2', k: '2', f: '2'
        };
        activeCalcState.permutacao3EmProblem = null;
        activeCalcState.permutacao3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.permutacao3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePermutacao3EmKeydown === 'function') handlePermutacao3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'complexos-alg-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.complexosAlg3EmPresetIdx = 0;
        activeCalcState.complexosAlg3EmCustomMode = false;
        activeCalcState.complexosAlg3EmPresets = [
            {
                mode: 'soma_sub', a: 3, b: 4, c: 1, d: -2,
                label: 'Adição e Subtração: (3+4i) e (1−2i)',
                desc: 'Operações com z₁ = 3 + 4i e z₂ = 1 − 2i — Agrupamento de partes reais e imaginárias'
            },
            {
                mode: 'multiplicacao', a: 2, b: 3, c: 4, d: -1,
                label: 'Multiplicação: (2+3i) · (4−i)',
                desc: 'Produto (2 + 3i)(4 − i) — Propriedade distributiva e substituição i² = −1'
            },
            {
                mode: 'divisao', a: 5, b: 5, c: 2, d: 1,
                label: 'Divisão: (5+5i) / (2+i)',
                desc: 'Quociente (5 + 5i) / (2 + i) — Multiplicação pelo conjugado do denominador'
            },
            {
                mode: 'potencias_i', n: 27,
                label: 'Potências de i: i²⁷',
                desc: 'Potência de unidade imaginária i²⁷ — Divisão do expoente por 4 e forma algébrica a + bi'
            },
            {
                mode: 'conjugado_modulo', a: 3, b: -4,
                label: 'Conjugado e Módulo: z = 3 − 4i',
                desc: 'Número complexo z = 3 − 4i — Conjugado z̄, produto z · z̄ e módulo |z|'
            }
        ];
        activeCalcState.complexosAlg3EmSetup = {
            mode: 'soma_sub', a: '3', b: '4', c: '1', d: '-2', n: '27'
        };
        activeCalcState.complexosAlg3EmProblem = null;
        activeCalcState.complexosAlg3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.complexosAlg3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleComplexosAlg3EmKeydown === 'function') handleComplexosAlg3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'complexos-trig-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.complexosTrig3EmPresetIdx = 0;
        activeCalcState.complexosTrig3EmCustomMode = false;
        activeCalcState.complexosTrig3EmPresets = [
            {
                mode: 'alg_para_trig', a: 4, b: 4,
                label: 'Algébrica → Trig. (z = 4 + 4i)',
                desc: 'Conversão de z = 4 + 4i para forma trigonométrica — Módulo ρ² = 32 e argumento θ = 45°'
            },
            {
                mode: 'trig_para_alg', rho: 6, theta: 120,
                label: 'Trig. → Algébrica (6 cis 120°)',
                desc: 'Conversão de z = 6(cos 120° + i sen 120°) para forma algébrica z = −3 + 3√3i'
            },
            {
                mode: 'prod_trig', r1: 3, t1: 40, r2: 4, t2: 50,
                label: 'Produto: (3 cis 40°) · (4 cis 50°)',
                desc: 'Produto na forma polar — Multiplica-se os módulos (12) e soma-se os argumentos (90°)'
            },
            {
                mode: 'div_trig', r1: 12, t1: 110, r2: 3, t2: 50,
                label: 'Divisão: (12 cis 110°) / (3 cis 50°)',
                desc: 'Quociente na forma polar — Divide-se os módulos (4) e subtrai-se os argumentos (60°)'
            },
            {
                mode: 'de_moivre', rho: 2, theta: 75, n: 6,
                label: 'De Moivre: (2 cis 75°)⁶',
                desc: '1ª Fórmula de De Moivre z⁶ = 2⁶ cis(6 · 75°) — Módulo 64 e determinação principal 90°'
            }
        ];
        activeCalcState.complexosTrig3EmSetup = {
            mode: 'alg_para_trig', a: '4', b: '4', rho: '6', theta: '120', r1: '3', t1: '40', r2: '4', t2: '50', n: '6'
        };
        activeCalcState.complexosTrig3EmProblem = null;
        activeCalcState.complexosTrig3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.complexosTrig3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleComplexosTrig3EmKeydown === 'function') handleComplexosTrig3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'polinomios-op-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.polinomiosOp3EmPresetIdx = 0;
        activeCalcState.polinomiosOp3EmCustomMode = false;
        activeCalcState.polinomiosOp3EmPresets = [
            {
                mode: 'soma_sub', a2: 2, a1: 3, a0: -5, b2: 1, b1: -4, b0: 2,
                label: 'Soma/Sub: (2x²+3x−5) e (x²−4x+2)',
                desc: 'Adição e subtração de polinómios do 2.º grau — Redução de termos semelhantes'
            },
            {
                mode: 'multiplicacao', a: 2, b: 3, c: 3, d: -4,
                label: 'Produto: (2x + 3) · (3x − 4)',
                desc: 'Multiplicação de binómios (2x + 3)(3x − 4) — Distributiva e redução a 6x² + x − 12'
            },
            {
                mode: 'valor_numerico', a: 1, b: -4, c: 2, d: 5, k: 3,
                label: 'Valor Numérico: P(3) e P(1)',
                desc: 'Polinómio P(x) = x³ − 4x² + 2x + 5 — Cálculo de P(3), soma dos coeficientes P(1) e P(0)'
            },
            {
                mode: 'identidade', p: 2, bigA: 5, q: -1, bigB: 3, c: 4,
                label: 'Identidade: (m+2)x² + (n−1)x + 4',
                desc: 'Identidade polinomial com 5x² + 3x + 4 — Igualdade termo a termo para achar m e n'
            },
            {
                mode: 'div_euclidiana', a: 2, b: -3, c: 5, r: 2,
                label: 'Divisão: (2x² − 3x + 5) ÷ (x − 2)',
                desc: 'Divisão euclidiana P(x) = D(x)·Q(x) + R — Determinação do quociente Q(x) e resto R'
            }
        ];
        activeCalcState.polinomiosOp3EmSetup = {
            mode: 'soma_sub',
            a2: '2', a1: '3', a0: '-5', b2: '1', b1: '-4', b0: '2',
            a: '2', b: '3', c: '3', d: '-4',
            k: '3', p: '2', bigA: '5', q: '-1', bigB: '3', r: '2'
        };
        activeCalcState.polinomiosOp3EmProblem = null;
        activeCalcState.polinomiosOp3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.polinomiosOp3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePolinomiosOp3EmKeydown === 'function') handlePolinomiosOp3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'polinomios-div-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.polinomiosDiv3EmPresetIdx = 0;
        activeCalcState.polinomiosDiv3EmCustomMode = false;
        activeCalcState.polinomiosDiv3EmPresets = [
            {
                mode: 'div_exata', a: 1, b: -6, c: 11, d: -6, r: 2,
                label: 'Divisão Exata: (x³−6x²+11x−6) ÷ (x−2)',
                desc: 'Divisão exata por (x − 2) via Briot-Ruffini — Quociente Q(x) = x² − 4x + 3 e resto R = 0'
            },
            {
                mode: 'com_resto', a: 2, b: -3, c: 4, d: -5, r: 2,
                label: 'Com Resto: (2x³−3x²+4x−5) ÷ (x−2)',
                desc: 'Divisão com resto por (x − 2) — Quociente Q(x) = 2x² + x + 6 e resto R = P(2) = 7'
            },
            {
                mode: 'incompleto', a: 1, d: -8, r: 2,
                label: 'Incompleto: (x³ − 8) ÷ (x − 2)',
                desc: 'Polinômio incompleto x³ − 8 (completando 0x² + 0x) dividido por (x − 2)'
            },
            {
                mode: 'divisor_mais', a: 1, b: 2, c: -5, d: -6, divC: 1,
                label: 'Divisor (x + 1): (x³+2x²−5x−6) ÷ (x+1)',
                desc: 'Divisão por (x + 1) — Identificação da raiz r = −1 e redução pelo dispositivo'
            },
            {
                mode: 'achar_k', a: 1, b: -2, d: -4, r: 2,
                label: 'D\'Alembert: (x³−2x²+kx−4) ÷ (x−2)',
                desc: 'Teorema de D\'Alembert P(2) = 0 — Determinação do parâmetro k = 2 e quociente Q(x)'
            }
        ];
        activeCalcState.polinomiosDiv3EmSetup = {
            mode: 'div_exata', a: '1', b: '-6', c: '11', d: '-6', r: '2', divC: '1'
        };
        activeCalcState.polinomiosDiv3EmProblem = null;
        activeCalcState.polinomiosDiv3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.polinomiosDiv3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePolinomiosDiv3EmKeydown === 'function') handlePolinomiosDiv3EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'polinomios-eq-3em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.polinomiosEq3EmPresetIdx = 0;
        activeCalcState.polinomiosEq3EmCustomMode = false;
        activeCalcState.polinomiosEq3EmPresets = [
            {
                mode: 'girard_3grau', a: 1, b: -6, c: 11, d: -6,
                label: 'Girard 3.º Grau: x³ − 6x² + 11x − 6 = 0',
                desc: 'Relações de Girard no 3.º grau — Soma, produtos dois a dois, produto total e soma dos quadrados'
            },
            {
                mode: 'reducao_raiz', b: -7, c: 14, d: -8, r1: 1,
                label: 'Redução de Grau: x³ − 7x² + 14x − 8 = 0 (r₁=1)',
                desc: 'Abaixamento de grau sabendo que r₁ = 1 — Fatoração quadrática e determinação das raízes 2 e 4'
            },
            {
                mode: 'raizes_racionais', b: -4, c: 1, d: 6,
                label: 'Raízes Inteiras: x³ − 4x² + x + 6 = 0',
                desc: 'Teorema das raízes racionais — Candidatos divisores de 6, menor raiz positiva e restantes raízes'
            },
            {
                mode: 'multiplicidade', a: 2, r1: 1, m1: 3, r2: -2, m2: 2,
                label: 'Multiplicidade: 2(x − 1)³(x + 2)² = 0',
                desc: 'Forma fatorada com multiplicidades 3 e 2 — Grau total, soma, produto e termo independente P(0)'
            },
            {
                mode: 'raizes_complexas', alpha: 2, beta: 1, r3: 3,
                label: 'Raízes Complexas: z₁ = 2 + i e r₃ = 3',
                desc: 'Teorema das raízes complexas conjugadas — Par (2 ± i) e reconstrução de x³ + bx² + cx + d = 0'
            }
        ];
        activeCalcState.polinomiosEq3EmSetup = {
            mode: 'girard_3grau',
            a: '1', b: '-6', c: '11', d: '-6',
            r1: '1', m1: '3', r2: '-2', m2: '2',
            alpha: '2', beta: '1', r3: '3'
        };
        activeCalcState.polinomiosEq3EmProblem = null;
        activeCalcState.polinomiosEq3EmInputs = { inP2A: '', inP2B: '', inP3A: '', inP3B: '' };
        activeCalcState.polinomiosEq3EmStatus = { inP2A: null, inP2B: null, inP3A: null, inP3B: null };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePolinomiosEq3EmKeydown === 'function') handlePolinomiosEq3EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'eq-exp-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.eqExpPresets = [
            { id: 'p1', label: '2ˣ = 32', leftBaseText: '2', m1: 1, n1: 0, rightText: '32' },
            { id: 'p2', label: '3ˣ⁺¹ = 81', leftBaseText: '3', m1: 1, n1: 1, rightText: '81' },
            { id: 'p3', label: '4ˣ = 8', leftBaseText: '4', m1: 1, n1: 0, rightText: '8' },
            { id: 'p4', label: '5ˣ = 1/25', leftBaseText: '5', m1: 1, n1: 0, rightText: '1/25' },
            { id: 'p5', label: '(1/2)ˣ = 16', leftBaseText: '1/2', m1: 1, n1: 0, rightText: '16' },
            { id: 'p6', label: '2²ˣ⁻¹ = 16', leftBaseText: '2', m1: 2, n1: -1, rightText: '16' },
            { id: 'p7', label: '7ˣ⁻³ = 1', leftBaseText: '7', m1: 1, n1: -3, rightText: '1' }
        ];
        activeCalcState.eqExpPresetIdx = 0;
        activeCalcState.eqExpCustomMode = false;
        activeCalcState.eqExpSetup = {
            leftBaseText: '4',
            m1: '1',
            n1: '0',
            rightText: '8'
        };
        activeCalcState.eqExpProblem = null;
        activeCalcState.eqExpInputs = {
            leftBase: '',
            leftA: '',
            leftB: '',
            rightBase: '',
            rightC: '',
            solNum: '',
            solDen: ''
        };
        activeCalcState.eqExpStatus = {
            leftBase: null,
            leftA: null,
            leftB: null,
            rightBase: null,
            rightC: null,
            solNum: null,
            solDen: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEqExp1EmKeydown === 'function') handleEqExp1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'func-exp-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.funcExpPresets = [
            { id: 'f1', label: 'f(x) = 2ˣ', a: '1', b: '2' },
            { id: 'f2', label: 'f(x) = 3ˣ', a: '1', b: '3' },
            { id: 'f3', label: 'f(x) = (1/2)ˣ', a: '1', b: '1/2' },
            { id: 'f4', label: 'f(x) = (1/3)ˣ', a: '1', b: '1/3' },
            { id: 'f5', label: 'f(x) = 2 · 3ˣ', a: '2', b: '3' },
            { id: 'f6', label: 'f(x) = 4 · (1/2)ˣ', a: '4', b: '1/2' }
        ];
        activeCalcState.funcExpPresetIdx = 0;
        activeCalcState.funcExpCustomMode = false;
        activeCalcState.funcExpSetup = {
            a: '1',
            b: '2'
        };
        activeCalcState.funcExpProblem = null;
        activeCalcState.funcExpInputs = {
            ym1: '',
            y0: '',
            y1: '',
            y2: '',
            monotonicity: '',
            yIntercept: ''
        };
        activeCalcState.funcExpStatus = {
            ym1: null,
            y0: null,
            y1: null,
            y2: null,
            monotonicity: null,
            yIntercept: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFuncExp1EmKeydown === 'function') handleFuncExp1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'aplic-exp-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.aplicExpPresets = [
            {
                id: 'bact',
                label: 'Bactérias (2x)',
                context: 'Uma colônia inicia com 100 bactérias e dobra a cada 2 horas. Quantas haverá após 6 horas?',
                q0: '100',
                factor: '2',
                period: '2',
                time: '6',
                timeUnit: 'h',
                qtyUnit: 'bactérias'
            },
            {
                id: 'meia',
                label: 'Meia-Vida (1/2)',
                context: 'Uma amostra de 80 g reduz à metade a cada 5 anos. Qual massa restará após 15 anos?',
                q0: '80',
                factor: '1/2',
                period: '5',
                time: '15',
                timeUnit: 'anos',
                qtyUnit: 'g'
            },
            {
                id: 'pop',
                label: 'População (3x)',
                context: 'Uma população de 50 indivíduos triplica a cada 4 anos. Qual será o total em 8 anos?',
                q0: '50',
                factor: '3',
                period: '4',
                time: '8',
                timeUnit: 'anos',
                qtyUnit: 'indivíduos'
            },
            {
                id: 'depr',
                label: 'Depreciação (1/2)',
                context: 'Um equipamento de 64 mil reais perde metade do valor a cada 3 anos. Quanto valerá em 9 anos?',
                q0: '64',
                factor: '1/2',
                period: '3',
                time: '9',
                timeUnit: 'anos',
                qtyUnit: 'mil reais'
            },
            {
                id: 'viral',
                label: 'Viralização (4x)',
                context: 'Um vídeo começa com 10 visualizações e quadruplica a cada 1 hora. Quantas terá em 3 horas?',
                q0: '10',
                factor: '4',
                period: '1',
                time: '3',
                timeUnit: 'h',
                qtyUnit: 'views'
            }
        ];
        activeCalcState.aplicExpPresetIdx = 0;
        activeCalcState.aplicExpCustomMode = false;
        activeCalcState.aplicExpSetup = {
            q0: '100',
            factor: '2',
            period: '2',
            time: '6'
        };
        activeCalcState.aplicExpProblem = null;
        activeCalcState.aplicExpInputs = {
            q0: '',
            factor: '',
            cycles: '',
            powVal: '',
            finalVal: ''
        };
        activeCalcState.aplicExpStatus = {
            q0: null,
            factor: null,
            cycles: null,
            powVal: null,
            finalVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAplicExp1EmKeydown === 'function') handleAplicExp1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'ineq-exp-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.ineqExpPresets = [
            { id: 'i1', label: '2ˣ > 16', leftBaseText: '2', m1: 1, n1: 0, op: '>', rightText: '16' },
            { id: 'i2', label: '3ˣ⁺¹ ≤ 27', leftBaseText: '3', m1: 1, n1: 1, op: '≤', rightText: '27' },
            { id: 'i3', label: '(1/2)ˣ ≥ 1/8', leftBaseText: '1/2', m1: 1, n1: 0, op: '≥', rightText: '1/8' },
            { id: 'i4', label: '(1/3)ˣ⁻¹ < 1/9', leftBaseText: '1/3', m1: 1, n1: -1, op: '<', rightText: '1/9' },
            { id: 'i5', label: '4ˣ ≥ 8', leftBaseText: '4', m1: 1, n1: 0, op: '≥', rightText: '8' },
            { id: 'i6', label: '(1/2)ˣ < 16', leftBaseText: '1/2', m1: 1, n1: 0, op: '<', rightText: '16' },
            { id: 'i7', label: '5²ˣ⁻³ ≤ 25', leftBaseText: '5', m1: 2, n1: -3, op: '≤', rightText: '25' }
        ];
        activeCalcState.ineqExpPresetIdx = 0;
        activeCalcState.ineqExpCustomMode = false;
        activeCalcState.ineqExpSetup = {
            leftBaseText: '1/2',
            m1: '1',
            n1: '0',
            op: '≥',
            rightText: '1/8'
        };
        activeCalcState.ineqExpProblem = null;
        activeCalcState.ineqExpInputs = {
            leftBase: '',
            leftA: '',
            leftB: '',
            rightBase: '',
            rightC: '',
            expSign: '',
            finalSign: '',
            solNum: '',
            solDen: ''
        };
        activeCalcState.ineqExpStatus = {
            leftBase: null,
            leftA: null,
            leftB: null,
            rightBase: null,
            rightC: null,
            expSign: null,
            finalSign: null,
            solNum: null,
            solDen: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleIneqExp1EmKeydown === 'function') handleIneqExp1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'log-def-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.logDefPresets = [
            { id: 'd1', label: 'log₂(8)', baseText: '2', argText: '8' },
            { id: 'd2', label: 'log₃(81)', baseText: '3', argText: '81' },
            { id: 'd3', label: 'log₅(1)', baseText: '5', argText: '1' },
            { id: 'd4', label: 'log₇(7)', baseText: '7', argText: '7' },
            { id: 'd5', label: 'log₂(1/16)', baseText: '2', argText: '1/16' },
            { id: 'd6', label: 'log₉(3)', baseText: '9', argText: '3' },
            { id: 'd7', label: 'log₁/₂(8)', baseText: '1/2', argText: '8' }
        ];
        activeCalcState.logDefPresetIdx = 0;
        activeCalcState.logDefCustomMode = false;
        activeCalcState.logDefSetup = {
            baseText: '2',
            argText: '16'
        };
        activeCalcState.logDefProblem = null;
        activeCalcState.logDefInputs = {
            expBase: '',
            expArg: '',
            solNum: '',
            solDen: ''
        };
        activeCalcState.logDefStatus = {
            expBase: null,
            expArg: null,
            solNum: null,
            solDen: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleLogDef1EmKeydown === 'function') handleLogDef1EmKeydown(e);
                }, true);
            }
        }, 50);

} else if (operator === 'log-prop-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.logPropPresets = [
            { id: 'p1', label: 'log₂(8 · 16)', type: 'exp-prod', base: 2, m: 8, n: 16, k: 1 },
            { id: 'p2', label: 'log₃(81 / 9)', type: 'exp-quoc', base: 3, m: 81, n: 9, k: 1 },
            { id: 'p3', label: 'log₂(8⁴)', type: 'tombamento', base: 2, m: 8, n: 1, k: 4 },
            { id: 'p4', label: 'log₅(25³)', type: 'tombamento', base: 5, m: 25, n: 1, k: 3 },
            { id: 'p5', label: 'log₆ 4 + log₆ 9', type: 'cond-prod', base: 6, m: 4, n: 9, k: 1 },
            { id: 'p6', label: 'log₂ 48 − log₂ 3', type: 'cond-quoc', base: 2, m: 48, n: 3, k: 1 },
            { id: 'p7', label: 'log₁₀ 500 − log₁₀ 5', type: 'cond-quoc', base: 10, m: 500, n: 5, k: 1 }
        ];
        activeCalcState.logPropPresetIdx = 0;
        activeCalcState.logPropCustomMode = false;
        activeCalcState.logPropSetup = {
            type: 'exp-prod',
            base: '2',
            m: '8',
            n: '16',
            k: '4'
        };
        activeCalcState.logPropProblem = null;
        activeCalcState.logPropInputs = {
            p1: '',
            p2: '',
            p3: '',
            v1: '',
            v2: '',
            finalVal: ''
        };
        activeCalcState.logPropStatus = {
            p1: null,
            p2: null,
            p3: null,
            v1: null,
            v2: null,
            finalVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleLogProp1EmKeydown === 'function') handleLogProp1EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'log-mudanca-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.logMudancaPresets = [
            { id: 'm1', label: 'log₄(8) → base 2', baseText: '4', argText: '8', newBase: '2' },
            { id: 'm2', label: 'log₈(32) → base 2', baseText: '8', argText: '32', newBase: '2' },
            { id: 'm3', label: 'log₉(27) → base 3', baseText: '9', argText: '27', newBase: '3' },
            { id: 'm4', label: 'log₂₅(125) → base 5', baseText: '25', argText: '125', newBase: '5' },
            { id: 'm5', label: 'log₁₆(2) → base 2', baseText: '16', argText: '2', newBase: '2' },
            { id: 'm6', label: 'log₂₇(9) → base 3', baseText: '27', argText: '9', newBase: '3' },
            { id: 'm7', label: 'log₄(1/8) → base 2', baseText: '4', argText: '1/8', newBase: '2' }
        ];
        activeCalcState.logMudancaPresetIdx = 0;
        activeCalcState.logMudancaCustomMode = false;
        activeCalcState.logMudancaSetup = {
            baseText: '4',
            argText: '8',
            newBase: '2'
        };
        activeCalcState.logMudancaProblem = null;
        activeCalcState.logMudancaInputs = {
            numBase: '',
            numArg: '',
            denBase: '',
            denArg: '',
            valNum: '',
            valDen: '',
            finalNum: '',
            finalDen: ''
        };
        activeCalcState.logMudancaStatus = {
            numBase: null,
            numArg: null,
            denBase: null,
            denArg: null,
            valNum: null,
            valDen: null,
            finalNum: null,
            finalDen: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleLogMudanca1EmKeydown === 'function') handleLogMudanca1EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'eq-log-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.eqLogPresets = [
            { id: 'e1', label: 'log₂(x + 3) = 4', type: 'def', b: 2, m1: 1, n1: 3, c: 4 },
            { id: 'e2', label: 'log₃(2x − 1) = 3', type: 'def', b: 3, m1: 2, n1: -1, c: 3 },
            { id: 'e3', label: 'log₅(3x − 1) = 2', type: 'def', b: 5, m1: 3, n1: -1, c: 2 },
            { id: 'e4', label: 'log₄(3x − 2) = log₄(x + 6)', type: 'eq', b: 4, m1: 3, n1: -2, m2: 1, n2: 6 },
            { id: 'e5', label: 'log₂(5x − 3) = log₂(2x + 9)', type: 'eq', b: 2, m1: 5, n1: -3, m2: 2, n2: 9 },
            { id: 'e6', label: 'log₂(x − 5) = log₂(2x − 3)', type: 'eq', b: 2, m1: 1, n1: -5, m2: 2, n2: -3 },
            { id: 'e7', label: 'log₁₀(4x) = 2', type: 'def', b: 10, m1: 4, n1: 0, c: 2 }
        ];
        activeCalcState.eqLogPresetIdx = 0;
        activeCalcState.eqLogCustomMode = false;
        activeCalcState.eqLogSetup = {
            type: 'def',
            b: '2',
            m1: '1',
            n1: '3',
            c: '4',
            m2: '1',
            n2: '6'
        };
        activeCalcState.eqLogProblem = null;
        activeCalcState.eqLogInputs = {
            leftM: '',
            leftN: '',
            rightBase: '',
            rightExp: '',
            rightM: '',
            rightN: '',
            solNum: '',
            solDen: '',
            ceStatus: ''
        };
        activeCalcState.eqLogStatus = {
            leftM: null,
            leftN: null,
            rightBase: null,
            rightExp: null,
            rightM: null,
            rightN: null,
            solNum: null,
            solDen: null,
            ceStatus: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEqLog1EmKeydown === 'function') handleEqLog1EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'func-log-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.funcLogPresets = [
            { id: 'fl1', label: 'f(x) = log₂(x)', b: '2', k: '0' },
            { id: 'fl2', label: 'f(x) = log₃(x)', b: '3', k: '0' },
            { id: 'fl3', label: 'f(x) = log₁/₂(x)', b: '1/2', k: '0' },
            { id: 'fl4', label: 'f(x) = log₁/₃(x)', b: '1/3', k: '0' },
            { id: 'fl5', label: 'f(x) = log₂(x) + 1', b: '2', k: '1' },
            { id: 'fl6', label: 'f(x) = log₃(x) − 1', b: '3', k: '-1' }
        ];
        activeCalcState.funcLogPresetIdx = 0;
        activeCalcState.funcLogCustomMode = false;
        activeCalcState.funcLogSetup = {
            b: '2',
            k: '0'
        };
        activeCalcState.funcLogProblem = null;
        activeCalcState.funcLogInputs = {
            y0: '',
            y1: '',
            y2: '',
            y3: '',
            monotonicity: '',
            xIntercept: ''
        };
        activeCalcState.funcLogStatus = {
            y0: null,
            y1: null,
            y2: null,
            y3: null,
            monotonicity: null,
            xIntercept: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFuncLog1EmKeydown === 'function') handleFuncLog1EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'aplic-log-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.aplicLogPresets = [
            {
                id: 'db',
                mode: 'escala',
                label: 'Decibéis (β)',
                context: 'Um som tem intensidade I = 10⁷ · I₀. Usando β = 10 · log₁₀(I / I₀), calcule o nível sonoro em dB.',
                symbol: 'β',
                unit: 'dB',
                k: '10',
                p: '7'
            },
            {
                id: 'ph',
                mode: 'escala',
                label: 'pH Químico',
                context: 'Uma solução tem concentração [H⁺] = 10⁻⁴ mol/L. Pela lei pH = −log₁₀[H⁺], determine o pH.',
                symbol: 'pH',
                unit: '',
                k: '-1',
                p: '-4'
            },
            {
                id: 'richter',
                mode: 'escala',
                label: 'Escala Richter',
                context: 'Um sismo registrou amplitude A = 10⁶ · A₀. Sendo M = log₁₀(A / A₀), qual foi sua magnitude M?',
                symbol: 'M',
                unit: 'graus',
                k: '1',
                p: '6'
            },
            {
                id: 'bact',
                mode: 'tempo',
                label: 'Tempo (Bactérias)',
                context: 'Uma colônia de 50 bactérias dobra (b = 2) a cada 3 h. Em quanto tempo atingirá 800 bactérias?',
                q0: '50',
                qFinal: '800',
                b: '2',
                period: '3',
                timeUnit: 'h'
            },
            {
                id: 'meia',
                mode: 'tempo',
                label: 'Tempo (Meia-Vida)',
                context: 'Uma amostra de 160 g reduz à metade (b = 1/2) a cada 5 anos. Em quantos anos restarão 20 g?',
                q0: '160',
                qFinal: '20',
                b: '1/2',
                period: '5',
                timeUnit: 'anos'
            },
            {
                id: 'pop',
                mode: 'tempo',
                label: 'Tempo (População)',
                context: 'Uma população de 200 indivíduos triplica (b = 3) a cada 4 anos. Em quanto tempo chegará a 5400?',
                q0: '200',
                qFinal: '5400',
                b: '3',
                period: '4',
                timeUnit: 'anos'
            }
        ];
        activeCalcState.aplicLogPresetIdx = 0;
        activeCalcState.aplicLogCustomMode = false;
        activeCalcState.aplicLogSetup = {
            mode: 'escala',
            k: '10',
            p: '7',
            q0: '50',
            qFinal: '800',
            b: '2',
            period: '3'
        };
        activeCalcState.aplicLogProblem = null;
        activeCalcState.aplicLogInputs = {
            kVal: '',
            pVal: '',
            ratio: '',
            logBase: '',
            logArg: '',
            cycles: '',
            finalVal: ''
        };
        activeCalcState.aplicLogStatus = {
            kVal: null,
            pVal: null,
            ratio: null,
            logBase: null,
            logArg: null,
            cycles: null,
            finalVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAplicLog1EmKeydown === 'function') handleAplicLog1EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'ineq-log-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.ineqLogPresets = [
            { id: 'il1', label: 'log₂(x − 1) ≥ 3', type: 'def', b: '2', m1: 1, n1: -1, op: '≥', c: 3 },
            { id: 'il2', label: 'log₃(x + 2) < 2', type: 'def', b: '3', m1: 1, n1: 2, op: '<', c: 2 },
            { id: 'il3', label: 'log₁/₂(x − 2) > −1', type: 'def', b: '1/2', m1: 1, n1: -2, op: '>', c: -1 },
            { id: 'il4', label: 'log₁/₃(x − 1) ≤ −2', type: 'def', b: '1/3', m1: 1, n1: -1, op: '≤', c: -2 },
            { id: 'il5', label: 'log₂(3x − 5) > log₂(x + 3)', type: 'eq', b: '2', m1: 3, n1: -5, op: '>', m2: 1, n2: 3 },
            { id: 'il6', label: 'log₁/₂(2x − 4) ≥ log₁/₂(x + 1)', type: 'eq', b: '1/2', m1: 2, n1: -4, op: '≥', m2: 1, n2: 1 },
            { id: 'il7', label: 'log₅(x − 3) ≤ 1', type: 'def', b: '5', m1: 1, n1: -3, op: '≤', c: 1 }
        ];
        activeCalcState.ineqLogPresetIdx = 0;
        activeCalcState.ineqLogCustomMode = false;
        activeCalcState.ineqLogSetup = {
            type: 'def',
            b: '1/2',
            m1: '1',
            n1: '-2',
            op: '>',
            c: '-1',
            m2: '1',
            n2: '3'
        };
        activeCalcState.ineqLogProblem = null;
        activeCalcState.ineqLogInputs = {
            ceMin: '',
            logSign: '',
            rhsVal: '',
            solType: '',
            solLow: '',
            solHighOp: '',
            solHigh: '',
            solRayOp: '',
            solRayVal: ''
        };
        activeCalcState.ineqLogStatus = {
            ceMin: null,
            logSign: null,
            rhsVal: null,
            solType: null,
            solLow: null,
            solHighOp: null,
            solHigh: null,
            solRayOp: null,
            solRayVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleIneqLog1EmKeydown === 'function') handleIneqLog1EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'seq-num-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.seqNumPresets = [
            { id: 's1', label: 'aₙ = 3n − 1', mode: 'linear', m: 3, c: -1, targetN: 10 },
            { id: 's2', label: 'aₙ = n² + 1', mode: 'quad', c: 1, targetN: 8 },
            { id: 's3', label: 'aₙ = 2ⁿ − 1', mode: 'exp', base: 2, c: -1, targetN: 6 },
            { id: 's4', label: 'a₁ = 5; aₙ = aₙ₋₁ + 4', mode: 'rec-add', a1: 5, step: 4, targetN: 6 },
            { id: 's5', label: 'a₁ = 2; aₙ = 2·aₙ₋₁ + 1', mode: 'rec-mix', a1: 2, mult: 2, step: 1, targetN: 5 },
            { id: 's6', label: 'aₙ = 20 − 3n', mode: 'linear', m: -3, c: 20, targetN: 9 }
        ];
        activeCalcState.seqNumPresetIdx = 0;
        activeCalcState.seqNumCustomMode = false;
        activeCalcState.seqNumSetup = {
            mode: 'linear',
            m: '3',
            c: '-1',
            a1: '5',
            step: '4',
            targetN: '10'
        };
        activeCalcState.seqNumProblem = null;
        activeCalcState.seqNumInputs = {
            a1: '',
            a2: '',
            a3: '',
            a4: '',
            targetVal: ''
        };
        activeCalcState.seqNumStatus = {
            a1: null,
            a2: null,
            a3: null,
            a4: null,
            targetVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleSeqNum1EmKeydown === 'function') handleSeqNum1EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'pa-termo-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.paTermoPresets = [
            { id: 'pa1', label: 'P.A. (3, 7, 11, ...) → a₁₂', target: 'an', a1: 3, r: 4, n: 12, an: 47, seqText: 'P.A. (3, 7, 11, ...) — Calcule a₁₂' },
            { id: 'pa2', label: 'P.A. (50, 45, 40, ...) → a₉', target: 'an', a1: 50, r: -5, n: 9, an: 10, seqText: 'P.A. (50, 45, 40, ...) — Calcule a₉' },
            { id: 'pa3', label: 'a₁ = 4, r = 6 → a₁₅', target: 'an', a1: 4, r: 6, n: 15, an: 88, seqText: 'P.A. com a₁ = 4 e r = 6 — Calcule a₁₅' },
            { id: 'pa4', label: 'a₁ = 5 e a₁₀ = 41 → razão r', target: 'r', a1: 5, r: 4, n: 10, an: 41, seqText: 'P.A. com a₁ = 5 e a₁₀ = 41 — Calcule r' },
            { id: 'pa5', label: 'P.A. (2, 5, 8, ..., 47) → nº termos', target: 'n', a1: 2, r: 3, n: 16, an: 47, seqText: 'P.A. (2, 5, 8, ..., 47) — Quantos termos (n)?' },
            { id: 'pa6', label: 'r = −3 e a₇ = 12 → 1º termo a₁', target: 'a1', a1: 30, r: -3, n: 7, an: 12, seqText: 'P.A. com r = −3 e a₇ = 12 — Calcule a₁' }
        ];
        activeCalcState.paTermoPresetIdx = 0;
        activeCalcState.paTermoCustomMode = false;
        activeCalcState.paTermoSetup = {
            target: 'an',
            a1: '3',
            r: '4',
            n: '12',
            an: '47'
        };
        activeCalcState.paTermoProblem = null;
        activeCalcState.paTermoInputs = {
            fAn: '',
            fA1: '',
            fN: '',
            fR: '',
            midVal: '',
            finalVal: ''
        };
        activeCalcState.paTermoStatus = {
            fAn: null,
            fA1: null,
            fN: null,
            fR: null,
            midVal: null,
            finalVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePaTermo1EmKeydown === 'function') handlePaTermo1EmKeydown(e);
                }, true);
            }
        }, 50);
} else if (operator === 'pa-soma-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.paSomaPresets = [
            { id: 'ps1', label: 'a₁ = 2, a₁₀ = 29 → S₁₀', mode: 'extremos', a1: 2, an: 29, n: 10, desc: 'P.A. com a₁ = 2, a₁₀ = 29 e n = 10 — Calcule S₁₀' },
            { id: 'ps2', label: 'P.A. (1, 2, 3, ..., 100) → S₁₀₀', mode: 'extremos', a1: 1, an: 100, n: 100, desc: 'Soma de Gauss: (1, 2, 3, ..., 100) com n = 100' },
            { id: 'ps3', label: 'P.A. (4, 7, 10, ...) → S₈', mode: 'razao', a1: 4, r: 3, n: 8, desc: 'P.A. (4, 7, 10, ...) — Calcule a soma S₈' },
            { id: 'ps4', label: 'P.A. (30, 26, 22, ...) → S₇', mode: 'razao', a1: 30, r: -4, n: 7, desc: 'P.A. (30, 26, 22, ...) — Calcule a soma S₇' },
            { id: 'ps5', label: 'a₁ = 5, r = 5 → S₁₂', mode: 'razao', a1: 5, r: 5, n: 12, desc: 'P.A. com a₁ = 5 e r = 5 — Calcule S₁₂' },
            { id: 'ps6', label: 'a₁ = −10, a₉ = 14 → S₉', mode: 'extremos', a1: -10, an: 14, n: 9, desc: 'P.A. com a₁ = −10, a₉ = 14 e n = 9 — Calcule S₉' }
        ];
        activeCalcState.paSomaPresetIdx = 0;
        activeCalcState.paSomaCustomMode = false;
        activeCalcState.paSomaSetup = {
            mode: 'extremos',
            a1: '2',
            an: '29',
            r: '3',
            n: '10'
        };
        activeCalcState.paSomaProblem = null;
        activeCalcState.paSomaInputs = {
            calcAn: '',
            fA1: '',
            fAn: '',
            fN: '',
            pairSum: '',
            finalVal: ''
        };
        activeCalcState.paSomaStatus = {
            calcAn: null,
            fA1: null,
            fAn: null,
            fN: null,
            pairSum: null,
            finalVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePaSoma1EmKeydown === 'function') handlePaSoma1EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'pg-termo-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.pgTermoPresets = [
            { id: 'pg1', label: 'P.G. (2, 6, 18, ...) → a₅', target: 'an', a1: '2', q: '3', n: '5', an: '162', desc: 'P.G. (2, 6, 18, ...) — Calcule o 5º termo (a₅)' },
            { id: 'pg2', label: 'P.G. (80, 40, 20, ...) → a₆', target: 'an', a1: '80', q: '1/2', n: '6', an: '5/2', desc: 'P.G. (80, 40, 20, ...) — Calcule o 6º termo (a₆)' },
            { id: 'pg3', label: 'P.G. (3, −6, 12, ...) → a₆', target: 'an', a1: '3', q: '-2', n: '6', an: '-96', desc: 'P.G. alternada (3, −6, 12, ...) — Calcule a₆' },
            { id: 'pg4', label: 'a₁ = 5 e a₄ = 135 → razão q', target: 'q', a1: '5', q: '3', n: '4', an: '135', desc: 'P.G. com a₁ = 5 e a₄ = 135 — Calcule a razão q' },
            { id: 'pg5', label: 'P.G. (2, 4, 8, ..., 128) → nº termos', target: 'n', a1: '2', q: '2', n: '7', an: '128', desc: 'P.G. (2, 4, 8, ..., 128) — Quantos termos (n)?' },
            { id: 'pg6', label: 'q = 2 e a₅ = 48 → 1º termo a₁', target: 'a1', a1: '3', q: '2', n: '5', an: '48', desc: 'P.G. com q = 2 e a₅ = 48 — Calcule o 1º termo a₁' }
        ];
        activeCalcState.pgTermoPresetIdx = 0;
        activeCalcState.pgTermoCustomMode = false;
        activeCalcState.pgTermoSetup = {
            target: 'an',
            a1: '2',
            q: '3',
            n: '5',
            an: '162'
        };
        activeCalcState.pgTermoProblem = null;
        activeCalcState.pgTermoInputs = {
            fAn: '',
            fA1: '',
            fQ: '',
            fN: '',
            midVal: '',
            finalVal: ''
        };
        activeCalcState.pgTermoStatus = {
            fAn: null,
            fA1: null,
            fQ: null,
            fN: null,
            midVal: null,
            finalVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePgTermo1EmKeydown === 'function') handlePgTermo1EmKeydown(e);
                }, true);
            }
        }, 50);
        } else if (operator === 'pg-soma-fin-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.pgSomaFinPresets = [
            { id: 'psf1', label: 'P.G. (2, 6, 18, ...) → S₄', a1: '2', q: '3', n: '4', desc: 'P.G. (2, 6, 18, ...) — Calcule a soma dos 4 primeiros termos (S₄)' },
            { id: 'psf2', label: 'P.G. (1, 2, 4, ...) → S₆', a1: '1', q: '2', n: '6', desc: 'P.G. (1, 2, 4, ...) — Calcule a soma dos 6 primeiros termos (S₆)' },
            { id: 'psf3', label: 'P.G. (16, 8, 4, ...) → S₄', a1: '16', q: '1/2', n: '4', desc: 'P.G. (16, 8, 4, ...) — Calcule a soma dos 4 primeiros termos (S₄)' },
            { id: 'psf4', label: 'P.G. (3, −6, 12, ...) → S₅', a1: '3', q: '-2', n: '5', desc: 'P.G. alternada (3, −6, 12, ...) — Calcule S₅' },
            { id: 'psf5', label: 'a₁ = 5, q = 2 → S₅', a1: '5', q: '2', n: '5', desc: 'P.G. com a₁ = 5 e razão q = 2 — Calcule S₅' },
            { id: 'psf6', label: 'P.G. (81, 27, 9, ...) → S₄', a1: '81', q: '1/3', n: '4', desc: 'P.G. (81, 27, 9, ...) — Calcule S₄' }
        ];
        activeCalcState.pgSomaFinPresetIdx = 0;
        activeCalcState.pgSomaFinCustomMode = false;
        activeCalcState.pgSomaFinSetup = {
            a1: '2',
            q: '3',
            n: '4'
        };
        activeCalcState.pgSomaFinProblem = null;
        activeCalcState.pgSomaFinInputs = {
            fA1: '',
            fQ1: '',
            fN: '',
            fQ2: '',
            powQ: '',
            finalVal: ''
        };
        activeCalcState.pgSomaFinStatus = {
            fA1: null,
            fQ1: null,
            fN: null,
            fQ2: null,
            powQ: null,
            finalVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePgSomaFin1EmKeydown === 'function') handlePgSomaFin1EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'pg-soma-inf-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.pgSomaInfPresets = [
            { id: 'psi1', label: 'P.G. (16, 8, 4, ...) → S∞', a1: '16', q: '1/2', desc: 'P.G. (16, 8, 4, ...) — Calcule a soma dos infinitos termos (S∞)' },
            { id: 'psi2', label: 'P.G. (1, 1/2, 1/4, ...) → S∞', a1: '1', q: '1/2', desc: 'P.G. (1, 1/2, 1/4, ...) — Calcule S∞' },
            { id: 'psi3', label: 'P.G. (12, 4, 4/3, ...) → S∞', a1: '12', q: '1/3', desc: 'P.G. (12, 4, 4/3, ...) — Calcule S∞' },
            { id: 'psi4', label: 'P.G. (9, −3, 1, ...) → S∞', a1: '9', q: '-1/3', desc: 'P.G. alternada (9, −3, 1, ...) — Calcule S∞' },
            { id: 'psi5', label: 'Dízima: 0,3 + 0,03 + ...', a1: '3/10', q: '1/10', desc: 'Soma infinita (3/10 + 3/100 + 3/1000 + ...) — Fração geratriz' },
            { id: 'psi6', label: 'P.G. (20, −10, 5, ...) → S∞', a1: '20', q: '-1/2', desc: 'P.G. alternada (20, −10, 5, ...) — Calcule S∞' }
        ];
        activeCalcState.pgSomaInfPresetIdx = 0;
        activeCalcState.pgSomaInfCustomMode = false;
        activeCalcState.pgSomaInfSetup = {
            a1: '16',
            q: '1/2'
        };
        activeCalcState.pgSomaInfProblem = null;
        activeCalcState.pgSomaInfInputs = {
            fA1: '',
            fQ: '',
            denVal: '',
            finalVal: ''
        };
        activeCalcState.pgSomaInfStatus = {
            fA1: null,
            fQ: null,
            denVal: null,
            finalVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePgSomaInf1EmKeydown === 'function') handlePgSomaInf1EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'rev-porc-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.revPorcPresets = [
            { id: 'rp1', label: '25% de 320', type: 'direta', p: 25, v: 320, desc: 'Calcule 25% de 320 usando a razão centesimal' },
            { id: 'rp2', label: '12% de 450', type: 'direta', p: 12, v: 450, desc: 'Calcule 12% de 450 usando a razão centesimal' },
            { id: 'rp3', label: 'Aumento de 20% em 150', type: 'aumento', p: 20, v: 150, desc: 'Aplique um acréscimo de 20% sobre R$ 150,00' },
            { id: 'rp4', label: 'Desconto de 15% em 200', type: 'desconto', p: 15, v: 200, desc: 'Aplique um desconto de 15% sobre R$ 200,00' },
            { id: 'rp5', label: 'Aumento de 8% em 250', type: 'aumento', p: 8, v: 250, desc: 'Aplique um acréscimo de 8% sobre R$ 250,00' },
            { id: 'rp6', label: '+10% e depois +10% em 100', type: 'sucessivo', p1: 10, p2: 10, v: 100, desc: 'Dois aumentos sucessivos de 10% sobre R$ 100,00' },
            { id: 'rp7', label: '−20% e depois −10% em 200', type: 'sucessivo', p1: -20, p2: -10, v: 200, desc: 'Desconto de 20% seguido de desconto de 10% sobre R$ 200,00' }
        ];
        activeCalcState.revPorcPresetIdx = 0;
        activeCalcState.revPorcCustomMode = false;
        activeCalcState.revPorcSetup = {
            type: 'aumento',
            p: '20',
            v: '150'
        };
        activeCalcState.revPorcProblem = null;
        activeCalcState.revPorcInputs = {
            fNum: '',
            fVal: '',
            fFactor: '',
            f1: '',
            f2: '',
            fTotal: '',
            finalVal: ''
        };
        activeCalcState.revPorcStatus = {
            fNum: null,
            fVal: null,
            fFactor: null,
            f1: null,
            f2: null,
            fTotal: null,
            finalVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRevPorc1EmKeydown === 'function') handleRevPorc1EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'juros-simples-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.jurosSimplesPresets = [
            { id: 'js1', label: 'C = 1000, i = 2% a.m., t = 5 m → J e M', target: 'jm', c: '1000', iPct: '2', t: '5', unit: 'meses', desc: 'Capital C = R$ 1.000,00 a 2% a.m. durante 5 meses — Calcule J e M' },
            { id: 'js2', label: 'C = 800, i = 5% a.m., t = 4 m → J e M', target: 'jm', c: '800', iPct: '5', t: '4', unit: 'meses', desc: 'Capital C = R$ 800,00 a 5% a.m. durante 4 meses — Calcule J e M' },
            { id: 'js3', label: 'C = 1500, i = 10% a.a., t = 3 anos → J e M', target: 'jm', c: '1500', iPct: '10', t: '3', unit: 'anos', desc: 'Capital C = R$ 1.500,00 a 10% a.a. durante 3 anos — Calcule J e M' },
            { id: 'js4', label: 'C = 2000, i = 3% a.m., t = 1 ano (12 m)', target: 'jm', c: '2000', iPct: '3', t: '12', unit: 'meses', desc: 'Capital C = R$ 2.000,00 a 3% a.m. por 1 ano (12 meses) — Calcule J e M' },
            { id: 'js5', label: 'C = 500, J = 120, t = 6 m → Taxa i (%)', target: 'i', c: '500', j: '120', t: '6', unit: 'meses', desc: 'Capital C = R$ 500,00 rendeu J = R$ 120,00 em 6 meses — Calcule i (% a.m.)' },
            { id: 'js6', label: 'C = 1200, i = 2,5% a.m., J = 180 → Tempo t', target: 't', c: '1200', iPct: '2,5', j: '180', unit: 'meses', desc: 'Capital C = R$ 1.200,00 a 2,5% a.m. rendeu J = R$ 180,00 — Calcule t (meses)' }
        ];
        activeCalcState.jurosSimplesPresetIdx = 0;
        activeCalcState.jurosSimplesCustomMode = false;
        activeCalcState.jurosSimplesSetup = {
            target: 'jm',
            c: '1000',
            iPct: '2',
            t: '5',
            j: '120'
        };
        activeCalcState.jurosSimplesProblem = null;
        activeCalcState.jurosSimplesInputs = {
            fJ: '',
            fC: '',
            fI: '',
            fT: '',
            step1Out: '',
            finalOut: ''
        };
        activeCalcState.jurosSimplesStatus = {
            fJ: null,
            fC: null,
            fI: null,
            fT: null,
            step1Out: null,
            finalOut: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleJurosSimples1EmKeydown === 'function') handleJurosSimples1EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'juros-comp-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.jurosCompPresets = [
            { id: 'jc1', label: 'C = 1000, i = 10% a.m., t = 2 m', c: '1000', iPct: '10', t: '2', unit: 'meses', desc: 'Capital C = R$ 1.000,00 a 10% a.m. por 2 meses — Calcule M e J' },
            { id: 'jc2', label: 'C = 1000, i = 10% a.m., t = 3 m', c: '1000', iPct: '10', t: '3', unit: 'meses', desc: 'Capital C = R$ 1.000,00 a 10% a.m. por 3 meses — Calcule M e J' },
            { id: 'jc3', label: 'C = 500, i = 20% a.a., t = 2 anos', c: '500', iPct: '20', t: '2', unit: 'anos', desc: 'Capital C = R$ 500,00 a 20% a.a. por 2 anos — Calcule M e J' },
            { id: 'jc4', label: 'C = 2000, i = 5% a.m., t = 2 m', c: '2000', iPct: '5', t: '2', unit: 'meses', desc: 'Capital C = R$ 2.000,00 a 5% a.m. por 2 meses — Calcule M e J' },
            { id: 'jc5', label: 'C = 10000, i = 2% a.m., t = 3 m', c: '10000', iPct: '2', t: '3', unit: 'meses', desc: 'Capital C = R$ 10.000,00 a 2% a.m. por 3 meses — Calcule M e J' },
            { id: 'jc6', label: 'C = 400, i = 50% a.a., t = 3 anos', c: '400', iPct: '50', t: '3', unit: 'anos', desc: 'Capital C = R$ 400,00 a 50% a.a. por 3 anos — Calcule M e J' }
        ];
        activeCalcState.jurosCompPresetIdx = 0;
        activeCalcState.jurosCompCustomMode = false;
        activeCalcState.jurosCompSetup = {
            c: '1000',
            iPct: '10',
            t: '2'
        };
        activeCalcState.jurosCompProblem = null;
        activeCalcState.jurosCompInputs = {
            fC: '',
            fFactor: '',
            fT: '',
            powFactor: '',
            fM: '',
            fJ: ''
        };
        activeCalcState.jurosCompStatus = {
            fC: null,
            fFactor: null,
            fT: null,
            powFactor: null,
            fM: null,
            fJ: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleJurosComp1EmKeydown === 'function') handleJurosComp1EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'ed-fin-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.edFinPresets = [
            { id: 'ef1', label: 'Celular: R$ 1200 (10% desc.) vs 5x R$ 260', price: '1200', discPct: '10', n: '5', instVal: '260', desc: 'Celular de R$ 1.200,00: à vista com 10% de desconto ou em 5x de R$ 260,00' },
            { id: 'ef2', label: 'Notebook: R$ 2500 (8% desc.) vs 10x R$ 280', price: '2500', discPct: '8', n: '10', instVal: '280', desc: 'Notebook de R$ 2.500,00: à vista com 8% de desconto ou em 10x de R$ 280,00' },
            { id: 'ef3', label: 'Tênis: R$ 400 (15% desc.) vs 4x R$ 105', price: '400', discPct: '15', n: '4', instVal: '105', desc: 'Tênis de R$ 400,00: à vista com 15% de desconto ou em 4x de R$ 105,00' },
            { id: 'ef4', label: 'Bicicleta: R$ 800 (5% desc.) vs 4x R$ 215', price: '800', discPct: '5', n: '4', instVal: '215', desc: 'Bicicleta de R$ 800,00: à vista com 5% de desconto ou em 4x de R$ 215,00' },
            { id: 'ef5', label: 'Curso: R$ 600 (0% desc.) vs 3x R$ 200', price: '600', discPct: '0', n: '3', instVal: '200', desc: 'Curso de R$ 600,00: à vista sem desconto (0%) ou em 3x sem juros de R$ 200,00' },
            { id: 'ef6', label: 'TV: R$ 2000 (12% desc.) vs 8x R$ 275', price: '2000', discPct: '12', n: '8', instVal: '275', desc: 'Smart TV de R$ 2.000,00: à vista com 12% de desconto ou em 8x de R$ 275,00' }
        ];
        activeCalcState.edFinPresetIdx = 0;
        activeCalcState.edFinCustomMode = false;
        activeCalcState.edFinSetup = {
            price: '1200',
            discPct: '10',
            n: '5',
            instVal: '260'
        };
        activeCalcState.edFinProblem = null;
        activeCalcState.edFinInputs = {
            discVal: '',
            cashTotal: '',
            instTotal: '',
            diffVal: '',
            bestOption: ''
        };
        activeCalcState.edFinStatus = {
            discVal: null,
            cashTotal: null,
            instTotal: null,
            diffVal: null,
            bestOption: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEdFin1EmKeydown === 'function') handleEdFin1EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'trig-ret-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.trigRetPresets = [
            { id: 'tr1', label: 'Triângulo 3-4-5 (α na base)', co: '3', ca: '4', hyp: '5', anglePos: 'bottom', hideHyp: false, desc: 'Triângulo retângulo (3, 4, 5) com ângulo α na base' },
            { id: 'tr2', label: 'Triângulo 3-4-5 (α no topo)', co: '4', ca: '3', hyp: '5', anglePos: 'top', hideHyp: false, desc: 'Triângulo retângulo (3, 4, 5) com ângulo α no vértice superior' },
            { id: 'tr3', label: 'Triângulo 5-12-13 (α na base)', co: '5', ca: '12', hyp: '13', anglePos: 'bottom', hideHyp: false, desc: 'Triângulo retângulo (5, 12, 13) com ângulo α na base' },
            { id: 'tr4', label: 'Triângulo 8-15-17 (α no topo)', co: '15', ca: '8', hyp: '17', anglePos: 'top', hideHyp: false, desc: 'Triângulo retângulo (8, 15, 17) com ângulo α no topo' },
            { id: 'tr5', label: 'Triângulo 6-8-10 (Simplificar)', co: '6', ca: '8', hyp: '10', anglePos: 'bottom', hideHyp: false, desc: 'Triângulo retângulo (6, 8, 10) — simplifique as razões' },
            { id: 'tr6', label: 'Pitágoras: Catetos 3 e 4 (H = ?)', co: '3', ca: '4', hyp: '5', anglePos: 'bottom', hideHyp: true, desc: 'Catetos 3 e 4: aplique Pitágoras para achar H e as razões' }
        ];
        activeCalcState.trigRetPresetIdx = 0;
        activeCalcState.trigRetCustomMode = false;
        activeCalcState.trigRetSetup = {
            co: '3',
            ca: '4',
            hyp: '5',
            anglePos: 'bottom'
        };
        activeCalcState.trigRetProblem = null;
        activeCalcState.trigRetInputs = {
            inHyp: '',
            inCo: '',
            inCa: '',
            inSin: '',
            inCos: '',
            inTan: ''
        };
        activeCalcState.trigRetStatus = {
            inHyp: null,
            inCo: null,
            inCa: null,
            inSin: null,
            inCos: null,
            inTan: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTrigRet1EmKeydown === 'function') handleTrigRet1EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'ang-notaveis-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.angNotaveisPresets = [
            { id: 'an1', label: '30°: H = 10 → Cat. Oposto (x)', angle: 30, knownSide: 'H', knownVal: '10', targetSide: 'CO', desc: 'Triângulo com α = 30° e Hipotenusa H = 10 — Calcule o Cateto Oposto (x)' },
            { id: 'an2', label: '30°: H = 12 → Cat. Adjacente (x)', angle: 30, knownSide: 'H', knownVal: '12', targetSide: 'CA', desc: 'Triângulo com α = 30° e Hipotenusa H = 12 — Calcule o Cateto Adjacente (x)' },
            { id: 'an3', label: '45°: H = 8 → Cat. Oposto (x)', angle: 45, knownSide: 'H', knownVal: '8', targetSide: 'CO', desc: 'Triângulo com α = 45° e Hipotenusa H = 8 — Calcule o Cateto Oposto (x)' },
            { id: 'an4', label: '45°: CA = 9 → Cat. Oposto (x)', angle: 45, knownSide: 'CA', knownVal: '9', targetSide: 'CO', desc: 'Triângulo com α = 45° e Cateto Adjacente = 9 — Calcule o Cateto Oposto (x)' },
            { id: 'an5', label: '60°: H = 14 → Cat. Adjacente (x)', angle: 60, knownSide: 'H', knownVal: '14', targetSide: 'CA', desc: 'Triângulo com α = 60° e Hipotenusa H = 14 — Calcule o Cateto Adjacente (x)' },
            { id: 'an6', label: '60°: CA = 5 → Cat. Oposto (x)', angle: 60, knownSide: 'CA', knownVal: '5', targetSide: 'CO', desc: 'Triângulo com α = 60° e Cateto Adjacente = 5 — Calcule o Cateto Oposto (x)' },
            { id: 'an7', label: '30°: CO = 4 → Cat. Adjacente (x)', angle: 30, knownSide: 'CO', knownVal: '4', targetSide: 'CA', desc: 'Triângulo com α = 30° e Cateto Oposto = 4 — Calcule o Cateto Adjacente (x)' }
        ];
        activeCalcState.angNotaveisPresetIdx = 0;
        activeCalcState.angNotaveisCustomMode = false;
        activeCalcState.angNotaveisSetup = {
            angle: 30,
            knownSide: 'H',
            knownVal: '12',
            targetSide: 'CA'
        };
        activeCalcState.angNotaveisProblem = null;
        activeCalcState.angNotaveisInputs = {
            ratio: '',
            tableVal: '',
            ansCoef: '',
            ansRad: ''
        };
        activeCalcState.angNotaveisStatus = {
            ratio: null,
            tableVal: null,
            ansCoef: null,
            ansRad: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAngNotaveis1EmKeydown === 'function') handleAngNotaveis1EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'lei-sen-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.leiSenPresets = [
            { id: 'ls1', label: 'α = 45°, β = 30°, L = 6 → x', alpha: 45, beta: 30, sideL: '6', desc: 'Triângulo com ângulos 45° e 30° e lado L = 6 oposto a 30° — Calcule x' },
            { id: 'ls2', label: 'α = 60°, β = 30°, L = 8 → x', alpha: 60, beta: 30, sideL: '8', desc: 'Triângulo com ângulos 60° e 30° e lado L = 8 oposto a 30° — Calcule x' },
            { id: 'ls3', label: 'α = 30°, β = 45°, L = 10 → x', alpha: 30, beta: 45, sideL: '10', desc: 'Triângulo com ângulos 30° e 45° e lado L = 10 oposto a 45° — Calcule x' },
            { id: 'ls4', label: 'α = 30°, β = 60°, L = 12 → x', alpha: 30, beta: 60, sideL: '12', desc: 'Triângulo com ângulos 30° e 60° e lado L = 12 oposto a 60° — Calcule x' },
            { id: 'ls5', label: 'Obtuso: α = 120°, β = 30°, L = 5', alpha: 120, beta: 30, sideL: '5', desc: 'Triângulo obtusângulo: α = 120° (oposto a x) e β = 30° (oposto a L = 5)' },
            { id: 'ls6', label: 'Obtuso: α = 135°, β = 30°, L = 4', alpha: 135, beta: 30, sideL: '4', desc: 'Triângulo obtusângulo: α = 135° (oposto a x) e β = 30° (oposto a L = 4)' },
            { id: 'ls7', label: 'α = 60°, β = 45°, L = 6 → x', alpha: 60, beta: 45, sideL: '6', desc: 'Triângulo com ângulos 60° e 45° e lado L = 6 oposto a 45° — Calcule x' }
        ];
        activeCalcState.leiSenPresetIdx = 0;
        activeCalcState.leiSenCustomMode = false;
        activeCalcState.leiSenSetup = {
            alpha: 45,
            beta: 30,
            sideL: '6'
        };
        activeCalcState.leiSenProblem = null;
        activeCalcState.leiSenInputs = {
            angX: '',
            sideL: '',
            angL: '',
            sinX: '',
            sinL: '',
            ansCoef: '',
            ansRad: ''
        };
        activeCalcState.leiSenStatus = {
            angX: null,
            sideL: null,
            angL: null,
            sinX: null,
            sinL: null,
            ansCoef: null,
            ansRad: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleLeiSen1EmKeydown === 'function') handleLeiSen1EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'lei-cos-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.leiCosPresets = [
            { id: 'lc1', label: 'b = 5, c = 8, α = 60° → x', sideB: '5', sideC: '8', alpha: 60, desc: 'Triângulo com lados 5 e 8 formando α = 60° — Calcule o lado oposto x' },
            { id: 'lc2', label: 'b = 3, c = 8, α = 60° → x', sideB: '3', sideC: '8', alpha: 60, desc: 'Triângulo com lados 3 e 8 formando α = 60° — Calcule o lado oposto x' },
            { id: 'lc3', label: 'Obtuso: b = 3, c = 5, α = 120°', sideB: '3', sideC: '5', alpha: 120, desc: 'Triângulo obtusângulo: lados 3 e 5 formando α = 120° — Calcule x' },
            { id: 'lc4', label: 'b = 4, c = 6, α = 60° → x (Raiz)', sideB: '4', sideC: '6', alpha: 60, desc: 'Triângulo com lados 4 e 6 formando α = 60° — Calcule e simplifique x' },
            { id: 'lc5', label: 'Obtuso: b = 2, c = 6, α = 120°', sideB: '2', sideC: '6', alpha: 120, desc: 'Triângulo obtusângulo: lados 2 e 6 formando α = 120° — Calcule x' },
            { id: 'lc6', label: 'b = 5, c = 7, α = 60° → x', sideB: '5', sideC: '7', alpha: 60, desc: 'Triângulo com lados 5 e 7 formando α = 60° — Calcule o lado oposto x' },
            { id: 'lc7', label: 'Reto: b = 6, c = 8, α = 90° → x', sideB: '6', sideC: '8', alpha: 90, desc: 'Caso particular (α = 90°): lados 6 e 8 — Veja Pitágoras surgir da Lei dos Cossenos' }
        ];
        activeCalcState.leiCosPresetIdx = 0;
        activeCalcState.leiCosCustomMode = false;
        activeCalcState.leiCosSetup = {
            sideB: '5',
            sideC: '8',
            alpha: 60
        };
        activeCalcState.leiCosProblem = null;
        activeCalcState.leiCosInputs = {
            b1: '',
            c1: '',
            b2: '',
            c2: '',
            cosVal: '',
            xSq: '',
            ansCoef: '',
            ansRad: ''
        };
        activeCalcState.leiCosStatus = {
            b1: null,
            c1: null,
            b2: null,
            c2: null,
            cosVal: null,
            xSq: null,
            ansCoef: null,
            ansRad: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleLeiCos1EmKeydown === 'function') handleLeiCos1EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'area-irreg-1em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.areaIrregPresets = [
            { id: 'ai1', label: 'Figura em L (3×6 + 5×2)', shape: 'l-shape', a: 3, b: 6, c: 5, d: 2, desc: 'Polígono em L: decomponha em dois retângulos A₁ e A₂' },
            { id: 'ai2', label: 'Casa: Retângulo + Triângulo', shape: 'house', a: 8, b: 4, c: 3, d: 0, desc: 'Fachada pentagonal: retângulo A₁ (8×4) + telhado triangular A₂ (h = 3)' },
            { id: 'ai3', label: 'Recorte: 10×6 − 4×3', shape: 'cutout', a: 10, b: 6, c: 4, d: 3, desc: 'Chapa retangular (10×6) com recorte retangular (4×3) — Subtraia A₁ − A₂' },
            { id: 'ai4', label: 'Trapézio + Retângulo', shape: 'trap-rect', a: 10, b: 6, c: 3, d: 4, desc: 'Polígono composto: trapézio superior A₁ (B = 10, b = 6, h = 3) + retângulo A₂ (6×4)' },
            { id: 'ai5', label: 'Figura em L (4×7 + 6×3)', shape: 'l-shape', a: 4, b: 7, c: 6, d: 3, desc: 'Polígono em L: decomponha nos retângulos A₁ (4×7) e A₂ (6×3)' },
            { id: 'ai6', label: 'Galpão: Base 12×5 + Teto h=4', shape: 'house', a: 12, b: 5, c: 4, d: 0, desc: 'Galpão composto: retângulo A₁ (12×5) + triângulo A₂ (base 12, h = 4)' },
            { id: 'ai7', label: 'Placa Vazada: 9×8 − 5×4', shape: 'cutout', a: 9, b: 8, c: 5, d: 4, desc: 'Placa maior A₁ (9×8) menos o vazio interno A₂ (5×4)' }
        ];
        activeCalcState.areaIrregPresetIdx = 0;
        activeCalcState.areaIrregCustomMode = false;
        activeCalcState.areaIrregSetup = {
            shape: 'l-shape',
            a: '3',
            b: '6',
            c: '5',
            d: '2'
        };
        activeCalcState.areaIrregProblem = null;
        activeCalcState.areaIrregInputs = {
            area1: '',
            area2: '',
            totalArea: ''
        };
        activeCalcState.areaIrregStatus = {
            area1: null,
            area2: null,
            totalArea: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAreaIrreg1EmKeydown === 'function') handleAreaIrreg1EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'arcos-angulos-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.arcos2EmPresets = [
            { id: 'aa1', label: '60° → Radianos', mode: 'deg2rad', deg: '60', desc: 'Converta o arco de 60° para radianos e identifique o quadrante' },
            { id: 'aa2', label: '150° → Radianos', mode: 'deg2rad', deg: '150', desc: 'Converta o arco de 150° para radianos e identifique o quadrante' },
            { id: 'aa3', label: '225° → Radianos', mode: 'deg2rad', deg: '225', desc: 'Converta o arco de 225° para radianos e identifique o quadrante' },
            { id: 'aa4', label: '300° → Radianos', mode: 'deg2rad', deg: '300', desc: 'Converta o arco de 300° para radianos e identifique o quadrante' },
            { id: 'aa5', label: '2π/3 rad → Graus', mode: 'rad2deg', rNum: '2', rDen: '3', desc: 'Converta o arco de 2π/3 rad para graus e identifique o quadrante' },
            { id: 'aa6', label: '7π/6 rad → Graus', mode: 'rad2deg', rNum: '7', rDen: '6', desc: 'Converta o arco de 7π/6 rad para graus e identifique o quadrante' },
            { id: 'aa7', label: 'Arco: α = π/3 rad, R = 12 → ℓ', mode: 'arc-len', rNum: '1', rDen: '3', radius: '12', desc: 'Circunferência de raio R = 12 e ângulo central α = π/3 rad — Calcule o arco ℓ' }
        ];
        activeCalcState.arcos2EmPresetIdx = 0;
        activeCalcState.arcos2EmCustomMode = false;
        activeCalcState.arcos2EmSetup = {
            mode: 'deg2rad',
            deg: '150',
            rNum: '2',
            rDen: '3',
            radius: '12'
        };
        activeCalcState.arcos2EmProblem = null;
        activeCalcState.arcos2EmInputs = {
            rawNum: '',
            rawDen: '',
            piDeg: '',
            inNum: '',
            inDen: '',
            inR: '',
            finNum: '',
            finDen: '',
            finDeg: '',
            finArc: '',
            quadrant: ''
        };
        activeCalcState.arcos2EmStatus = {
            rawNum: null,
            rawDen: null,
            piDeg: null,
            inNum: null,
            inDen: null,
            inR: null,
            finNum: null,
            finDen: null,
            finDeg: null,
            finArc: null,
            quadrant: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleArcosAngulos2EmKeydown === 'function') handleArcosAngulos2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'ciclo-trig-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.ciclo2EmPresets = [
            { id: 'ct1', label: '750° → 1ª Det. Positiva', mode: 'congruos', deg: '750', desc: 'Arco de 750°: encontre as voltas (k), a 1ª determinação positiva (α₀) e os sinais' },
            { id: 'ct2', label: '855° → 1ª Det. Positiva', mode: 'congruos', deg: '855', desc: 'Arco de 855°: encontre as voltas (k), a 1ª determinação positiva (α₀) e os sinais' },
            { id: 'ct3', label: '1320° → 1ª Det. Positiva', mode: 'congruos', deg: '1320', desc: 'Arco de 1320°: encontre as voltas (k), a 1ª determinação positiva (α₀) e os sinais' },
            { id: 'ct4', label: '−60° → 1ª Det. Positiva', mode: 'congruos', deg: '-60', desc: 'Arco negativo de −60°: encontre a 1ª determinação positiva (α₀) e os sinais' },
            { id: 'ct5', label: '−210° → 1ª Det. Positiva', mode: 'congruos', deg: '-210', desc: 'Arco negativo de −210°: encontre a 1ª determinação positiva (α₀) e os sinais' },
            { id: 'ct6', label: 'Simetria de 30° no Ciclo', mode: 'simetria', baseDeg: '30', targetQ: '3', desc: 'Determine os arcos simétricos de 30° nos 2º, 3º e 4º quadrantes' },
            { id: 'ct7', label: 'Simetria de 45° no Ciclo', mode: 'simetria', baseDeg: '45', targetQ: '2', desc: 'Determine os arcos simétricos de 45° nos 2º, 3º e 4º quadrantes' },
            { id: 'ct8', label: 'Simetria de 60° no Ciclo', mode: 'simetria', baseDeg: '60', targetQ: '4', desc: 'Determine os arcos simétricos de 60° nos 2º, 3º e 4º quadrantes' }
        ];
        activeCalcState.ciclo2EmPresetIdx = 0;
        activeCalcState.ciclo2EmCustomMode = false;
        activeCalcState.ciclo2EmSetup = {
            mode: 'congruos',
            deg: '750',
            baseDeg: '30',
            targetQ: '3'
        };
        activeCalcState.ciclo2EmProblem = null;
        activeCalcState.ciclo2EmInputs = {
            inK: '',
            inAlpha0: '',
            q2: '',
            q3: '',
            q4: '',
            quadrant: '',
            sinSign: '',
            cosSign: ''
        };
        activeCalcState.ciclo2EmStatus = {
            inK: null,
            inAlpha0: null,
            q2: null,
            q3: null,
            q4: null,
            quadrant: null,
            sinSign: null,
            cosSign: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCicloTrig2EmKeydown === 'function') handleCicloTrig2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'razoes-ciclo-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.razoes2EmPresets = [
            { id: 'rc1', label: '120° (2º Q)', deg: 120, desc: 'Arco de 120° (2º Quadrante) — Reduza ao 1º Q e calcule sen, cos e tg' },
            { id: 'rc2', label: '135° (2º Q)', deg: 135, desc: 'Arco de 135° (2º Quadrante) — Reduza ao 1º Q e calcule sen, cos e tg' },
            { id: 'rc3', label: '150° (2º Q)', deg: 150, desc: 'Arco de 150° (2º Quadrante) — Reduza ao 1º Q e calcule sen, cos e tg' },
            { id: 'rc4', label: '210° (3º Q)', deg: 210, desc: 'Arco de 210° (3º Quadrante) — Reduza ao 1º Q e calcule sen, cos e tg' },
            { id: 'rc5', label: '225° (3º Q)', deg: 225, desc: 'Arco de 225° (3º Quadrante) — Reduza ao 1º Q e calcule sen, cos e tg' },
            { id: 'rc6', label: '240° (3º Q)', deg: 240, desc: 'Arco de 240° (3º Quadrante) — Reduza ao 1º Q e calcule sen, cos e tg' },
            { id: 'rc7', label: '300° (4º Q)', deg: 300, desc: 'Arco de 300° (4º Quadrante) — Reduza ao 1º Q e calcule sen, cos e tg' },
            { id: 'rc8', label: '315° (4º Q)', deg: 315, desc: 'Arco de 315° (4º Quadrante) — Reduza ao 1º Q e calcule sen, cos e tg' },
            { id: 'rc9', label: '330° (4º Q)', deg: 330, desc: 'Arco de 330° (4º Quadrante) — Reduza ao 1º Q e calcule sen, cos e tg' },
            { id: 'rc10', label: '270° (Eixo)', deg: 270, desc: 'Arco axial de 270° — Determine sen(270°), cos(270°) e tg(270°)' }
        ];
        activeCalcState.razoes2EmPresetIdx = 0;
        activeCalcState.razoes2EmCustomMode = false;
        activeCalcState.razoes2EmSetup = {
            deg: 120
        };
        activeCalcState.razoes2EmProblem = null;
        activeCalcState.razoes2EmInputs = {
            quadrant: '',
            refAngle: '',
            sinVal: '',
            cosVal: '',
            tanVal: ''
        };
        activeCalcState.razoes2EmStatus = {
            quadrant: null,
            refAngle: null,
            sinVal: null,
            cosVal: null,
            tanVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRazoesCiclo2EmKeydown === 'function') handleRazoesCiclo2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'rel-fund-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.relFund2EmPresets = [
            { id: 'rf1', label: 'sen x = 3/5 (1º Q) → cos x, tg x', given: 'sin', a: 3, b: 4, c: 5, quad: '1', desc: 'Dado sen(x) = 3/5 com x ∈ 1º Quadrante — Calcule cos(x) e tg(x)' },
            { id: 'rf2', label: 'sen x = 3/5 (2º Q) → cos x, tg x', given: 'sin', a: 3, b: 4, c: 5, quad: '2', desc: 'Dado sen(x) = 3/5 com x ∈ 2º Quadrante — Calcule cos(x) e tg(x)' },
            { id: 'rf3', label: 'cos x = −4/5 (3º Q) → sen x, tg x', given: 'cos', a: 4, b: 3, c: 5, quad: '3', desc: 'Dado cos(x) = −4/5 com x ∈ 3º Quadrante — Calcule sen(x) e tg(x)' },
            { id: 'rf4', label: 'cos x = 5/13 (4º Q) → sen x, tg x', given: 'cos', a: 5, b: 12, c: 13, quad: '4', desc: 'Dado cos(x) = 5/13 com x ∈ 4º Quadrante — Calcule sen(x) e tg(x)' },
            { id: 'rf5', label: 'sen x = −12/13 (3º Q) → cos x, tg x', given: 'sin', a: 12, b: 5, c: 13, quad: '3', desc: 'Dado sen(x) = −12/13 com x ∈ 3º Quadrante — Calcule cos(x) e tg(x)' },
            { id: 'rf6', label: 'sen x = 8/17 (2º Q) → cos x, tg x', given: 'sin', a: 8, b: 15, c: 17, quad: '2', desc: 'Dado sen(x) = 8/17 com x ∈ 2º Quadrante — Calcule cos(x) e tg(x)' },
            { id: 'rf7', label: 'cos x = −15/17 (2º Q) → sen x, tg x', given: 'cos', a: 15, b: 8, c: 17, quad: '2', desc: 'Dado cos(x) = −15/17 com x ∈ 2º Quadrante — Calcule sen(x) e tg(x)' }
        ];
        activeCalcState.relFund2EmPresetIdx = 0;
        activeCalcState.relFund2EmCustomMode = false;
        activeCalcState.relFund2EmSetup = {
            given: 'sin',
            triple: '3-4-5',
            quad: '2'
        };
        activeCalcState.relFund2EmProblem = null;
        activeCalcState.relFund2EmInputs = {
            sqKnown: '',
            sqUnknown: '',
            unknownSign: '',
            unknownVal: '',
            tanVal: ''
        };
        activeCalcState.relFund2EmStatus = {
            sqKnown: null,
            sqUnknown: null,
            unknownSign: null,
            unknownVal: null,
            tanVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRelFund2EmKeydown === 'function') handleRelFund2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'red-quad-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.redQuad2EmPresets = [
            { id: 'rq1', label: 'sen(140°) → Reduzir ao 1º Q', func: 'sen', deg: '140', desc: 'Reduza sen(140°) ao 1º Quadrante usando a simetria do 2º Q' },
            { id: 'rq2', label: 'cos(230°) → Reduzir ao 1º Q', func: 'cos', deg: '230', desc: 'Reduza cos(230°) ao 1º Quadrante usando a simetria do 3º Q' },
            { id: 'rq3', label: 'tg(310°) → Reduzir ao 1º Q', func: 'tg', deg: '310', desc: 'Reduza tg(310°) ao 1º Quadrante usando a simetria do 4º Q' },
            { id: 'rq4', label: 'sen(150°) → Reduzir e Calcular', func: 'sen', deg: '150', desc: 'Reduza sen(150°) ao 1º Quadrante e determine o valor exato' },
            { id: 'rq5', label: 'cos(240°) → Reduzir e Calcular', func: 'cos', deg: '240', desc: 'Reduza cos(240°) ao 1º Quadrante e determine o valor exato' },
            { id: 'rq6', label: 'tg(315°) → Reduzir e Calcular', func: 'tg', deg: '315', desc: 'Reduza tg(315°) ao 1º Quadrante e determine o valor exato' },
            { id: 'rq7', label: 'cos(330°) → Reduzir e Calcular', func: 'cos', deg: '330', desc: 'Reduza cos(330°) ao 1º Quadrante e determine o valor exato' }
        ];
        activeCalcState.redQuad2EmPresetIdx = 0;
        activeCalcState.redQuad2EmCustomMode = false;
        activeCalcState.redQuad2EmSetup = {
            func: 'sen',
            deg: '140'
        };
        activeCalcState.redQuad2EmProblem = null;
        activeCalcState.redQuad2EmInputs = {
            quadrant: '',
            refAngle: '',
            redSign: '',
            exactVal: ''
        };
        activeCalcState.redQuad2EmStatus = {
            quadrant: null,
            refAngle: null,
            redSign: null,
            exactVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleRedQuad2EmKeydown === 'function') handleRedQuad2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'identidades-trig-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.ident2EmPresets = [
            {
                id: 'id1',
                label: 'tg(x)·cos(x) = sen(x)',
                lhs: 'tg(x) · cos(x)',
                rhs: 'sen(x)',
                desc: 'Demonstre que tg(x) · cos(x) = sen(x)',
                step1Prompt: 'Reescreva tg(x) em função de sen(x) e cos(x):',
                step1Options: [
                    { id: 'opt1', html: '(sen x / cos x) · cos x' },
                    { id: 'opt2', html: '(cos x / sen x) · cos x' },
                    { id: 'opt3', html: '(1 / cos x) · cos x' },
                    { id: 'opt4', html: '(1 &minus; cos&sup2;x) · cos x' }
                ],
                step1Correct: 'opt1',
                step1Preview: '(sen x / cos x) · cos x',
                step1Hint: 'Lembre-se da razão trigonométrica fundamental: tg(x) = sen(x) / cos(x).',
                step2Prompt: 'Simplifique o fator comum cos(x) para concluir:',
                step2Options: [
                    { id: 's1', html: 'sen(x)' },
                    { id: 's2', html: 'cos(x)' },
                    { id: 's3', html: 'tg(x)' },
                    { id: 's4', html: '1' }
                ],
                step2Correct: 's1',
                step2Hint: 'Dividindo cos(x) no numerador por cos(x) no denominador, resta apenas sen(x).'
            },
            {
                id: 'id2',
                label: '(1 − cos²x)/sen(x) = sen(x)',
                lhs: '(1 − cos²x) / sen(x)',
                rhs: 'sen(x)',
                desc: 'Demonstre que (1 − cos²x) / sen(x) = sen(x)',
                step1Prompt: 'Pela Relação Fundamental (sen²x + cos²x = 1), substitua 1 − cos²x:',
                step1Options: [
                    { id: 'opt1', html: 'sen&sup2;(x) / sen(x)' },
                    { id: 'opt2', html: 'cos&sup2;(x) / sen(x)' },
                    { id: 'opt3', html: '1 / sen(x)' },
                    { id: 'opt4', html: 'tg&sup2;(x) / sen(x)' }
                ],
                step1Correct: 'opt1',
                step1Preview: 'sen²(x) / sen(x)',
                step1Hint: 'Isolando sen²(x) em sen²(x) + cos²(x) = 1, obtemos sen²(x) = 1 − cos²(x).',
                step2Prompt: 'Simplifique a potência sen²(x) ÷ sen(x):',
                step2Options: [
                    { id: 's1', html: 'sen(x)' },
                    { id: 's2', html: 'cossec(x)' },
                    { id: 's3', html: 'cos(x)' },
                    { id: 's4', html: '1' }
                ],
                step2Correct: 's1',
                step2Hint: 'Como sen²(x) = sen(x) · sen(x), ao dividir por sen(x) obtemos sen(x).'
            },
            {
                id: 'id3',
                label: '1 + tg²(x) = sec²(x)',
                lhs: '1 + tg²(x)',
                rhs: 'sec²(x)',
                desc: 'Demonstre a identidade derivada: 1 + tg²(x) = sec²(x)',
                step1Prompt: 'Substitua tg²(x) = sen²(x)/cos²(x) e reduza ao mesmo denominador:',
                step1Options: [
                    { id: 'opt1', html: '(cos&sup2;x + sen&sup2;x) / cos&sup2;x' },
                    { id: 'opt2', html: '(sen&sup2;x &minus; cos&sup2;x) / cos&sup2;x' },
                    { id: 'opt3', html: '(1 + sen&sup2;x) / sen&sup2;x' },
                    { id: 'opt4', html: '1 / (sen&sup2;x · cos&sup2;x)' }
                ],
                step1Correct: 'opt1',
                step1Preview: '(cos²x + sen²x) / cos²x',
                step1Hint: 'Somando 1 + sen²(x)/cos²(x) com denominador cos²(x), obtemos (cos²x + sen²x) / cos²x.',
                step2Prompt: 'Aplique cos²x + sen²x = 1 e identifique 1 / cos²(x):',
                step2Options: [
                    { id: 's1', html: 'sec&sup2;(x)' },
                    { id: 's2', html: 'cossec&sup2;(x)' },
                    { id: 's3', html: 'cotg&sup2;(x)' },
                    { id: 's4', html: '1' }
                ],
                step2Correct: 's1',
                step2Hint: 'Por definição, sec(x) = 1 / cos(x), logo 1 / cos²(x) = sec²(x).'
            },
            {
                id: 'id4',
                label: '1 + cotg²(x) = cossec²(x)',
                lhs: '1 + cotg²(x)',
                rhs: 'cossec²(x)',
                desc: 'Demonstre a identidade derivada: 1 + cotg²(x) = cossec²(x)',
                step1Prompt: 'Substitua cotg²(x) = cos²(x)/sen²(x) e tire o MMC:',
                step1Options: [
                    { id: 'opt1', html: '(sen&sup2;x + cos&sup2;x) / sen&sup2;x' },
                    { id: 'opt2', html: '(sen&sup2;x + cos&sup2;x) / cos&sup2;x' },
                    { id: 'opt3', html: '(1 &minus; cos&sup2;x) / sen&sup2;x' },
                    { id: 'opt4', html: 'cos&sup2;x / sen&sup2;x' }
                ],
                step1Correct: 'opt1',
                step1Preview: '(sen²x + cos²x) / sen²x',
                step1Hint: 'Como cotg(x) = cos(x)/sen(x), somar 1 + cos²(x)/sen²(x) resulta em (sen²x + cos²x) / sen²x.',
                step2Prompt: 'Substitua sen²x + cos²x = 1 e escreva 1 / sen²(x):',
                step2Options: [
                    { id: 's1', html: 'cossec&sup2;(x)' },
                    { id: 's2', html: 'sec&sup2;(x)' },
                    { id: 's3', html: 'tg&sup2;(x)' },
                    { id: 's4', html: 'sen(x)' }
                ],
                step2Correct: 's1',
                step2Hint: 'Por definição, cossec(x) = 1 / sen(x), portanto 1 / sen²(x) = cossec²(x).'
            },
            {
                id: 'id5',
                label: '(sen x + cos x)² − 1 = 2·sen x·cos x',
                lhs: '(sen x + cos x)² − 1',
                rhs: '2·sen(x)·cos(x)',
                desc: 'Demonstre que (sen x + cos x)² − 1 = 2·sen(x)·cos(x)',
                step1Prompt: 'Desenvolva o quadrado da soma (sen x + cos x)²:',
                step1Options: [
                    { id: 'opt1', html: 'sen&sup2;x + 2·sen x·cos x + cos&sup2;x &minus; 1' },
                    { id: 'opt2', html: 'sen&sup2;x + cos&sup2;x &minus; 1' },
                    { id: 'opt3', html: 'sen&sup2;x &minus; 2·sen x·cos x + cos&sup2;x &minus; 1' },
                    { id: 'opt4', html: '2·sen&sup2;x + 2·cos&sup2;x &minus; 1' }
                ],
                step1Correct: 'opt1',
                step1Preview: 'sen²x + 2·sen x·cos x + cos²x − 1',
                step1Hint: 'Use o produto notável (a + b)² = a² + 2ab + b² com a = sen(x) e b = cos(x).',
                step2Prompt: 'Agrupe sen²x + cos²x = 1 e cancele com −1:',
                step2Options: [
                    { id: 's1', html: '2·sen(x)·cos(x)' },
                    { id: 's2', html: 'sen(x)·cos(x)' },
                    { id: 's3', html: '1 + 2·sen(x)·cos(x)' },
                    { id: 's4', html: '0' }
                ],
                step2Correct: 's1',
                step2Hint: 'Substituindo sen²x + cos²x por 1, temos 1 + 2·sen(x)·cos(x) − 1 = 2·sen(x)·cos(x).'
            },
            {
                id: 'id6',
                label: '(1 − sen²x)·sec(x) = cos(x)',
                lhs: '(1 − sen²x) · sec(x)',
                rhs: 'cos(x)',
                desc: 'Demonstre que (1 − sen²x) · sec(x) = cos(x)',
                step1Prompt: 'Substitua 1 − sen²x = cos²x e sec(x) = 1 / cos(x):',
                step1Options: [
                    { id: 'opt1', html: 'cos&sup2;(x) · (1 / cos x)' },
                    { id: 'opt2', html: 'sen&sup2;(x) · (1 / cos x)' },
                    { id: 'opt3', html: 'cos&sup2;(x) · (1 / sen x)' },
                    { id: 'opt4', html: '(1 &minus; cos&sup2;x) · cos(x)' }
                ],
                step1Correct: 'opt1',
                step1Preview: 'cos²(x) · (1 / cos x)',
                step1Hint: 'Da relação fundamental, 1 − sen²(x) = cos²(x); e sec(x) é o inverso de cos(x).',
                step2Prompt: 'Simplifique cos²(x) ÷ cos(x) para concluir:',
                step2Options: [
                    { id: 's1', html: 'cos(x)' },
                    { id: 's2', html: 'sen(x)' },
                    { id: 's3', html: 'sec(x)' },
                    { id: 's4', html: '1' }
                ],
                step2Correct: 's1',
                step2Hint: 'Dividindo cos²(x) por cos(x), obtemos exatamente cos(x).'
            },
            {
                id: 'id7',
                label: 'tg(x) + cotg(x) = sec(x)·cossec(x)',
                lhs: 'tg(x) + cotg(x)',
                rhs: 'sec(x)·cossec(x)',
                desc: 'Demonstre que tg(x) + cotg(x) = sec(x)·cossec(x)',
                step1Prompt: 'Reescreva sen x/cos x + cos x/sen x e tire o MMC:',
                step1Options: [
                    { id: 'opt1', html: '(sen&sup2;x + cos&sup2;x) / (sen x · cos x)' },
                    { id: 'opt2', html: '(sen x + cos x) / (sen x · cos x)' },
                    { id: 'opt3', html: '1 / (sen x + cos x)' },
                    { id: 'opt4', html: '(sen&sup2;x &minus; cos&sup2;x) / (sen x · cos x)' }
                ],
                step1Correct: 'opt1',
                step1Preview: '(sen²x + cos²x) / (sen x · cos x)',
                step1Hint: 'O MMC entre cos(x) e sen(x) é sen(x)·cos(x), gerando sen²(x) + cos²(x) no numerador.',
                step2Prompt: 'Use sen²x + cos²x = 1 e separe (1/cos x) · (1/sen x):',
                step2Options: [
                    { id: 's1', html: 'sec(x)·cossec(x)' },
                    { id: 's2', html: 'tg&sup2;(x)' },
                    { id: 's3', html: '1' },
                    { id: 's4', html: 'sen(x)·cos(x)' }
                ],
                step2Correct: 's1',
                step2Hint: 'Como 1/cos(x) = sec(x) e 1/sen(x) = cossec(x), o produto resulta em sec(x)·cossec(x).'
            }
        ];
        activeCalcState.ident2EmPresetIdx = 0;
        activeCalcState.ident2EmProblem = null;
        activeCalcState.ident2EmInputs = {
            step1Choice: '',
            step2Choice: ''
        };
        activeCalcState.ident2EmStatus = {
            step1Choice: null,
            step2Choice: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleIdentidadesTrig2EmKeydown === 'function') handleIdentidadesTrig2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'func-seno-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.funcSeno2EmPresets = [
            { id: 'fs1', label: 'f(x) = sen(x)', a: 0, b: 1, c: 1, desc: 'Função Seno fundamental: f(x) = sen(x)' },
            { id: 'fs2', label: 'f(x) = 3·sen(x)', a: 0, b: 3, c: 1, desc: 'Amplitude 3: f(x) = 3·sen(x)' },
            { id: 'fs3', label: 'f(x) = 1 + 2·sen(x)', a: 1, b: 2, c: 1, desc: 'Translação vertical: f(x) = 1 + 2·sen(x)' },
            { id: 'fs4', label: 'f(x) = sen(2x)', a: 0, b: 1, c: 2, desc: 'Alteração de período: f(x) = sen(2x)' },
            { id: 'fs5', label: 'f(x) = −2·sen(x)', a: 0, b: -2, c: 1, desc: 'Reflexão no eixo x: f(x) = −2·sen(x)' },
            { id: 'fs6', label: 'f(x) = 2 + 3·sen(4x)', a: 2, b: 3, c: 4, desc: 'Senóide completa: f(x) = 2 + 3·sen(4x)' },
            { id: 'fs7', label: 'f(x) = 4 − sen(2x)', a: 4, b: -1, c: 2, desc: 'Senóide invertida e deslocada: f(x) = 4 − sen(2x)' }
        ];
        activeCalcState.funcSeno2EmPresetIdx = 0;
        activeCalcState.funcSeno2EmCustomMode = false;
        activeCalcState.funcSeno2EmSetup = {
            a: '1',
            b: '2',
            c: '1'
        };
        activeCalcState.funcSeno2EmProblem = null;
        activeCalcState.funcSeno2EmInputs = {
            yMin: '',
            yMax: '',
            pNum: '',
            pDen: '',
            val0: '',
            valQ1: '',
            valQ3: ''
        };
        activeCalcState.funcSeno2EmStatus = {
            yMin: null,
            yMax: null,
            pNum: null,
            pDen: null,
            val0: null,
            valQ1: null,
            valQ3: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFuncSeno2EmKeydown === 'function') handleFuncSeno2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'func-cos-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.funcCos2EmPresets = [
            { id: 'fc1', label: 'f(x) = cos(x)', a: 0, b: 1, c: 1, desc: 'Função Cosseno fundamental: f(x) = cos(x)' },
            { id: 'fc2', label: 'f(x) = 3·cos(x)', a: 0, b: 3, c: 1, desc: 'Amplitude 3: f(x) = 3·cos(x)' },
            { id: 'fc3', label: 'f(x) = 2 + cos(x)', a: 2, b: 1, c: 1, desc: 'Translação vertical: f(x) = 2 + cos(x)' },
            { id: 'fc4', label: 'f(x) = cos(2x)', a: 0, b: 1, c: 2, desc: 'Alteração de período: f(x) = cos(2x)' },
            { id: 'fc5', label: 'f(x) = −2·cos(x)', a: 0, b: -2, c: 1, desc: 'Reflexão no eixo x: f(x) = −2·cos(x)' },
            { id: 'fc6', label: 'f(x) = 1 + 3·cos(4x)', a: 1, b: 3, c: 4, desc: 'Cossenóide completa: f(x) = 1 + 3·cos(4x)' },
            { id: 'fc7', label: 'f(x) = 3 − 2·cos(2x)', a: 3, b: -2, c: 2, desc: 'Cossenóide invertida e deslocada: f(x) = 3 − 2·cos(2x)' }
        ];
        activeCalcState.funcCos2EmPresetIdx = 0;
        activeCalcState.funcCos2EmCustomMode = false;
        activeCalcState.funcCos2EmSetup = {
            a: '2',
            b: '1',
            c: '1'
        };
        activeCalcState.funcCos2EmProblem = null;
        activeCalcState.funcCos2EmInputs = {
            yMin: '',
            yMax: '',
            pNum: '',
            pDen: '',
            val0: '',
            valQ1: '',
            valQ2: ''
        };
        activeCalcState.funcCos2EmStatus = {
            yMin: null,
            yMax: null,
            pNum: null,
            pDen: null,
            val0: null,
            valQ1: null,
            valQ2: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFuncCos2EmKeydown === 'function') handleFuncCos2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'func-tan-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.funcTan2EmPresets = [
            { id: 'ft1', label: 'f(x) = tg(x)', a: 0, b: 1, c: 1, desc: 'Função Tangente fundamental: f(x) = tg(x)' },
            { id: 'ft2', label: 'f(x) = 2·tg(x)', a: 0, b: 2, c: 1, desc: 'Dilatação vertical: f(x) = 2·tg(x)' },
            { id: 'ft3', label: 'f(x) = 1 + tg(x)', a: 1, b: 1, c: 1, desc: 'Translação vertical: f(x) = 1 + tg(x)' },
            { id: 'ft4', label: 'f(x) = tg(2x)', a: 0, b: 1, c: 2, desc: 'Alteração de período e assíntotas: f(x) = tg(2x)' },
            { id: 'ft5', label: 'f(x) = −tg(x)', a: 0, b: -1, c: 1, desc: 'Reflexão no eixo x: f(x) = −tg(x)' },
            { id: 'ft6', label: 'f(x) = 2 + 3·tg(2x)', a: 2, b: 3, c: 2, desc: 'Tangentóide completa: f(x) = 2 + 3·tg(2x)' },
            { id: 'ft7', label: 'f(x) = 3 − 2·tg(3x)', a: 3, b: -2, c: 3, desc: 'Tangentóide invertida: f(x) = 3 − 2·tg(3x)' }
        ];
        activeCalcState.funcTan2EmPresetIdx = 0;
        activeCalcState.funcTan2EmCustomMode = false;
        activeCalcState.funcTan2EmSetup = {
            a: '1',
            b: '2',
            c: '1'
        };
        activeCalcState.funcTan2EmProblem = null;
        activeCalcState.funcTan2EmInputs = {
            pNum: '',
            pDen: '',
            asNum: '',
            asDen: '',
            valNeg: '',
            val0: '',
            valPos: ''
        };
        activeCalcState.funcTan2EmStatus = {
            pNum: null,
            pDen: null,
            asNum: null,
            asDen: null,
            valNeg: null,
            val0: null,
            valPos: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleFuncTan2EmKeydown === 'function') handleFuncTan2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'transf-graf-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.transfGraf2EmPresets = [
            { id: 'tg1', label: 'f(x) = 3·sen(2x)', mode: 'law2trans', fn: 'sen', a: 0, b: 3, c: 2, dNum: 0, dDen: 1, desc: 'Lei → Transformações: f(x) = 3·sen(2x)' },
            { id: 'tg2', label: 'f(x) = 1 + 2·sen(x − π/2)', mode: 'law2trans', fn: 'sen', a: 1, b: 2, c: 1, dNum: -1, dDen: 2, desc: 'Deslocamento vertical e de fase: f(x) = 1 + 2·sen(x − π/2)' },
            { id: 'tg3', label: 'f(x) = 2 − 4·cos(3x)', mode: 'law2trans', fn: 'cos', a: 2, b: -4, c: 3, dNum: 0, dDen: 1, desc: 'Reflexão, amplitude e período: f(x) = 2 − 4·cos(3x)' },
            { id: 'tg4', label: 'f(x) = −1 + 2·cos(2x + π)', mode: 'law2trans', fn: 'cos', a: -1, b: 2, c: 2, dNum: 1, dDen: 1, desc: 'Transformação completa: f(x) = −1 + 2·cos(2x + π)' },
            { id: 'tg5', label: 'Gráfico Seno: [-1, 5] e P = π → Lei', mode: 'graph2law', fn: 'sen', a: 2, b: 3, c: 2, dNum: 0, dDen: 1, desc: 'Gráfico → Lei f(x) = a + b·sen(cx): Im = [−1, 5] e Período P = π' },
            { id: 'tg6', label: 'Gráfico Cosseno Inv.: [0, 4] e P = π/2', mode: 'graph2law', fn: 'cos', a: 2, b: -2, c: 4, dNum: 0, dDen: 1, desc: 'Gráfico → Lei f(x) = a + b·cos(cx): Im = [0, 4], invertida e P = π/2' },
            { id: 'tg7', label: 'Gráfico Seno: [-5, 1] e P = 2π/3 → Lei', mode: 'graph2law', fn: 'sen', a: -2, b: 3, c: 3, dNum: 0, dDen: 1, desc: 'Gráfico → Lei f(x) = a + b·sen(cx): Im = [−5, 1] e Período P = 2π/3' }
        ];
        activeCalcState.transfGraf2EmPresetIdx = 0;
        activeCalcState.transfGraf2EmCustomMode = false;
        activeCalcState.transfGraf2EmSetup = {
            fn: 'sen',
            a: '1',
            b: '2',
            c: '2',
            dNum: '0',
            dDen: '1'
        };
        activeCalcState.transfGraf2EmProblem = null;
        activeCalcState.transfGraf2EmInputs = {
            amp: '',
            vShift: '',
            pNum: '',
            pDen: '',
            phNum: '',
            phDen: '',
            coefA: '',
            coefB: '',
            coefC: ''
        };
        activeCalcState.transfGraf2EmStatus = {
            amp: null,
            vShift: null,
            pNum: null,
            pDen: null,
            phNum: null,
            phDen: null,
            coefA: null,
            coefB: null,
            coefC: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTransfGraf2EmKeydown === 'function') handleTransfGraf2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'sec-csc-cot-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.secCscCot2EmPresets = [
            { id: 'sc1', label: 'sec(60°)', func: 'sec', deg: 60, desc: 'Calcule sec(60°) usando a relação inversa com o cosseno' },
            { id: 'sc2', label: 'sec(30°) → Racionalizar', func: 'sec', deg: 30, desc: 'Calcule sec(30°) e racionalize o denominador' },
            { id: 'sc3', label: 'cossec(45°)', func: 'cossec', deg: 45, desc: 'Calcule cossec(45°) usando a relação inversa com o seno' },
            { id: 'sc4', label: 'cotg(30°)', func: 'cotg', deg: 30, desc: 'Calcule cotg(30°) usando a razão cos(30°) / sen(30°)' },
            { id: 'sc5', label: 'sec(120°) (2º Q)', func: 'sec', deg: 120, desc: 'Arco no 2º Quadrante: calcule sec(120°)' },
            { id: 'sc6', label: 'cossec(210°) (3º Q)', func: 'cossec', deg: 210, desc: 'Arco no 3º Quadrante: calcule cossec(210°)' },
            { id: 'sc7', label: 'cotg(315°) (4º Q)', func: 'cotg', deg: 315, desc: 'Arco no 4º Quadrante: calcule cotg(315°)' },
            { id: 'sc8', label: 'sec(90°) → Existência', func: 'sec', deg: 90, desc: 'Condição de existência: analise sec(90°)' }
        ];
        activeCalcState.secCscCot2EmPresetIdx = 0;
        activeCalcState.secCscCot2EmCustomMode = false;
        activeCalcState.secCscCot2EmSetup = {
            func: 'sec',
            deg: 60
        };
        activeCalcState.secCscCot2EmProblem = null;
        activeCalcState.secCscCot2EmInputs = {
            defRatio: '',
            baseCos: '',
            baseSin: '',
            finalVal: ''
        };
        activeCalcState.secCscCot2EmStatus = {
            defRatio: null,
            baseCos: null,
            baseSin: null,
            finalVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleSecCscCot2EmKeydown === 'function') handleSecCscCot2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'adic-arcos-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.adicArcos2EmPresets = [
            { id: 'aa1', label: 'sen(75°)', func: 'sen', angA: 45, op: '+', angB: 30, desc: 'Calcule o valor exato de sen(75°) por adição de arcos' },
            { id: 'aa2', label: 'cos(75°)', func: 'cos', angA: 45, op: '+', angB: 30, desc: 'Calcule o valor exato de cos(75°) por adição de arcos' },
            { id: 'aa3', label: 'sen(15°)', func: 'sen', angA: 45, op: '-', angB: 30, desc: 'Calcule o valor exato de sen(15°) por diferença de arcos' },
            { id: 'aa4', label: 'cos(15°)', func: 'cos', angA: 60, op: '-', angB: 45, desc: 'Calcule o valor exato de cos(15°) por diferença de arcos' },
            { id: 'aa5', label: 'tg(75°)', func: 'tg', angA: 45, op: '+', angB: 30, desc: 'Calcule o valor exato de tg(75°) por adição de arcos' },
            { id: 'aa6', label: 'tg(15°)', func: 'tg', angA: 45, op: '-', angB: 30, desc: 'Calcule o valor exato de tg(15°) por diferença de arcos' },
            { id: 'aa7', label: 'sen(105°)', func: 'sen', angA: 60, op: '+', angB: 45, desc: 'Calcule o valor exato de sen(105°) por adição de arcos' },
            { id: 'aa8', label: 'cos(105°)', func: 'cos', angA: 60, op: '+', angB: 45, desc: 'Calcule o valor exato de cos(105°) por adição de arcos' }
        ];
        activeCalcState.adicArcos2EmPresetIdx = 0;
        activeCalcState.adicArcos2EmCustomMode = false;
        activeCalcState.adicArcos2EmSetup = {
            func: 'sen',
            angA: 45,
            op: '+',
            angB: 30
        };
        activeCalcState.adicArcos2EmProblem = null;
        activeCalcState.adicArcos2EmInputs = {
            angA: '',
            angB: '',
            formulaChoice: '',
            v1: '',
            v2: '',
            v3: '',
            v4: '',
            finalVal: ''
        };
        activeCalcState.adicArcos2EmStatus = {
            angA: null,
            angB: null,
            formulaChoice: null,
            v1: null,
            v2: null,
            v3: null,
            v4: null,
            finalVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleAdicArcos2EmKeydown === 'function') handleAdicArcos2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'arco-duplo-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.arcoDuplo2EmPresets = [
            { id: 'ad1', label: 'sen x = 3/5 (1º Q) → sen(2x)', type: 'double', func: 'sen', quad: '1', triple: '3-4-5', desc: 'Dado sen(x) = 3/5 com x ∈ 1º Q — Calcule sen(2x)' },
            { id: 'ad2', label: 'sen x = 3/5 (2º Q) → cos(2x)', type: 'double', func: 'cos', quad: '2', triple: '3-4-5', desc: 'Dado sen(x) = 3/5 com x ∈ 2º Q — Calcule cos(2x)' },
            { id: 'ad3', label: 'sen x = −12/13 (3º Q) → sen(2x)', type: 'double', func: 'sen', quad: '3', triple: '12-5-13', desc: 'Dado sen(x) = −12/13 com x ∈ 3º Q — Calcule sen(2x)' },
            { id: 'ad4', label: 'tg x = 2 (1º Q) → tg(2x)', type: 'double', func: 'tg', quad: '1', triple: 'tg-2', desc: 'Dado tg(x) = 2 com x ∈ 1º Q — Calcule tg(2x)' },
            { id: 'ad5', label: 'cos x = 7/25 (1º Q) → sen(x/2)', type: 'half', func: 'sen', quad: '1', triple: '7-24-25', desc: 'Dado cos(x) = 7/25 com 0° < x < 90° — Calcule sen(x/2)' },
            { id: 'ad6', label: 'cos x = −7/25 (3º Q) → cos(x/2)', type: 'half', func: 'cos', quad: '3', triple: '7-24-25', desc: 'Dado cos(x) = −7/25 com 180° < x < 270° — Calcule cos(x/2)' },
            { id: 'ad7', label: 'cos x = 7/25 (4º Q) → tg(x/2)', type: 'half', func: 'tg', quad: '4', triple: '7-24-25', desc: 'Dado cos(x) = 7/25 com 270° < x < 360° — Calcule tg(x/2)' },
            { id: 'ad8', label: 'cos x = 119/169 (4º Q) → cos(x/2)', type: 'half', func: 'cos', quad: '4', triple: '119-120-169', desc: 'Dado cos(x) = 119/169 com 270° < x < 360° — Calcule cos(x/2)' }
        ];
        activeCalcState.arcoDuplo2EmPresetIdx = 0;
        activeCalcState.arcoDuplo2EmCustomMode = false;
        activeCalcState.arcoDuplo2EmSetup = {
            type: 'double',
            func: 'sen',
            quad: '2',
            triple: '3-4-5'
        };
        activeCalcState.arcoDuplo2EmProblem = null;
        activeCalcState.arcoDuplo2EmInputs = {
            formulaChoice: '',
            auxVal: '',
            halfQuad: '',
            halfSign: '',
            radicandVal: '',
            finalVal: ''
        };
        activeCalcState.arcoDuplo2EmStatus = {
            formulaChoice: null,
            auxVal: null,
            halfQuad: null,
            halfSign: null,
            radicandVal: null,
            finalVal: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleArcoDuplo2EmKeydown === 'function') handleArcoDuplo2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'eq-trig-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.eqTrig2EmPresets = [
            { id: 'eq1', label: '2·sen(x) − 1 = 0', func: 'sen', rhsVal: '1/2', desc: 'Resolva 2·sen(x) − 1 = 0 no intervalo [0, 2π[' },
            { id: 'eq2', label: '2·cos(x) − √2 = 0', func: 'cos', rhsVal: 'sqrt2/2', desc: 'Resolva 2·cos(x) − √2 = 0 no intervalo [0, 2π[' },
            { id: 'eq3', label: '2·sen(x) + √3 = 0', func: 'sen', rhsVal: '-sqrt3/2', desc: 'Resolva 2·sen(x) + √3 = 0 no intervalo [0, 2π[' },
            { id: 'eq4', label: '2·cos(x) + 1 = 0', func: 'cos', rhsVal: '-1/2', desc: 'Resolva 2·cos(x) + 1 = 0 no intervalo [0, 2π[' },
            { id: 'eq5', label: '√3·tg(x) − 1 = 0', func: 'tg', rhsVal: 'sqrt3/3', desc: 'Resolva √3·tg(x) − 1 = 0 no intervalo [0, 2π[' },
            { id: 'eq6', label: 'tg(x) + 1 = 0', func: 'tg', rhsVal: '-1', desc: 'Resolva tg(x) + 1 = 0 no intervalo [0, 2π[' },
            { id: 'eq7', label: '2·cos(x) + √3 = 0', func: 'cos', rhsVal: '-sqrt3/2', desc: 'Resolva 2·cos(x) + √3 = 0 no intervalo [0, 2π[' },
            { id: 'eq8', label: 'sen(x) + 1 = 0', func: 'sen', rhsVal: '-1', desc: 'Resolva sen(x) + 1 = 0 no intervalo [0, 2π[' }
        ];
        activeCalcState.eqTrig2EmPresetIdx = 0;
        activeCalcState.eqTrig2EmCustomMode = false;
        activeCalcState.eqTrig2EmSetup = {
            func: 'sen',
            rhsVal: '1/2'
        };
        activeCalcState.eqTrig2EmProblem = null;
        activeCalcState.eqTrig2EmInputs = {
            isoVal: '',
            quads: [],
            root1: '',
            root2: ''
        };
        activeCalcState.eqTrig2EmStatus = {
            isoVal: null,
            quads: null,
            root1: null,
            root2: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEqTrig2EmKeydown === 'function') handleEqTrig2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'ineq-trig-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.ineqTrig2EmPresets = [
            { id: 'iq1', label: '2·sen(x) − 1 > 0', func: 'sen', op: '>', rhsVal: '1/2', desc: 'Resolva 2·sen(x) − 1 > 0 no intervalo [0, 2π[' },
            { id: 'iq2', label: '2·sen(x) − √2 ≥ 0', func: 'sen', op: '>=', rhsVal: 'sqrt2/2', desc: 'Resolva 2·sen(x) − √2 ≥ 0 no intervalo [0, 2π[' },
            { id: 'iq3', label: '2·sen(x) + 1 < 0', func: 'sen', op: '<', rhsVal: '-1/2', desc: 'Resolva 2·sen(x) + 1 < 0 no intervalo [0, 2π[' },
            { id: 'iq4', label: '2·cos(x) − 1 ≥ 0', func: 'cos', op: '>=', rhsVal: '1/2', desc: 'Resolva 2·cos(x) − 1 ≥ 0 no intervalo [0, 2π[' },
            { id: 'iq5', label: '2·cos(x) + 1 ≤ 0', func: 'cos', op: '<=', rhsVal: '-1/2', desc: 'Resolva 2·cos(x) + 1 ≤ 0 no intervalo [0, 2π[' },
            { id: 'iq6', label: '2·cos(x) − √3 < 0', func: 'cos', op: '<', rhsVal: 'sqrt3/2', desc: 'Resolva 2·cos(x) − √3 < 0 no intervalo [0, 2π[' },
            { id: 'iq7', label: '2·sen(x) + √3 ≤ 0', func: 'sen', op: '<=', rhsVal: '-sqrt3/2', desc: 'Resolva 2·sen(x) + √3 ≤ 0 no intervalo [0, 2π[' },
            { id: 'iq8', label: '2·cos(x) + √2 > 0', func: 'cos', op: '>', rhsVal: '-sqrt2/2', desc: 'Resolva 2·cos(x) + √2 > 0 no intervalo [0, 2π[' }
        ];
        activeCalcState.ineqTrig2EmPresetIdx = 0;
        activeCalcState.ineqTrig2EmCustomMode = false;
        activeCalcState.ineqTrig2EmSetup = {
            func: 'sen',
            op: '>',
            rhsVal: '1/2'
        };
        activeCalcState.ineqTrig2EmProblem = null;
        activeCalcState.ineqTrig2EmInputs = {
            isoVal: '',
            root1: '',
            root2: '',
            endType: '',
            solChoice: ''
        };
        activeCalcState.ineqTrig2EmStatus = {
            isoVal: null,
            root1: null,
            root2: null,
            endType: null,
            solChoice: null
        };
        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleIneqTrig2EmKeydown === 'function') handleIneqTrig2EmKeydown(e);
                }, true);
            }
        }, 50);

    } else if (operator === 'conceitos-espacial-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.conceitos2EmPresetIdx = 0;
        activeCalcState.conceitos2EmPresets = [
            {
                id: 'postulado-reta',
                shortTitle: 'Postulado da Reta',
                title: 'Postulado da Reta e Inclusão',
                subtitle: 'Dois pontos distintos determinam uma única reta (r).',
                buildPrompt: 'Clique no ponto B no desenho (ou pressione Enter) para fixar a reta única r e projetar α:',
                builtFeedback: 'Reta r determinada por A e B, e contida no plano α!',
                slots: [
                    { label: 'Ponto A e plano α:', left: 'A', right: 'α', options: ['∈', '∉', '⊂', '⊄'], answer: '∈', hint: 'Ponto é elemento de plano: usa-se pertinência (∈).' },
                    { label: 'Ponto B e plano α:', left: 'B', right: 'α', options: ['∈', '∉', '⊂', '⊄'], answer: '∈', hint: 'O ponto B também pertence ao plano α (∈).' },
                    { label: 'Logo, reta r e plano α:', left: 'r', right: 'α', options: ['∈', '∉', '⊂', '⊄'], answer: '⊂', hint: 'Se dois pontos distintos de r estão em α, então r ⊂ α.' }
                ],
                stampConclusions: [
                    'Postulado da Reta: 2 pontos distintos (A, B) determinam uma única reta r.',
                    'Postulado da Inclusão: A ∈ α e B ∈ α ⇒ r ⊂ α.'
                ]
            },
            {
                id: 'determinacao-plano',
                shortTitle: 'Determinação de Plano',
                title: 'Determinação de Plano (Reta e Ponto)',
                subtitle: 'Uma reta r e um ponto C fora dela determinam um único plano α.',
                buildPrompt: 'Clique no ponto C fora de r (ou pressione Enter) para colapsar os planos no único plano α:',
                builtFeedback: 'Os infinitos planos em torno de r deram lugar ao único plano α!',
                slots: [
                    { label: 'Ponto C em relação à reta r:', left: 'C', right: 'r', options: ['∈', '∉', '⊂', '⊄'], answer: '∉', hint: 'Para determinar um plano, C não pode pertencer a r (C ∉ r).' },
                    { label: 'Reta r em relação ao plano α:', left: 'r', right: 'α', options: ['∈', '∉', '⊂', '⊄'], answer: '⊂', hint: 'Reta é subconjunto de plano: usa-se inclusão (⊂).' },
                    { label: 'Ponto C em relação ao plano α:', left: 'C', right: 'α', options: ['∈', '∉', '⊂', '⊄'], answer: '∈', hint: 'O plano α foi determinado passando por C, logo C ∈ α.' }
                ],
                stampConclusions: [
                    'Determinação de Plano: uma reta r e um ponto C ∉ r determinam um único plano α.',
                    'Equivalente a 3 pontos não colineares (A, B, C).'
                ]
            },
            {
                id: 'reta-secante',
                shortTitle: 'Reta Secante ao Plano',
                title: 'Reta Secante (Furando o Plano)',
                subtitle: 'Uma reta com apenas um ponto comum com α fura o plano.',
                buildPrompt: 'Clique no ponto P ∈ α (ou pressione Enter) para traçar a reta s furando o plano:',
                builtFeedback: 'Reta s traçada por Q e P, perfurando o plano α em P!',
                slots: [
                    { label: 'Ponto Q em relação ao plano α:', left: 'Q', right: 'α', options: ['∈', '∉', '⊂', '⊄'], answer: '∉', hint: 'O ponto Q está fora do plano α (Q ∉ α).' },
                    { label: 'Reta s em relação ao plano α:', left: 's', right: 'α', options: ['∈', '∉', '⊂', '⊄'], answer: '⊄', hint: 'Como Q ∉ α, a reta s não está contida em α (s ⊄ α).' },
                    { label: 'Interseção da reta s com α:', left: 's ∩ α =', right: '', options: ['{P}', '∅', 's', 'α'], answer: '{P}', hint: 'A interseção de reta secante com plano é o conjunto unitário {P}.' }
                ],
                stampConclusions: [
                    'Reta Secante: s e α têm apenas um ponto em comum (s ∩ α = {P}).',
                    'Como Q ∉ α, temos s ⊄ α.'
                ]
            },
            {
                id: 'intersecao-planos',
                shortTitle: 'Interseção de Planos',
                title: 'Postulado da Interseção de Planos',
                subtitle: 'Dois planos distintos secantes interceptam-se segundo uma reta.',
                buildPrompt: 'Clique nos pontos comuns A ou B (ou pressione Enter) para traçar a reta de interseção i:',
                builtFeedback: 'Reta de interseção i = α ∩ β determinada pelos pontos A e B!',
                slots: [
                    { label: 'Reta i em relação ao plano α:', left: 'i', right: 'α', options: ['∈', '∉', '⊂', '⊄'], answer: '⊂', hint: 'A reta comum i está contida em α (i ⊂ α).' },
                    { label: 'Reta i em relação ao plano β:', left: 'i', right: 'β', options: ['∈', '∉', '⊂', '⊄'], answer: '⊂', hint: 'A reta comum i também está contida em β (i ⊂ β).' },
                    { label: 'Interseção entre os planos α e β:', left: 'α ∩ β =', right: '', options: ['i', '{A}', '∅', 'A'], answer: 'i', hint: 'Dois planos secantes nunca se cruzam em um só ponto, mas numa reta i.' }
                ],
                stampConclusions: [
                    'Postulado da Interseção: dois planos distintos com ponto comum (A) têm uma reta comum (i).',
                    'α ∩ β = i, com i ⊂ α e i ⊂ β.'
                ]
            }
        ];
        activeCalcState.conceitos2EmBuilt = false;
        activeCalcState.conceitos2EmSlotIdx = 0;
        activeCalcState.conceitos2EmUserAnswers = ['', '', ''];
        activeCalcState.conceitos2EmSlotStatus = [null, null, null];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleConceitos2EmKeydown === 'function') handleConceitos2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'posicoes-espacial-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.posicoes2EmPresetIdx = 0;
        activeCalcState.posicoes2EmSelectedOpt = 0;
        activeCalcState.posicoes2EmStepAStatus = null;
        activeCalcState.posicoes2EmStepBStatus = null;
        activeCalcState.posicoes2EmFinalStatus = null;
        activeCalcState.posicoes2EmPresets = [
            {
                id: 'reversas-ab-cg',
                shortTitle: 'Retas AB e CG',
                category: 'Reta × Reta',
                el1Label: 'Reta AB (base frontal)',
                el2Label: 'Reta CG (aresta vertical fundo)',
                summaryHint: 'Analise no prisma ABCDEFGH as retas suportes das arestas AB e CG.',
                stepAPrompt: '1. Quantos pontos em comum as retas AB e CG possuem?',
                stepAOptions: ['Nenhum (∅)', '1 ponto', 'Infinitos (coincidentes)'],
                stepAAnswer: 0,
                stepAFeedback: 'AB e CG não se cruzam em nenhum ponto: AB ∩ CG = ∅.',
                stepBPrompt: '2. Existe um único plano que contenha AB e CG ao mesmo tempo?',
                stepBOptions: ['Sim (são coplanares)', 'Não (não são coplanares)'],
                stepBAnswer: 1,
                stepBFeedback: 'AB está na base (ABCD) e CG fura essa base apenas em C ∉ AB: não existe plano comum!',
                finalPrompt: '3. Portanto, qual é a posição relativa entre AB e CG?',
                finalOptions: ['Retas Paralelas Distintas', 'Retas Reversas', 'Retas Concorrentes', 'Retas Coincidentes'],
                finalAnswer: 1,
                finalHint: 'Retas sem pontos em comum e não coplanares são chamadas de retas reversas.',
                notation: 'AB ∩ CG = ∅  (não coplanares)',
                conclusion: 'Retas Reversas: não têm ponto comum e não existe plano que as contenha.'
            },
            {
                id: 'paralelas-ab-hg',
                shortTitle: 'Retas AB e HG',
                category: 'Reta × Reta',
                el1Label: 'Reta AB (base frontal)',
                el2Label: 'Reta HG (topo posterior)',
                summaryHint: 'Observe no prisma ABCDEFGH as retas suportes das arestas opostas AB e HG.',
                stepAPrompt: '1. Quantos pontos em comum as retas AB e HG possuem?',
                stepAOptions: ['Nenhum (∅)', '1 ponto', 'Infinitos (coincidentes)'],
                stepAAnswer: 0,
                stepAFeedback: 'Mesmo prolongadas indefinidamente, AB e HG mantêm distância constante: AB ∩ HG = ∅.',
                stepBPrompt: '2. Existe um único plano que contenha AB e HG ao mesmo tempo?',
                stepBOptions: ['Sim (são coplanares)', 'Não (não são coplanares)'],
                stepBAnswer: 0,
                stepBFeedback: 'Sim! Ambas pertencem ao plano diagonal (ABGH) destacado no interior do prisma.',
                finalPrompt: '3. Portanto, qual é a posição relativa entre AB e HG?',
                finalOptions: ['Retas Reversas', 'Retas Concorrentes', 'Retas Paralelas Distintas', 'Retas Ortogonais'],
                finalAnswer: 2,
                finalHint: 'Como AB e HG são coplanares (plano ABGH) e não têm pontos em comum, são paralelas distintas.',
                notation: 'AB ∥ HG  (coplanares em ABGH)',
                conclusion: 'Retas Paralelas Distintas: são coplanares e têm interseção vazia.'
            },
            {
                id: 'concorrentes-ab-bc',
                shortTitle: 'Retas AB e BC',
                category: 'Reta × Reta',
                el1Label: 'Reta AB (base frontal)',
                el2Label: 'Reta BC (base lateral)',
                summaryHint: 'Observe no prisma ABCDEFGH as retas suportes das arestas AB e BC.',
                stepAPrompt: '1. Quantos pontos em comum as retas AB e BC possuem?',
                stepAOptions: ['Nenhum (∅)', '1 ponto (vértice B)', 'Infinitos (coincidentes)'],
                stepAAnswer: 1,
                stepAFeedback: 'As duas retas se interceptam exclusivamente no vértice B: AB ∩ BC = {B}.',
                stepBPrompt: '2. Duas retas com um único ponto em comum determinam um plano?',
                stepBOptions: ['Sim (coplanares em ABCD)', 'Não (são reversas)'],
                stepBAnswer: 0,
                stepBFeedback: 'Duas retas concorrentes sempre determinam um único plano — neste caso, a base (ABCD).',
                finalPrompt: '3. Qual é a posição relativa entre as retas AB e BC?',
                finalOptions: ['Retas Concorrentes', 'Retas Reversas', 'Retas Paralelas Distintas', 'Retas Coincidentes'],
                finalAnswer: 0,
                finalHint: 'Retas coplanares com exatamente um ponto em comum são concorrentes.',
                notation: 'AB ∩ BC = {B}  (coplanares)',
                conclusion: 'Retas Concorrentes: têm um único ponto em comum e determinam um plano.'
            },
            {
                id: 'reta-plano-paralela',
                shortTitle: 'Reta EF e (ABCD)',
                category: 'Reta × Plano',
                el1Label: 'Reta EF (topo frontal)',
                el2Label: 'Plano (ABCD) (base)',
                summaryHint: 'Compare a reta EF do topo com o plano da base (ABCD).',
                stepAPrompt: '1. Quantos pontos a reta EF tem em comum com o plano (ABCD)?',
                stepAOptions: ['Nenhum (∅)', '1 ponto', 'Infinitos (EF ⊂ ABCD)'],
                stepAAnswer: 0,
                stepAFeedback: 'A reta EF mantém altura constante acima da base: EF ∩ (ABCD) = ∅.',
                stepBPrompt: '2. Qual notação representa corretamente essa relação no espaço?',
                stepBOptions: ['EF ⊂ (ABCD)', 'EF ∥ (ABCD)', 'EF ∩ (ABCD) = {E}'],
                stepBAnswer: 1,
                stepBFeedback: 'Correto! Como EF é paralela à reta AB ⊂ (ABCD) e EF ⊄ (ABCD), temos EF ∥ (ABCD).',
                finalPrompt: '3. Qual é a posição relativa entre a reta EF e o plano (ABCD)?',
                finalOptions: ['Reta Secante ao Plano', 'Reta Contida no Plano', 'Reta Paralela ao Plano', 'Retas Reversas'],
                finalAnswer: 2,
                finalHint: 'Quando a interseção entre reta e plano é vazia, a reta é paralela ao plano.',
                notation: 'EF ∥ (ABCD)  ⇔  EF ∩ (ABCD) = ∅',
                conclusion: 'Reta Paralela ao Plano: não possui nenhum ponto em comum com o plano.'
            },
            {
                id: 'reta-plano-secante',
                shortTitle: 'Reta AE e (ABCD)',
                category: 'Reta × Plano',
                el1Label: 'Reta AE (aresta vertical)',
                el2Label: 'Plano (ABCD) (base)',
                summaryHint: 'Analise a reta vertical AE em relação ao plano da base (ABCD).',
                stepAPrompt: '1. Quantos pontos a reta AE tem em comum com o plano (ABCD)?',
                stepAOptions: ['Nenhum (∅)', '1 ponto (ponto A)', 'Infinitos (AE ⊂ ABCD)'],
                stepAAnswer: 1,
                stepAFeedback: 'A reta AE fura o plano (ABCD) exclusivamente no ponto A.',
                stepBPrompt: '2. Qual é o conjunto interseção AE ∩ (ABCD)?',
                stepBOptions: ['∅', '{A}', 'Reta AB'],
                stepBAnswer: 1,
                stepBFeedback: 'A interseção de uma reta secante com um plano é um conjunto unitário: {A}.',
                finalPrompt: '3. Qual é a posição relativa entre a reta AE e o plano (ABCD)?',
                finalOptions: ['Reta Paralela ao Plano', 'Reta Contida no Plano', 'Reta Secante ao Plano', 'Planos Secantes'],
                finalAnswer: 2,
                finalHint: 'Uma reta que intercepta o plano em apenas um ponto é secante (ou concorrente) ao plano.',
                notation: 'AE ∩ (ABCD) = {A}  e  AE ⊄ (ABCD)',
                conclusion: 'Reta Secante ao Plano: intercepta o plano em um único ponto.'
            },
            {
                id: 'planos-secantes',
                shortTitle: 'Planos (ABFE) e (ABCD)',
                category: 'Plano × Plano',
                el1Label: 'Plano (ABFE) (face frontal)',
                el2Label: 'Plano (ABCD) (base)',
                summaryHint: 'Observe o encontro entre o plano frontal (ABFE) e o plano da base (ABCD).',
                stepAPrompt: '1. Qual é a interseção entre os planos distintos (ABFE) e (ABCD)?',
                stepAOptions: ['Nenhum ponto (∅)', 'Apenas o ponto A', 'Infinitos pontos (a reta AB)'],
                stepAAnswer: 2,
                stepAFeedback: 'Pelo Postulado da Interseção, dois planos distintos com ponto comum cruzam-se numa reta (AB).',
                stepBPrompt: '2. Qual notação expressa a interseção desses dois planos?',
                stepBOptions: ['(ABFE) ∥ (ABCD)', '(ABFE) ∩ (ABCD) = AB', '(ABFE) ∩ (ABCD) = {A, B}'],
                stepBAnswer: 1,
                stepBFeedback: 'Exato! Os planos são ilimitados, logo a interseção é toda a reta suporte AB.',
                finalPrompt: '3. Qual é a posição relativa entre os planos (ABFE) e (ABCD)?',
                finalOptions: ['Planos Paralelos Distintos', 'Planos Coincidentes', 'Planos Secantes', 'Retas Concorrentes'],
                finalAnswer: 2,
                finalHint: 'Dois planos distintos que se interceptam segundo uma reta são planos secantes.',
                notation: '(ABFE) ∩ (ABCD) = AB',
                conclusion: 'Planos Secantes: planos distintos cuja interseção é uma única reta.'
            },
            {
                id: 'planos-paralelos',
                shortTitle: 'Planos (EFGH) e (ABCD)',
                category: 'Plano × Plano',
                el1Label: 'Plano (EFGH) (topo)',
                el2Label: 'Plano (ABCD) (base)',
                summaryHint: 'Compare o plano da face superior (EFGH) com o plano da base (ABCD).',
                stepAPrompt: '1. Quantos pontos os planos (EFGH) e (ABCD) possuem em comum?',
                stepAOptions: ['Nenhum (∅)', '1 ponto', 'Uma reta'],
                stepAAnswer: 0,
                stepAFeedback: 'Os dois planos mantêm distância constante e nunca se encontram: (EFGH) ∩ (ABCD) = ∅.',
                stepBPrompt: '2. Qual relação simbólica descreve esses dois planos?',
                stepBOptions: ['(EFGH) ∥ (ABCD)', '(EFGH) ⊂ (ABCD)', '(EFGH) ∩ (ABCD) = EF'],
                stepBAnswer: 0,
                stepBFeedback: 'Correto! Duas retas concorrentes de (EFGH) são paralelas à base, garantindo (EFGH) ∥ (ABCD).',
                finalPrompt: '3. Qual é a posição relativa entre os planos (EFGH) e (ABCD)?',
                finalOptions: ['Planos Secantes', 'Planos Paralelos Distintos', 'Planos Coincidentes', 'Reta Paralela ao Plano'],
                finalAnswer: 1,
                finalHint: 'Planos sem nenhum ponto em comum são paralelos distintos.',
                notation: '(EFGH) ∥ (ABCD)  ⇔  (EFGH) ∩ (ABCD) = ∅',
                conclusion: 'Planos Paralelos Distintos: não têm ponto em comum.'
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePosicoes2EmKeydown === 'function') handlePosicoes2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'poliedros-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'fVal';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.poliedros2EmPresetIdx = 0;
        activeCalcState.poliedros2EmHighlight = 'faces'; // 'faces', 'edges', 'vertices'
        activeCalcState.poliedros2EmPresets = [
            {
                id: 'prisma-tri',
                shortTitle: 'Prisma Triangular',
                fullName: 'Prisma Triangular Reto',
                facesBreakdown: '2 bases triangulares + 3 faces laterais retangulares',
                sidesFormulaText: '2 × 3 + 3 × 4',
                F: 5,
                twoA: 18,
                A: 9,
                V: 6,
                hintF: 'Some as 2 bases triangulares com as 3 faces laterais retangulares (2 + 3).',
                hintTwoA: 'Cada triângulo tem 3 lados e cada retângulo tem 4: 2×3 + 3×4 = 18.',
                hintA: 'Como cada aresta une 2 faces, divida 2A por 2: 18 ÷ 2 = 9.',
                hintV: 'Conte os 3 vértices da base inferior e os 3 vértices da base superior (3 + 3).'
            },
            {
                id: 'piramide-quad',
                shortTitle: 'Pirâmide Quadrangular',
                fullName: 'Pirâmide Quadrangular',
                facesBreakdown: '1 base quadrada + 4 faces laterais triangulares',
                sidesFormulaText: '1 × 4 + 4 × 3',
                F: 5,
                twoA: 16,
                A: 8,
                V: 5,
                hintF: 'Some 1 base quadrada com as 4 faces triangulares laterais (1 + 4).',
                hintTwoA: '1 quadrado (4 lados) + 4 triângulos (3 lados cada): 4 + 12 = 16.',
                hintA: 'Divida a contagem total de lados das faces por 2: 16 ÷ 2 = 8.',
                hintV: 'Conte os 4 vértices da base mais 1 vértice superior (ápice): 4 + 1.'
            },
            {
                id: 'prisma-hex',
                shortTitle: 'Prisma Hexagonal',
                fullName: 'Prisma Hexagonal',
                facesBreakdown: '2 bases hexagonais + 6 faces laterais retangulares',
                sidesFormulaText: '2 × 6 + 6 × 4',
                F: 8,
                twoA: 36,
                A: 18,
                V: 12,
                hintF: 'Some as 2 bases hexagonais com as 6 faces laterais retangulares (2 + 6).',
                hintTwoA: '2 hexágonos (2×6 = 12) + 6 retângulos (6×4 = 24) = 36.',
                hintA: 'Como cada aresta pertence a 2 faces, divida 36 por 2: 36 ÷ 2 = 18.',
                hintV: 'São 6 vértices na base inferior e 6 vértices na base superior (6 + 6).'
            },
            {
                id: 'tronco-quad',
                shortTitle: 'Tronco de Pirâmide',
                fullName: 'Tronco de Pirâmide Quadrangular',
                facesBreakdown: '2 bases quadradas + 4 faces laterais trapezoidais',
                sidesFormulaText: '2 × 4 + 4 × 4',
                F: 6,
                twoA: 24,
                A: 12,
                V: 8,
                hintF: 'Some a base maior, a base menor e as 4 faces laterais trapezoidais (2 + 4).',
                hintTwoA: 'Todas as 6 faces são quadriláteros (4 lados cada): 6 × 4 = 24.',
                hintA: 'Divida 2A por 2 para eliminar a dupla contagem das arestas: 24 ÷ 2 = 12.',
                hintV: 'Conte os 4 vértices da base inferior e os 4 vértices da base superior (4 + 4).'
            },
            {
                id: 'octaedro',
                shortTitle: 'Octaedro',
                fullName: 'Octaedro (8 Faces Triangulares)',
                facesBreakdown: '8 faces triangulares (4 superiores + 4 inferiores)',
                sidesFormulaText: '8 × 3',
                F: 8,
                twoA: 24,
                A: 12,
                V: 6,
                hintF: 'O prefixo "octa" indica 8 faces triangulares (4 em cima e 4 em baixo).',
                hintTwoA: 'São 8 faces triangulares de 3 lados cada: 8 × 3 = 24.',
                hintA: 'Divida 24 por 2 para obter o total de arestas: 24 ÷ 2 = 12.',
                hintV: 'Conte os 4 vértices do plano central mais os 2 vértices extremos (topo e fundo): 4 + 2.'
            },
            {
                id: 'misto-casa',
                shortTitle: 'Poliedro Misto (9 Faces)',
                fullName: 'Poliedro Convexo Misto (Prisma + Pirâmide)',
                facesBreakdown: '4 faces triangulares + 5 faces quadrangulares',
                sidesFormulaText: '4 × 3 + 5 × 4',
                F: 9,
                twoA: 32,
                A: 16,
                V: 9,
                hintF: 'Some as 4 faces triangulares do topo com as 5 faces quadrangulares (1 base + 4 paredes).',
                hintTwoA: '4 triângulos (4×3 = 12) + 5 quadriláteros (5×4 = 20) = 32.',
                hintA: 'Aplique 2A = 32 ⇒ A = 32 ÷ 2 = 16 arestas.',
                hintV: 'Conte os 4 vértices da base, 4 da cintura intermediária e 1 do topo: 4 + 4 + 1.'
            }
        ];
        activeCalcState.poliedros2EmInputs = {
            fVal: '',
            twoAVal: '',
            aVal: '',
            vVal: ''
        };
        activeCalcState.poliedros2EmStatus = {
            fVal: null,
            twoAVal: null,
            aVal: null,
            vVal: null
        };

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePoliedros2EmKeydown === 'function') handlePoliedros2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'euler-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.euler2EmPresetIdx = 0;
        activeCalcState.euler2EmCustomMode = false;
        activeCalcState.euler2EmCustom = {
            unknown: 'V',
            k1: '12',
            k2: '8'
        };
        activeCalcState.euler2EmProblem = null;
        activeCalcState.euler2EmInputs = {
            fVal: '',
            twoAVal: '',
            aVal: '',
            subV: '',
            subA: '',
            subF: '',
            finalAns: ''
        };
        activeCalcState.euler2EmStatus = {
            fVal: null,
            twoAVal: null,
            aVal: null,
            subV: null,
            subA: null,
            subF: null,
            finalAns: null
        };
        activeCalcState.euler2EmPresets = [
            {
                id: 'find-v',
                shortTitle: 'Achar V (F=8, A=12)',
                statement: 'Um poliedro convexo possui 8 faces e 12 arestas. Determine o número de vértices (V).',
                hasFaceStep: false,
                unknown: 'V',
                V: 6,
                A: 12,
                F: 8
            },
            {
                id: 'find-a',
                shortTitle: 'Achar A (V=10, F=7)',
                statement: 'Um poliedro convexo tem 10 vértices e 7 faces. Calcule o total de arestas (A).',
                hasFaceStep: false,
                unknown: 'A',
                V: 10,
                A: 15,
                F: 7
            },
            {
                id: 'find-f',
                shortTitle: 'Achar F (V=12, A=18)',
                statement: 'Um poliedro convexo possui 12 vértices e 18 arestas. Quantas faces (F) ele tem?',
                hasFaceStep: false,
                unknown: 'F',
                V: 12,
                A: 18,
                F: 8
            },
            {
                id: 'faces-4t-4q',
                shortTitle: '4 Triâng. + 4 Quad.',
                statement: 'Poliedro convexo formado por 4 faces triangulares e 4 quadrangulares. Determine F, A e V.',
                hasFaceStep: true,
                facesDesc: '4 faces triangulares e 4 faces quadrangulares',
                sidesFormulaText: '4 × 3 + 4 × 4',
                twoA: 28,
                unknown: 'V',
                V: 8,
                A: 14,
                F: 8
            },
            {
                id: 'icosaedro-truncado',
                shortTitle: '12 Pentág. + 20 Hexág.',
                statement: 'Poliedro convexo (bola de futebol) com 12 faces pentagonais e 20 hexagonais. Calcule F, A e V.',
                hasFaceStep: true,
                facesDesc: '12 faces pentagonais e 20 faces hexagonais',
                sidesFormulaText: '12 × 5 + 20 × 6',
                twoA: 180,
                unknown: 'V',
                V: 60,
                A: 90,
                F: 32
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleEuler2EmKeydown === 'function') handleEuler2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'platao-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'nVal';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.platao2EmPresetIdx = 0;
        activeCalcState.platao2EmFocusMode = 'face'; // 'face', 'vertex', 'solid'
        activeCalcState.platao2EmInputs = {
            nVal: '',
            kVal: '',
            angleSumVal: '',
            aVal: '',
            fVal: '',
            vVal: ''
        };
        activeCalcState.platao2EmStatus = {
            nVal: null,
            kVal: null,
            angleSumVal: null,
            aVal: null,
            fVal: null,
            vVal: null
        };
        activeCalcState.platao2EmPresets = [
            {
                id: 'tetraedro',
                shortTitle: 'Tetraedro',
                fullName: 'Tetraedro Regular (Poliedro de Platão)',
                faceName: 'Triângulo equilátero',
                n: 3,
                k: 3,
                faceAngle: 60,
                angleSum: 180,
                A: 6,
                F: 4,
                V: 4,
                eulerReducedEq: '2A/3 − A + 2A/3 = 2  ⇒  A/3 = 2',
                hintN: 'Observe a face destacada em azul: é um triângulo (n = 3 lados).',
                hintK: 'Conte as arestas destacadas em verde que partem do vértice superior (k = 3).',
                hintAngle: 'Cada ângulo do triângulo equilátero mede 60°. Com k = 3: 3 × 60° = 180°.',
                hintA: 'De 2A/3 − A + 2A/3 = 2, obtemos A/3 = 2 ⇒ A = 6 arestas.',
                hintF: 'Aplique F = 2A ÷ n = (2 × 6) ÷ 3 = 4 faces.',
                hintV: 'Aplique V = 2A ÷ k = (2 × 6) ÷ 3 = 4 vértices.'
            },
            {
                id: 'hexaedro',
                shortTitle: 'Hexaedro',
                fullName: 'Hexaedro Regular / Cubo (Poliedro de Platão)',
                faceName: 'Quadrado',
                n: 4,
                k: 3,
                faceAngle: 90,
                angleSum: 270,
                A: 12,
                F: 6,
                V: 8,
                eulerReducedEq: '2A/3 − A + 2A/4 = 2  ⇒  A/6 = 2',
                hintN: 'Observe a face frontal destacada em azul: é um quadrado (n = 4 lados).',
                hintK: 'Conte as arestas destacadas em verde que concorrem no vértice (k = 3).',
                hintAngle: 'Cada ângulo interno do quadrado mede 90°. Com k = 3: 3 × 90° = 270°.',
                hintA: 'De 2A/3 − A + A/2 = 2, obtemos A/6 = 2 ⇒ A = 12 arestas.',
                hintF: 'Aplique F = 2A ÷ n = (2 × 12) ÷ 4 = 6 faces.',
                hintV: 'Aplique V = 2A ÷ k = (2 × 12) ÷ 3 = 8 vértices.'
            },
            {
                id: 'octaedro',
                shortTitle: 'Octaedro',
                fullName: 'Octaedro Regular (Poliedro de Platão)',
                faceName: 'Triângulo equilátero',
                n: 3,
                k: 4,
                faceAngle: 60,
                angleSum: 240,
                A: 12,
                F: 8,
                V: 6,
                eulerReducedEq: '2A/4 − A + 2A/3 = 2  ⇒  A/6 = 2',
                hintN: 'Observe a face destacada em azul: é um triângulo (n = 3 lados).',
                hintK: 'Conte as arestas destacadas em verde que partem do vértice superior (k = 4).',
                hintAngle: 'Cada ângulo do triângulo equilátero mede 60°. Com k = 4: 4 × 60° = 240°.',
                hintA: 'De A/2 − A + 2A/3 = 2, obtemos A/6 = 2 ⇒ A = 12 arestas.',
                hintF: 'Aplique F = 2A ÷ n = (2 × 12) ÷ 3 = 8 faces.',
                hintV: 'Aplique V = 2A ÷ k = (2 × 12) ÷ 4 = 6 vértices.'
            },
            {
                id: 'dodecaedro',
                shortTitle: 'Dodecaedro',
                fullName: 'Dodecaedro Regular (Poliedro de Platão)',
                faceName: 'Pentágono regular',
                n: 5,
                k: 3,
                faceAngle: 108,
                angleSum: 324,
                A: 30,
                F: 12,
                V: 20,
                eulerReducedEq: '2A/3 − A + 2A/5 = 2  ⇒  A/15 = 2',
                hintN: 'Observe a face central destacada em azul: é um pentágono (n = 5 lados).',
                hintK: 'Conte as arestas destacadas em verde que partem de cada vértice (k = 3).',
                hintAngle: 'Cada ângulo do pentágono regular mede 108°. Com k = 3: 3 × 108° = 324°.',
                hintA: 'De 2A/3 − A + 2A/5 = 2, obtemos A/15 = 2 ⇒ A = 30 arestas.',
                hintF: 'Aplique F = 2A ÷ n = (2 × 30) ÷ 5 = 12 faces.',
                hintV: 'Aplique V = 2A ÷ k = (2 × 30) ÷ 3 = 20 vértices.'
            },
            {
                id: 'icosaedro',
                shortTitle: 'Icosaedro',
                fullName: 'Icosaedro Regular (Poliedro de Platão)',
                faceName: 'Triângulo equilátero',
                n: 3,
                k: 5,
                faceAngle: 60,
                angleSum: 300,
                A: 30,
                F: 20,
                V: 12,
                eulerReducedEq: '2A/5 − A + 2A/3 = 2  ⇒  A/15 = 2',
                hintN: 'Observe a face central destacada em azul: é um triângulo (n = 3 lados).',
                hintK: 'Conte as arestas destacadas em verde que concorrem no vértice (k = 5).',
                hintAngle: 'Cada ângulo do triângulo equilátero mede 60°. Com k = 5: 5 × 60° = 300°.',
                hintA: 'De 2A/5 − A + 2A/3 = 2, obtemos A/15 = 2 ⇒ A = 30 arestas.',
                hintF: 'Aplique F = 2A ÷ n = (2 × 30) ÷ 3 = 20 faces.',
                hintV: 'Aplique V = 2A ÷ k = (2 × 30) ÷ 5 = 12 vértices.'
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePlatao2EmKeydown === 'function') handlePlatao2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'prismas-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.prismas2EmPresetIdx = 0;
        activeCalcState.prismas2EmViewMode = '3d'; // '3d' ou 'net' (planificação)
        activeCalcState.prismas2EmCustomMode = false;
        activeCalcState.prismas2EmCustom = {
            n: 4,
            a: '6',
            h: '10'
        };
        activeCalcState.prismas2EmProblem = null;
        activeCalcState.prismas2EmCavCutZ = 4; // altura do plano secante em Cavalieri (2, 4 ou 6)
        activeCalcState.prismas2EmInputs = {
            abVal: '',
            alVal: '',
            atIrrVal: '',
            atRatVal: '',
            vVal: '',
            cavS1: '',
            cavS2: '',
            cavRel: '',
            cavVolRel: '',
            cavVolVal: ''
        };
        activeCalcState.prismas2EmStatus = {
            abVal: null,
            alVal: null,
            atIrrVal: null,
            atRatVal: null,
            vVal: null,
            cavS1: null,
            cavS2: null,
            cavRel: null,
            cavVolRel: null,
            cavVolVal: null
        };
        activeCalcState.prismas2EmPresets = [
            {
                id: 'tri-4-10',
                mode: 'prism',
                shortTitle: 'Triangular (a=4, h=10)',
                fullName: 'Prisma Triangular Regular',
                n: 3,
                a: 4,
                h: 10
            },
            {
                id: 'quad-5-8',
                mode: 'prism',
                shortTitle: 'Quadrangular (a=5, h=8)',
                fullName: 'Prisma Quadrangular Regular',
                n: 4,
                a: 5,
                h: 8
            },
            {
                id: 'hex-2-6',
                mode: 'prism',
                shortTitle: 'Hexagonal (a=2, h=6)',
                fullName: 'Prisma Hexagonal Regular',
                n: 6,
                a: 2,
                h: 6
            },
            {
                id: 'hex-4-5',
                mode: 'prism',
                shortTitle: 'Hexagonal (a=4, h=5)',
                fullName: 'Prisma Hexagonal Regular',
                n: 6,
                a: 4,
                h: 5
            },
            {
                id: 'cavalieri',
                mode: 'cavalieri',
                shortTitle: 'Princípio de Cavalieri',
                fullName: 'Princípio de Cavalieri (Prisma Reto × Oblíquo)',
                baseArea: 18,
                height: 7,
                volume: 126
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePrismas2EmKeydown === 'function') handlePrismas2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'cubo-paralelepipedo-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.cubo2EmPresetIdx = 0;
        activeCalcState.cubo2EmShowDiagonals = true;
        activeCalcState.cubo2EmCustomMode = false;
        activeCalcState.cubo2EmCustom = {
            kind: 'paralelepipedo', // 'cubo' ou 'paralelepipedo'
            a: '6',
            b: '8',
            c: '24'
        };
        activeCalcState.cubo2EmProblem = null;
        activeCalcState.cubo2EmInputs = {
            dbVal: '',
            dVal: '',
            atVal: '',
            vVal: ''
        };
        activeCalcState.cubo2EmStatus = {
            dbVal: null,
            dVal: null,
            atVal: null,
            vVal: null
        };
        activeCalcState.cubo2EmPresets = [
            {
                id: 'cubo-4',
                shortTitle: 'Cubo (a = 4)',
                kind: 'cubo',
                a: 4,
                b: 4,
                c: 4
            },
            {
                id: 'cubo-5',
                shortTitle: 'Cubo (a = 5)',
                kind: 'cubo',
                a: 5,
                b: 5,
                c: 5
            },
            {
                id: 'para-3-4-12',
                shortTitle: 'Paralelep. (3, 4, 12)',
                kind: 'paralelepipedo',
                a: 3,
                b: 4,
                c: 12
            },
            {
                id: 'para-2-3-6',
                shortTitle: 'Paralelep. (2, 3, 6)',
                kind: 'paralelepipedo',
                a: 2,
                b: 3,
                c: 6
            },
            {
                id: 'para-2-4-4',
                shortTitle: 'Paralelep. (2, 4, 4)',
                kind: 'paralelepipedo',
                a: 2,
                b: 4,
                c: 4
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleCuboParalelepipedo2EmKeydown === 'function') handleCuboParalelepipedo2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'piramides-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.piramides2EmPresetIdx = 0;
        activeCalcState.piramides2EmViewMode = '3d'; // '3d' (triângulo h, m, g) ou 'net' (planificação)
        activeCalcState.piramides2EmCustomMode = false;
        activeCalcState.piramides2EmCustom = {
            n: 4,
            a: '8',
            h: '3'
        };
        activeCalcState.piramides2EmProblem = null;
        activeCalcState.piramides2EmInputs = {
            mVal: '',
            gVal: '',
            abVal: '',
            alVal: '',
            atIrrVal: '',
            atRatVal: '',
            vVal: ''
        };
        activeCalcState.piramides2EmStatus = {
            mVal: null,
            gVal: null,
            abVal: null,
            alVal: null,
            atIrrVal: null,
            atRatVal: null,
            vVal: null
        };
        activeCalcState.piramides2EmPresets = [
            {
                id: 'quad-6-4',
                shortTitle: 'Quadrangular (a=6, h=4)',
                n: 4,
                a: 6,
                h: 4
            },
            {
                id: 'quad-10-12',
                shortTitle: 'Quadrangular (a=10, h=12)',
                n: 4,
                a: 10,
                h: 12
            },
            {
                id: 'quad-16-6',
                shortTitle: 'Quadrangular (a=16, h=6)',
                n: 4,
                a: 16,
                h: 6
            },
            {
                id: 'tri-12-2',
                shortTitle: 'Triangular (a=12, h=2)',
                n: 3,
                a: 12,
                h: 2
            },
            {
                id: 'hex-4-2',
                shortTitle: 'Hexagonal (a=4, h=2)',
                n: 6,
                a: 4,
                h: 2
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handlePiramides2EmKeydown === 'function') handlePiramides2EmKeydown(e);
                }, true);
            }
        }, 50);
    } else if (operator === 'tronco-piramide-2em') {
        activeCalcState.phase = 1;
        activeCalcState.activePart = 'preset';
        activeCalcState.validated = false;
        activeCalcState.errorMsg = '';
        activeCalcState.tronco2EmPresetIdx = 0;
        activeCalcState.tronco2EmViewMode = '3d'; // '3d' (trapézio retângulo h, M-m, g) ou 'net' (planificação)
        activeCalcState.tronco2EmCustomMode = false;
        activeCalcState.tronco2EmCustom = {
            n: 4,
            A: '12',
            a: '6',
            h: '4'
        };
        activeCalcState.tronco2EmProblem = null;
        activeCalcState.tronco2EmInputs = {
            diffMVal: '',
            gVal: '',
            aBigVal: '',
            aSmallVal: '',
            alVal: '',
            atIrrVal: '',
            atRatVal: '',
            vVal: ''
        };
        activeCalcState.tronco2EmStatus = {
            diffMVal: null,
            gVal: null,
            aBigVal: null,
            aSmallVal: null,
            alVal: null,
            atIrrVal: null,
            atRatVal: null,
            vVal: null
        };
        activeCalcState.tronco2EmPresets = [
            {
                id: 'quad-10-4-4',
                shortTitle: 'Quad. (A=10, a=4, h=4)',
                n: 4,
                A: 10,
                a: 4,
                h: 4
            },
            {
                id: 'quad-16-6-12',
                shortTitle: 'Quad. (A=16, a=6, h=12)',
                n: 4,
                A: 16,
                a: 6,
                h: 12
            },
            {
                id: 'quad-18-2-6',
                shortTitle: 'Quad. (A=18, a=2, h=6)',
                n: 4,
                A: 18,
                a: 2,
                h: 6
            },
            {
                id: 'tri-18-6-2',
                shortTitle: 'Triang. (A=18, a=6, h=2)',
                n: 3,
                A: 18,
                a: 6,
                h: 2
            },
            {
                id: 'hex-6-2-2',
                shortTitle: 'Hexag. (A=6, a=2, h=2)',
                n: 6,
                A: 6,
                a: 2,
                h: 2
            }
        ];

        setTimeout(() => {
            if (activeCalcState && activeCalcState.el) {
                activeCalcState.el.addEventListener('keydown', (e) => {
                    e.stopImmediatePropagation();
                    if (typeof handleTroncoPiramide2EmKeydown === 'function') handleTroncoPiramide2EmKeydown(e);
                }, true);
            }
        }, 50);

    } else {
        activeCalcState.topVal = '';
        activeCalcState.bottomVal = '';
        activeCalcState.resultVal = ''; 
        activeCalcState.activeRow = 'top'; 
        activeCalcState.borrows = {}; 
        if (operator === '*') activeCalcState.partials = [];
    }

    spawnCalcOverlay();
}

function spawnCalcOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'math-calc-overlay';
    overlay.tabIndex = 0; 
    const x = workspace.clientWidth / 2;
    const y = workspace.clientHeight / 2;
    overlay.style.left = `${x}px`;
    overlay.style.top = `${y}px`;
    overlay.style.color = colorPicker.value;

    activeCalcState.el = overlay;
    
    // NOVO: Guarda o "cérebro" do cálculo dentro do próprio elemento visual
    overlay.calcStateData = activeCalcState; 
    
    overlaysContainer.appendChild(overlay);
    overlay.addEventListener('keydown', handleCalcKeydown);
    
    overlay.addEventListener('mousedown', (e) => {
        // NOVO: Lógica de REATIVAÇÃO GLOBAL! 
        // Se clicar com a Mãozinha num cálculo que estava adormecido, ele acorda!
        if (currentTool === 'hand') {
            if (activeCalcState !== overlay.calcStateData) {
                if (activeCalcState) finalizeCalc(); // Guarda o anterior
                activeCalcState = overlay.calcStateData; // Carrega os dados deste
                overlay.focus();
                updateCalcOverlay(); // Dá um refresh visual
            }
        }

        // Se o cálculo clicado não for o ativo, ignora o resto
        if (activeCalcState !== overlay.calcStateData) return;

        // Se clicou na caixa da fase 1 do sistema decimal, garante o foco
        if (activeCalcState.operator === 'decimal' && activeCalcState.phase === 1) {
            overlay.focus();
            return;
        }

        const partEl = e.target.closest('[data-part]');
        if (partEl) {
            let changed = false;
            if (activeCalcState.operator === '/') {
                if (activeCalcState.activePart !== partEl.dataset.part) {
                    activeCalcState.activePart = partEl.dataset.part;
                    changed = true;
                }
           } else if (['^', '√', 'multiples', 'divisors', 'divisibility', 'primes', 'mmc', 'mdc', 'roman', 'decimal', 'equiv', 'frac-add-sub', 'numero-misto', 'frac-mult-div', 'reta-decimal'].includes(activeCalcState.operator)) {
                if (activeCalcState.activePart !== partEl.dataset.part) {
                    if (['multiples', 'divisors', 'divisibility', 'primes', 'mmc', 'mdc', 'roman', 'decimal'].includes(activeCalcState.operator) && activeCalcState.phase === 1) return;
                    activeCalcState.activePart = partEl.dataset.part;
                    changed = true;
                }
            } else {
                if (activeCalcState.activeRow !== partEl.dataset.part) {
                    activeCalcState.activeRow = partEl.dataset.part;
                    changed = true;
                }
            }
            if (changed) updateCalcOverlay();
        }
    });

    overlay.addEventListener('dblclick', (e) => {
        if (activeCalcState !== overlay.calcStateData) return; // Proteção extra
        
        const container = e.target.closest('.math-digit-container');
        if (!container) return;
        
        const digitEl = container.querySelector('.math-digit');
        if (!digitEl) return;
        
        if (activeCalcState.operator === '-') {
            const row = container.closest('.top-row');
            if (row) {
                const idx = parseInt(digitEl.dataset.index);
                const canBorrow = parseInt(activeCalcState.topVal[idx]) > 0 || activeCalcState.borrows[idx - 1];
                if (idx < activeCalcState.topVal.length - 1 && canBorrow) {
                    activeCalcState.borrows[idx] = true;
                    updateCalcOverlay();
                }
            }
        }
        else if (activeCalcState.operator === '/') {
            const borrowTarget = digitEl.dataset.borrowTarget;
            if (borrowTarget !== undefined) {
                const stepIndex = parseInt(borrowTarget);
                if (!activeCalcState.steps[stepIndex]) return;
                
                const charIndex = parseInt(digitEl.dataset.index);
                const stepTargetStr = stepIndex === 0 ? activeCalcState.dividend : activeCalcState.steps[stepIndex-1].rem;
                
                const borrowsObj = activeCalcState.steps[stepIndex].borrows || {};
                const canBorrow = parseInt(stepTargetStr[charIndex]) > 0 || borrowsObj[charIndex - 1];
                
                if (charIndex < stepTargetStr.length - 1 && canBorrow) {
                    if (!activeCalcState.steps[stepIndex].borrows) activeCalcState.steps[stepIndex].borrows = {};
                    activeCalcState.steps[stepIndex].borrows[charIndex] = true;
                    updateCalcOverlay();
                }
            }
        }
    });

    updateCalcOverlay(); 
    overlay.focus();
}

function updateCalcOverlay() {
    if (!activeCalcState || !activeCalcState.el) return;
    
    // Roteamento 6º Ano e ferramentas genéricas
    if (activeCalcState.operator === '/') { if (typeof renderDivOverlay === 'function') renderDivOverlay(); }
    else if (activeCalcState.operator === '*') renderMulOverlay();
    else if (activeCalcState.operator === '^') renderPowOverlay();
    else if (activeCalcState.operator === '√') renderRootOverlay();
    else if (activeCalcState.operator === 'multiples') renderMultiplesOverlay();
    else if (activeCalcState.operator === 'divisors') renderDivisorsOverlay();
    else if (activeCalcState.operator === 'divisibility') renderDivisibilityOverlay();
    else if (activeCalcState.operator === 'primes') renderPrimesOverlay();
    else if (activeCalcState.operator === 'mmc') renderMmcOverlay();
    else if (activeCalcState.operator === 'mdc') renderMdcOverlay(); 
    else if (activeCalcState.operator === 'roman') renderRomanOverlay();
    else if (activeCalcState.operator === 'decimal') renderDecimalOverlay();
    else if (activeCalcState.operator === 'graf-coluna') renderGrafColunaOverlay();
    else if (activeCalcState.operator === 'graf-segmento') renderGrafSegmentoOverlay();
    else if (activeCalcState.operator === 'arredondamento') renderArredondamentoOverlay();
    else if (activeCalcState.operator === 'monomios-8ano') { if (typeof renderMonomios8AnoOverlay === 'function') renderMonomios8AnoOverlay(); }
    else if (activeCalcState.operator === 'polinomios-8ano') { if (typeof renderPolinomios8AnoOverlay === 'function') renderPolinomios8AnoOverlay(); }
    else if (activeCalcState.operator === 'eq1grau-8ano') { if (typeof renderEq1Grau8AnoOverlay === 'function') renderEq1Grau8AnoOverlay(); }
    else if (activeCalcState.operator === 'eq-frac-8ano') { if (typeof renderEqFrac8AnoOverlay === 'function') renderEqFrac8AnoOverlay(); }
    else if (activeCalcState.operator === 'eq2-incog-8ano') { if (typeof renderEq2Incog8AnoOverlay === 'function') renderEq2Incog8AnoOverlay(); }
    else if (activeCalcState.operator === 'sistemas-8ano') { if (typeof renderSistemas8AnoOverlay === 'function') renderSistemas8AnoOverlay(); }
    else if (activeCalcState.operator === 'eq2grau-8ano') { if (typeof renderEq2Grau8AnoOverlay === 'function') renderEq2Grau8AnoOverlay(); }
    else if (activeCalcState.operator === 'poligonos-8ano') { if (typeof renderPoligonos8AnoOverlay === 'function') renderPoligonos8AnoOverlay(); }
    else if (activeCalcState.operator === 'ang-int-ext-8ano') { if (typeof renderAngIntExt8AnoOverlay === 'function') renderAngIntExt8AnoOverlay(); }
    else if (activeCalcState.operator === 'quadrilateros-8ano') { if (typeof renderQuadrilateros8AnoOverlay === 'function') renderQuadrilateros8AnoOverlay(); }
    else if (activeCalcState.operator === 'transf-8ano') { if (typeof window.renderTransf8AnoOverlay === 'function') { window.renderTransf8AnoOverlay(); } else if (typeof renderTransf8AnoOverlay === 'function') { renderTransf8AnoOverlay(); } }
    else if (activeCalcState.operator === 'contagem-8ano') { if (typeof window.renderContagem8AnoOverlay === 'function') { window.renderContagem8AnoOverlay(); } else if (typeof renderContagem8AnoOverlay === 'function') { renderContagem8AnoOverlay(); } }
    else if (activeCalcState.operator === 'probabilidade-8ano') { if (typeof window.renderProbabilidade8AnoOverlay === 'function') { window.renderProbabilidade8AnoOverlay(); } else if (typeof renderProbabilidade8AnoOverlay === 'function') { renderProbabilidade8AnoOverlay(); } }
    else if (activeCalcState.operator === 'estatistica-8ano') { if (typeof window.renderEstatistica8AnoOverlay === 'function') { window.renderEstatistica8AnoOverlay(); } else if (typeof renderEstatistica8AnoOverlay === 'function') { renderEstatistica8AnoOverlay(); } }
    else if (activeCalcState.operator === 'medidas-8ano') { if (typeof window.renderMedidas8AnoOverlay === 'function') { window.renderMedidas8AnoOverlay(); } else if (typeof renderMedidas8AnoOverlay === 'function') { renderMedidas8AnoOverlay(); } }
    else if (activeCalcState.operator === 'areaplanas-8ano') { if (typeof window.renderAreaPlanas8AnoOverlay === 'function') { window.renderAreaPlanas8AnoOverlay(); } else if (typeof renderAreaPlanas8AnoOverlay === 'function') { renderAreaPlanas8AnoOverlay(); } }
    else if (activeCalcState.operator === 'expr-algebricas-8ano') { if (typeof renderExprAlgebricas8AnoOverlay === 'function') renderExprAlgebricas8AnoOverlay(); }
    else if (activeCalcState.operator === 'regra3-simples-8ano') { if (typeof renderRegra3Simples8AnoOverlay === 'function') renderRegra3Simples8AnoOverlay(); }
    else if (activeCalcState.operator === 'regra3-comp-8ano') { if (typeof renderRegra3Comp8AnoOverlay === 'function') renderRegra3Comp8AnoOverlay(); }
    else if (activeCalcState.operator === 'razoes-esp-8ano') { if (typeof renderRazoesEsp8AnoOverlay === 'function') renderRazoesEsp8AnoOverlay(); }
    else if (activeCalcState.operator === 'grandezas-8ano') { if (typeof renderGrandezas8AnoOverlay === 'function') renderGrandezas8AnoOverlay(); }
    else if (activeCalcState.operator === 'capacidade-8ano') { if (typeof renderCapacidade8AnoOverlay === 'function') renderCapacidade8AnoOverlay(); }
    else if (activeCalcState.operator === 'volume-8ano') { if (typeof renderVolume8AnoOverlay === 'function') renderVolume8AnoOverlay(); }
    else if (activeCalcState.operator === 'expressao') renderExpressaoOverlay();
    else if (activeCalcState.operator === 'geo-basica') renderGeoBasicaOverlay();
    else if (activeCalcState.operator === 'solidos-3d') renderSolidos3DOverlay();
    else if (activeCalcState.operator === 'fracao') renderFracaoOverlay();
    else if (activeCalcState.operator === 'equiv') renderEquivOverlay();
    else if (activeCalcState.operator === 'frac-add-sub') renderFracAddSubOverlay();
    else if (activeCalcState.operator === 'numero-misto') renderMistoOverlay();
    else if (activeCalcState.operator === 'frac-mult-div') renderFracMultDivOverlay();
    else if (activeCalcState.operator === 'reta-decimal') renderRetaDecimalOverlay();
    else if (activeCalcState.operator === 'porcentagem') renderPorcentagemOverlay();
    else if (activeCalcState.operator === 'angulos') renderAngulosOverlay();
    else if (activeCalcState.operator === 'retas-pos') renderRetasPosOverlay();
    else if (activeCalcState.operator === 'poligonos-triang') renderPoligonosTriangOverlay();
    else if (activeCalcState.operator === 'cartesiano') renderCartesianoOverlay();
    else if (activeCalcState.operator === 'perimetro') renderPerimetroOverlay();
    else if (activeCalcState.operator === 'area-superficie') renderAreaSuperficieOverlay();
    else if (activeCalcState.operator === 'massa-conversao' || activeCalcState.operator === 'capacidade-conversao') renderMassaConversaoOverlay();
    else if (activeCalcState.operator === 'tempo-temp') renderTempoTempOverlay();
    else if (activeCalcState.operator === 'volume') renderVolumeOverlay();
    
    // Roteamento 7º Ano
    else if (activeCalcState.operator === 'sequencias-7ano') { if (typeof renderSeq7AnoOverlay === 'function') renderSeq7AnoOverlay(); }
    else if (activeCalcState.operator === 'divisores-7ano') { if (typeof renderDivisores7AnoOverlay === 'function') renderDivisores7AnoOverlay(); }
    else if (activeCalcState.operator === 'criterios-7ano') { if (typeof renderCriterios7AnoOverlay === 'function') renderCriterios7AnoOverlay(); }
    else if (activeCalcState.operator === 'multiplos-7ano') { if (typeof renderMultiplos7AnoOverlay === 'function') renderMultiplos7AnoOverlay(); }
    else if (activeCalcState.operator === 'primes-7ano') { if (typeof renderPrimes7AnoOverlay === 'function') renderPrimes7AnoOverlay(); }
    else if (activeCalcState.operator === 'fatoracao-7ano') { if (typeof renderFatoracao7AnoOverlay === 'function') renderFatoracao7AnoOverlay(); }
    else if (activeCalcState.operator === 'mdc-7ano') { if (typeof renderMdc7AnoOverlay === 'function') renderMdc7AnoOverlay(); }
    else if (activeCalcState.operator === 'mmc-7ano') { if (typeof renderMmc7AnoOverlay === 'function') renderMmc7AnoOverlay(); }
    else if (activeCalcState.operator === 'reta-z-7ano') { if (typeof renderRetaZ7AnoOverlay === 'function') renderRetaZ7AnoOverlay(); }
    else if (activeCalcState.operator === 'modulo-7ano') { if (typeof renderModulo7AnoOverlay === 'function') renderModulo7AnoOverlay(); }
    else if (activeCalcState.operator === 'algebrica-7ano') { if (typeof renderAlgebrica7AnoOverlay === 'function') renderAlgebrica7AnoOverlay(); }
    else if (activeCalcState.operator === 'potencia-z-7ano') { if (typeof renderPotenciaZ7AnoOverlay === 'function') renderPotenciaZ7AnoOverlay(); }
    else if (activeCalcState.operator === 'raiz-z-7ano') { if (typeof renderRaizZ7AnoOverlay === 'function') renderRaizZ7AnoOverlay(); }
    else if (activeCalcState.operator === 'simetria-7ano') { if (typeof renderSimetria7AnoOverlay === 'function') renderSimetria7AnoOverlay(); }
    else if (activeCalcState.operator === 'ampliacao-7ano') { if (typeof renderAmpliacao7AnoOverlay === 'function') renderAmpliacao7AnoOverlay(); }
    else if (activeCalcState.operator === 'cartesiano-7ano') { if (typeof renderCartesiano7AnoOverlay === 'function') renderCartesiano7AnoOverlay(); }
    else if (activeCalcState.operator === 'conceitos-reta-7ano') { if (typeof renderConceitosReta7AnoOverlay === 'function') renderConceitosReta7AnoOverlay(); }
    else if (activeCalcState.operator === 'adicao-racionais-7ano') { if (typeof renderAdicaoRacionais7AnoOverlay === 'function') renderAdicaoRacionais7AnoOverlay(); }
    else if (activeCalcState.operator === 'mult-div-racionais-7ano') { if (typeof renderMultDivRacionais7AnoOverlay === 'function') renderMultDivRacionais7AnoOverlay(); }
    else if (activeCalcState.operator === 'pot-raiz-racionais-7ano') { if (typeof renderPotRaizRacionais7AnoOverlay === 'function') renderPotRaizRacionais7AnoOverlay(); }
    else if (activeCalcState.operator === 'medias-7ano') { if (typeof renderMedias7AnoOverlay === 'function') renderMedias7AnoOverlay(); }
    else if (activeCalcState.operator === 'expr-algebricas-7ano') { if (typeof renderExprAlgebricas7AnoOverlay === 'function') renderExprAlgebricas7AnoOverlay(); }
    else if (activeCalcState.operator === 'exp-racional-9ano') { if (typeof renderExpRacional9AnoOverlay === 'function') renderExpRacional9AnoOverlay(); }
    else if (activeCalcState.operator === 'quad-soma-9ano') { if (typeof renderQuadSoma9AnoOverlay === 'function') renderQuadSoma9AnoOverlay(); }
    else if (activeCalcState.operator === 'quad-dif-9ano') { if (typeof renderQuadDif9AnoOverlay === 'function') renderQuadDif9AnoOverlay(); }
    else if (activeCalcState.operator === 'prod-soma-dif-9ano') { if (typeof renderProdSomaDif9AnoOverlay === 'function') renderProdSomaDif9AnoOverlay(); }
    else if (activeCalcState.operator === 'cubo-soma-dif-9ano') { if (typeof renderCuboSomaDif9AnoOverlay === 'function') renderCuboSomaDif9AnoOverlay(); }
    else if (activeCalcState.operator === 'fator-evid-9ano') { if (typeof renderFatorEvid9AnoOverlay === 'function') renderFatorEvid9AnoOverlay(); }
    else if (activeCalcState.operator === 'fator-agrup-9ano') { if (typeof renderFatorAgrup9AnoOverlay === 'function') renderFatorAgrup9AnoOverlay(); }
    else if (activeCalcState.operator === 'dif-quad-9ano') { if (typeof renderDifQuad9AnoOverlay === 'function') renderDifQuad9AnoOverlay(); }
    else if (activeCalcState.operator === 'tqp-9ano') { if (typeof renderTqp9AnoOverlay === 'function') renderTqp9AnoOverlay(); }
    else if (activeCalcState.operator === 'soma-dif-cubos-9ano') { if (typeof renderSomaDifCubos9AnoOverlay === 'function') renderSomaDifCubos9AnoOverlay(); }
    else if (activeCalcState.operator === 'fator-eq-9ano') { if (typeof renderFatorEq9AnoOverlay === 'function') renderFatorEq9AnoOverlay(); }
    else if (activeCalcState.operator === 'conceito-forma-9ano') { if (typeof renderConceitoForma9AnoOverlay === 'function') renderConceitoForma9AnoOverlay(); }
    else if (activeCalcState.operator === 'eq-incompletas-9ano') { if (typeof renderEqIncompletas9AnoOverlay === 'function') renderEqIncompletas9AnoOverlay(); }
    else if (activeCalcState.operator === 'eq-completas-9ano') { if (typeof renderEqCompletas9AnoOverlay === 'function') renderEqCompletas9AnoOverlay(); }
    else if (activeCalcState.operator === 'soma-raizes-9ano') { if (typeof renderSomaRaizes9AnoOverlay === 'function') renderSomaRaizes9AnoOverlay(); }
    else if (activeCalcState.operator === 'prod-raizes-9ano') { if (typeof renderProdRaizes9AnoOverlay === 'function') renderProdRaizes9AnoOverlay(); }
    else if (activeCalcState.operator === 'montar-eq-9ano') { if (typeof renderMontarEq9AnoOverlay === 'function') renderMontarEq9AnoOverlay(); }
    else if (activeCalcState.operator === 'biquadrada-9ano') { if (typeof renderBiquadrada9AnoOverlay === 'function') renderBiquadrada9AnoOverlay(); }
    else if (activeCalcState.operator === 'eq-irracionais-9ano') { if (typeof renderEqIrracionais9AnoOverlay === 'function') renderEqIrracionais9AnoOverlay(); }
    else if (activeCalcState.operator === 'transversais1-9ano') { if (typeof renderTransversais19AnoOverlay === 'function') renderTransversais19AnoOverlay(); }
    else if (activeCalcState.operator === 'transversais2-9ano') { if (typeof renderTransversais29AnoOverlay === 'function') renderTransversais29AnoOverlay(); }
    else if (activeCalcState.operator === 'pos-reta-9ano') { if (typeof renderPosReta9AnoOverlay === 'function') renderPosReta9AnoOverlay(); }
    else if (activeCalcState.operator === 'ang-central-9ano') { if (typeof renderAngCentral9AnoOverlay === 'function') renderAngCentral9AnoOverlay(); }
    else if (activeCalcState.operator === 'ang-inscrito-9ano') { if (typeof renderAngInscrito9AnoOverlay === 'function') renderAngInscrito9AnoOverlay(); }
    else if (activeCalcState.operator === 'vertice-ext-9ano') { if (typeof renderVerticeExt9AnoOverlay === 'function') renderVerticeExt9AnoOverlay(); }
    else if (activeCalcState.operator === 'razao-seg-9ano') { if (typeof renderRazaoSeg9AnoOverlay === 'function') renderRazaoSeg9AnoOverlay(); }
    else if (activeCalcState.operator === 'feixe-paralelas-9ano') { if (typeof renderFeixeParalelas9AnoOverlay === 'function') renderFeixeParalelas9AnoOverlay(); }
    else if (activeCalcState.operator === 'teorema-tales-9ano') { if (typeof renderTeoremaTales9AnoOverlay === 'function') renderTeoremaTales9AnoOverlay(); }
    else if (activeCalcState.operator === 'tales-tri-9ano') { if (typeof renderTalesTri9AnoOverlay === 'function') renderTalesTri9AnoOverlay(); }
    else if (activeCalcState.operator === 'bissetriz-9ano') { if (typeof renderBissetriz9AnoOverlay === 'function') renderBissetriz9AnoOverlay(); }
    else if (activeCalcState.operator === 'polig-semelh-9ano') { if (typeof renderPoligSemelh9AnoOverlay === 'function') renderPoligSemelh9AnoOverlay(); }
    else if (activeCalcState.operator === 'tri-semelh-9ano') { if (typeof renderTriSemelh9AnoOverlay === 'function') renderTriSemelh9AnoOverlay(); }
    else if (activeCalcState.operator === 'porc-juros-9ano') { if (typeof renderPorcJuros9AnoOverlay === 'function') renderPorcJuros9AnoOverlay(); }
    else if (activeCalcState.operator === 'eventos-prob-9ano') { if (typeof renderEventosProb9AnoOverlay === 'function') renderEventosProb9AnoOverlay(); }
    else if (activeCalcState.operator === 'analise-graficos-9ano') { if (typeof renderAnaliseGraficos9AnoOverlay === 'function') renderAnaliseGraficos9AnoOverlay(); }
    else if (activeCalcState.operator === 'plan-pesquisa-9ano') { if (typeof renderPlanPesquisa9AnoOverlay === 'function') renderPlanPesquisa9AnoOverlay(); }
    else if (activeCalcState.operator === 'teo-pitagoras-9ano') { if (typeof renderTeoPitagoras9AnoOverlay === 'function') renderTeoPitagoras9AnoOverlay(); }
    else if (activeCalcState.operator === 'aplic-pitagoras-9ano') { if (typeof renderAplicPitagoras9AnoOverlay === 'function') renderAplicPitagoras9AnoOverlay(); }
    else if (activeCalcState.operator === 'rel-triang-9ano') { if (typeof renderRelTriang9AnoOverlay === 'function') renderRelTriang9AnoOverlay(); }
    else if (activeCalcState.operator === 'comp-arco-9ano') { if (typeof renderCompArco9AnoOverlay === 'function') renderCompArco9AnoOverlay(); }
    else if (activeCalcState.operator === 'rel-cordas-9ano') { if (typeof renderRelCordas9AnoOverlay === 'function') renderRelCordas9AnoOverlay(); }
    else if (activeCalcState.operator === 'sec-tang-9ano') { if (typeof renderSecTang9AnoOverlay === 'function') renderSecTang9AnoOverlay(); }
    else if (activeCalcState.operator === 'polig-ins-9ano') { if (typeof renderPoligIns9AnoOverlay === 'function') renderPoligIns9AnoOverlay(); }
    else if (activeCalcState.operator === 'const-polig-9ano') { if (typeof renderConstPolig9AnoOverlay === 'function') renderConstPolig9AnoOverlay(); }
    else if (activeCalcState.operator === 'racionaliza-9ano') { if (typeof renderRacionaliza9AnoOverlay === 'function') renderRacionaliza9AnoOverlay(); }
    else if (activeCalcState.operator === 'vertice-9ano') { if (typeof renderVertice9AnoOverlay === 'function') renderVertice9AnoOverlay(); }
    else if (activeCalcState.operator === 'zero-quad-9ano') { if (typeof renderZeroQuad9AnoOverlay === 'function') renderZeroQuad9AnoOverlay(); }
    else if (activeCalcState.operator === 'func-quad-9ano') { if (typeof renderFuncQuad9AnoOverlay === 'function') renderFuncQuad9AnoOverlay(); }
    else if (activeCalcState.operator === 'zero-afim-9ano') { if (typeof renderZeroAfim9AnoOverlay === 'function') renderZeroAfim9AnoOverlay(); }
    else if (activeCalcState.operator === 'func-afim-9ano') { if (typeof renderFuncAfim9AnoOverlay === 'function') renderFuncAfim9AnoOverlay(); }
    else if (activeCalcState.operator === 'dominio-9ano') { if (typeof renderDomImg9AnoOverlay === 'function') renderDomImg9AnoOverlay(); }
    else if (activeCalcState.operator === 'volume-9ano') { if (typeof renderVolume9AnoOverlay === 'function') renderVolume9AnoOverlay(); }
    else if (activeCalcState.operator === 'proj-ort-9ano') { if (typeof renderProjOrt9AnoOverlay === 'function') renderProjOrt9AnoOverlay(); }
    else if (activeCalcState.operator === 'area-circ-9ano') { if (typeof renderAreaCirc9AnoOverlay === 'function') renderAreaCirc9AnoOverlay(); }
    else if (activeCalcState.operator === 'area-polig-9ano') { if (typeof renderAreaPolig9AnoOverlay === 'function') renderAreaPolig9AnoOverlay(); }
    else if (activeCalcState.operator === 'pot-rad-9ano') { if (typeof renderPotRad9AnoOverlay === 'function') renderPotRad9AnoOverlay(); }
    else if (activeCalcState.operator === 'mult-dif-9ano') { if (typeof renderMultDif9AnoOverlay === 'function') renderMultDif9AnoOverlay(); }
    else if (activeCalcState.operator === 'red-rad-9ano') { if (typeof renderRedRad9AnoOverlay === 'function') renderRedRad9AnoOverlay(); }
    else if (activeCalcState.operator === 'mult-mesmo-9ano') { if (typeof renderMultMesmo9AnoOverlay === 'function') renderMultMesmo9AnoOverlay(); }
    else if (activeCalcState.operator === 'adic-rad-9ano') { if (typeof renderAdicRad9AnoOverlay === 'function') renderAdicRad9AnoOverlay(); }
    else if (activeCalcState.operator === 'fator-ext-9ano') { if (typeof renderFatorExt9AnoOverlay === 'function') renderFatorExt9AnoOverlay(); }
    else if (activeCalcState.operator === 'simp-rad-9ano') { if (typeof renderSimpRad9AnoOverlay === 'function') renderSimpRad9AnoOverlay(); }
    else if (activeCalcState.operator === 'prop-rad-9ano') { if (typeof renderPropRad9AnoOverlay === 'function') renderPropRad9AnoOverlay(); }
    else if (activeCalcState.operator === 'raiz-n-9ano') { if (typeof renderRaizN9AnoOverlay === 'function') renderRaizN9AnoOverlay(); }
    else if (activeCalcState.operator === 'notacao-9ano') { if (typeof renderNotacao9AnoOverlay === 'function') renderNotacao9AnoOverlay(); }
    else if (activeCalcState.operator === 'pot-int-9ano') { if (typeof renderPotInt9AnoOverlay === 'function') renderPotInt9AnoOverlay(); }
    else if (activeCalcState.operator === 'prop-pot-9ano') { if (typeof renderPropPot9AnoOverlay === 'function') renderPropPot9AnoOverlay(); }
    else if (activeCalcState.operator === 'op-reais-9ano') { if (typeof renderOpReais9AnoOverlay === 'function') renderOpReais9AnoOverlay(); }
    else if (activeCalcState.operator === 'pi-9ano') { if (typeof renderPi9AnoOverlay === 'function') renderPi9AnoOverlay(); }
    else if (activeCalcState.operator === 'conjuntos-1em') { if (typeof renderConjuntos1EmOverlay === 'function') renderConjuntos1EmOverlay(); }
    else if (activeCalcState.operator === 'op-conjuntos-1em') { if (typeof renderOpConjuntos1EmOverlay === 'function') renderOpConjuntos1EmOverlay(); }
    else if (activeCalcState.operator === 'conj-num-1em') { if (typeof renderConjNum1EmOverlay === 'function') renderConjNum1EmOverlay(); }
    else if (activeCalcState.operator === 'intervalos-1em') { if (typeof renderIntervalos1EmOverlay === 'function') renderIntervalos1EmOverlay(); }
    else if (activeCalcState.operator === 'op-interv-1em') { if (typeof renderOpInterv1EmOverlay === 'function') renderOpInterv1EmOverlay(); }
    else if (activeCalcState.operator === 'venn-1em') { if (typeof renderVenn1EmOverlay === 'function') renderVenn1EmOverlay(); }
    else if (activeCalcState.operator === 'prod-cartesiano-1em') { if (typeof renderProdCartesiano1EmOverlay === 'function') renderProdCartesiano1EmOverlay(); }
    else if (activeCalcState.operator === 'conceito-funcao-1em') { if (typeof renderConceitoFuncao1EmOverlay === 'function') renderConceitoFuncao1EmOverlay(); }
    else if (activeCalcState.operator === 'analise-grafica-1em') { if (typeof renderAnaliseGrafica1EmOverlay === 'function') renderAnaliseGrafica1EmOverlay(); }
    else if (activeCalcState.operator === 'crescimento-1em') { if (typeof renderCrescimento1EmOverlay === 'function') renderCrescimento1EmOverlay(); }
    else if (activeCalcState.operator === 'raizes-1em') { if (typeof renderRaizes1EmOverlay === 'function') renderRaizes1EmOverlay(); }
    else if (activeCalcState.operator === 'tipos-funcoes-1em') { if (typeof renderTiposFuncoes1EmOverlay === 'function') renderTiposFuncoes1EmOverlay(); }
    else if (activeCalcState.operator === 'func-composta-1em') { if (typeof renderFuncComposta1EmOverlay === 'function') renderFuncComposta1EmOverlay(); }
    else if (activeCalcState.operator === 'func-inversa-1em') { if (typeof renderFuncInversa1EmOverlay === 'function') renderFuncInversa1EmOverlay(); }
    else if (activeCalcState.operator === 'afim-graf-1em') { if (typeof renderAfimGraf1EmOverlay === 'function') renderAfimGraf1EmOverlay(); }
    else if (activeCalcState.operator === 'afim-sinal-1em') { if (typeof renderAfimSinal1EmOverlay === 'function') renderAfimSinal1EmOverlay(); }
    else if (activeCalcState.operator === 'ineq1-1em') { if (typeof renderIneq11EmOverlay === 'function') renderIneq11EmOverlay(); }
    else if (activeCalcState.operator === 'quad-graf-1em') { if (typeof renderQuadGraf1EmOverlay === 'function') renderQuadGraf1EmOverlay(); }
    else if (activeCalcState.operator === 'vertice-parabola-1em') { if (typeof renderVertice1EmOverlay === 'function') renderVertice1EmOverlay(); }
    else if (activeCalcState.operator === 'quad-sinal-1em') { if (typeof renderQuadSinal1EmOverlay === 'function') renderQuadSinal1EmOverlay(); }
    else if (activeCalcState.operator === 'ineq2-1em') { if (typeof renderIneq21EmOverlay === 'function') renderIneq21EmOverlay(); }
    else if (activeCalcState.operator === 'afim-lei-1em') { if (typeof renderAfimLei1EmOverlay === 'function') renderAfimLei1EmOverlay(); }
    else if (activeCalcState.operator === 'modular-1em') { if (typeof renderModular1EmOverlay === 'function') renderModular1EmOverlay(); }
    else if (activeCalcState.operator === 'rev-potencias-1em') { if (typeof renderRevPot1EmOverlay === 'function') renderRevPot1EmOverlay(); }
    else if (activeCalcState.operator === 'eq-exp-1em') { if (typeof renderEqExp1EmOverlay === 'function') renderEqExp1EmOverlay(); }
    else if (activeCalcState.operator === 'func-exp-1em') { if (typeof renderFuncExp1EmOverlay === 'function') renderFuncExp1EmOverlay(); }
    else if (activeCalcState.operator === 'aplic-exp-1em') { if (typeof renderAplicExp1EmOverlay === 'function') renderAplicExp1EmOverlay(); }
    else if (activeCalcState.operator === 'ineq-exp-1em') { if (typeof renderIneqExp1EmOverlay === 'function') renderIneqExp1EmOverlay(); }
    else if (activeCalcState.operator === 'log-def-1em') { if (typeof renderLogDef1EmOverlay === 'function') renderLogDef1EmOverlay(); }
    else if (activeCalcState.operator === 'log-prop-1em') { if (typeof renderLogProp1EmOverlay === 'function') renderLogProp1EmOverlay(); }
    else if (activeCalcState.operator === 'log-mudanca-1em') { if (typeof renderLogMudanca1EmOverlay === 'function') renderLogMudanca1EmOverlay(); }
    else if (activeCalcState.operator === 'eq-log-1em') { if (typeof renderEqLog1EmOverlay === 'function') renderEqLog1EmOverlay(); }
    else if (activeCalcState.operator === 'func-log-1em') { if (typeof renderFuncLog1EmOverlay === 'function') renderFuncLog1EmOverlay(); }
    else if (activeCalcState.operator === 'aplic-log-1em') { if (typeof renderAplicLog1EmOverlay === 'function') renderAplicLog1EmOverlay(); }
    else if (activeCalcState.operator === 'ineq-log-1em') { if (typeof renderIneqLog1EmOverlay === 'function') renderIneqLog1EmOverlay(); }
    else if (activeCalcState.operator === 'seq-num-1em') { if (typeof renderSeqNum1EmOverlay === 'function') renderSeqNum1EmOverlay(); }
    else if (activeCalcState.operator === 'pa-termo-1em') { if (typeof renderPaTermo1EmOverlay === 'function') renderPaTermo1EmOverlay(); }
    else if (activeCalcState.operator === 'pa-soma-1em') { if (typeof renderPaSoma1EmOverlay === 'function') renderPaSoma1EmOverlay(); }
    else if (activeCalcState.operator === 'pg-termo-1em') { if (typeof renderPgTermo1EmOverlay === 'function') renderPgTermo1EmOverlay(); }
    else if (activeCalcState.operator === 'pg-soma-fin-1em') { if (typeof renderPgSomaFin1EmOverlay === 'function') renderPgSomaFin1EmOverlay(); }
    else if (activeCalcState.operator === 'pg-soma-inf-1em') { if (typeof renderPgSomaInf1EmOverlay === 'function') renderPgSomaInf1EmOverlay(); }
    else if (activeCalcState.operator === 'rev-porc-1em') { if (typeof renderRevPorc1EmOverlay === 'function') renderRevPorc1EmOverlay(); }
    else if (activeCalcState.operator === 'juros-simples-1em') { if (typeof renderJurosSimples1EmOverlay === 'function') renderJurosSimples1EmOverlay(); }
    else if (activeCalcState.operator === 'juros-comp-1em') { if (typeof renderJurosComp1EmOverlay === 'function') renderJurosComp1EmOverlay(); }
    else if (activeCalcState.operator === 'ed-fin-1em') { if (typeof renderEdFin1EmOverlay === 'function') renderEdFin1EmOverlay(); }
    else if (activeCalcState.operator === 'trig-ret-1em') { if (typeof renderTrigRet1EmOverlay === 'function') renderTrigRet1EmOverlay(); }
    else if (activeCalcState.operator === 'ang-notaveis-1em') { if (typeof renderAngNotaveis1EmOverlay === 'function') renderAngNotaveis1EmOverlay(); }
    else if (activeCalcState.operator === 'lei-sen-1em') { if (typeof renderLeiSen1EmOverlay === 'function') renderLeiSen1EmOverlay(); }
    else if (activeCalcState.operator === 'lei-cos-1em') { if (typeof renderLeiCos1EmOverlay === 'function') renderLeiCos1EmOverlay(); }
    else if (activeCalcState.operator === 'area-irreg-1em') { if (typeof renderAreaIrreg1EmOverlay === 'function') renderAreaIrreg1EmOverlay(); }
    else if (activeCalcState.operator === 'arcos-angulos-2em') { if (typeof renderArcosAngulos2EmOverlay === 'function') renderArcosAngulos2EmOverlay(); }
    else if (activeCalcState.operator === 'ciclo-trig-2em') { if (typeof renderCicloTrig2EmOverlay === 'function') renderCicloTrig2EmOverlay(); }
    else if (activeCalcState.operator === 'razoes-ciclo-2em') { if (typeof renderRazoesCiclo2EmOverlay === 'function') renderRazoesCiclo2EmOverlay(); }
    else if (activeCalcState.operator === 'rel-fund-2em') { if (typeof renderRelFund2EmOverlay === 'function') renderRelFund2EmOverlay(); }
    else if (activeCalcState.operator === 'red-quad-2em') { if (typeof renderRedQuad2EmOverlay === 'function') renderRedQuad2EmOverlay(); }
    else if (activeCalcState.operator === 'identidades-trig-2em') { if (typeof renderIdentidadesTrig2EmOverlay === 'function') renderIdentidadesTrig2EmOverlay(); }
    else if (activeCalcState.operator === 'func-seno-2em') { if (typeof renderFuncSeno2EmOverlay === 'function') renderFuncSeno2EmOverlay(); }
    else if (activeCalcState.operator === 'func-cos-2em') { if (typeof renderFuncCos2EmOverlay === 'function') renderFuncCos2EmOverlay(); }
    else if (activeCalcState.operator === 'func-tan-2em') { if (typeof renderFuncTan2EmOverlay === 'function') renderFuncTan2EmOverlay(); }
    else if (activeCalcState.operator === 'transf-graf-2em') { if (typeof renderTransfGraf2EmOverlay === 'function') renderTransfGraf2EmOverlay(); }
    else if (activeCalcState.operator === 'sec-csc-cot-2em') { if (typeof renderSecCscCot2EmOverlay === 'function') renderSecCscCot2EmOverlay(); }
    else if (activeCalcState.operator === 'adic-arcos-2em') { if (typeof renderAdicArcos2EmOverlay === 'function') renderAdicArcos2EmOverlay(); }
    else if (activeCalcState.operator === 'arco-duplo-2em') { if (typeof renderArcoDuplo2EmOverlay === 'function') renderArcoDuplo2EmOverlay(); }
    else if (activeCalcState.operator === 'eq-trig-2em') { if (typeof renderEqTrig2EmOverlay === 'function') renderEqTrig2EmOverlay(); }
    else if (activeCalcState.operator === 'ineq-trig-2em') { if (typeof renderIneqTrig2EmOverlay === 'function') renderIneqTrig2EmOverlay(); }
    else if (activeCalcState.operator === 'conceitos-espacial-2em') { if (typeof renderConceitos2EmOverlay === 'function') renderConceitos2EmOverlay(); }
    else if (activeCalcState.operator === 'igualdade-7ano') { if (typeof renderIgualdade7AnoOverlay === 'function') renderIgualdade7AnoOverlay(); }
    else if (activeCalcState.operator === 'tronco-piramide-2em') { if (typeof renderTroncoPiramide2EmOverlay === 'function') renderTroncoPiramide2EmOverlay(); }
    else if (activeCalcState.operator === 'piramides-2em') { if (typeof renderPiramides2EmOverlay === 'function') renderPiramides2EmOverlay(); }
    else if (activeCalcState.operator === 'cubo-paralelepipedo-2em') { if (typeof renderCuboParalelepipedo2EmOverlay === 'function') renderCuboParalelepipedo2EmOverlay(); }
    else if (activeCalcState.operator === 'prismas-2em') { if (typeof renderPrismas2EmOverlay === 'function') renderPrismas2EmOverlay(); }
    else if (activeCalcState.operator === 'platao-2em') { if (typeof renderPlatao2EmOverlay === 'function') renderPlatao2EmOverlay(); }
    else if (activeCalcState.operator === 'euler-2em') { if (typeof renderEuler2EmOverlay === 'function') renderEuler2EmOverlay(); }
    else if (activeCalcState.operator === 'poliedros-2em') { if (typeof renderPoliedros2EmOverlay === 'function') renderPoliedros2EmOverlay(); }
    else if (activeCalcState.operator === 'posicoes-espacial-2em') { if (typeof renderPosicoes2EmOverlay === 'function') renderPosicoes2EmOverlay(); }
    else if (activeCalcState.operator === 'eq1grau-7ano') { if (typeof renderEq1Grau7AnoOverlay === 'function') renderEq1Grau7AnoOverlay(); }
    else if (activeCalcState.operator === 'prob-eq-7ano') { if (typeof renderProbEq7AnoOverlay === 'function') renderProbEq7AnoOverlay(); }
    else if (activeCalcState.operator === 'classif-angulos-7ano') { if (typeof renderClassifAngulos7AnoOverlay === 'function') renderClassifAngulos7AnoOverlay(); }
    else if (activeCalcState.operator === 'rel-angulos-7ano') { if (typeof renderRelAngulos7AnoOverlay === 'function') renderRelAngulos7AnoOverlay(); }
    else if (activeCalcState.operator === 'transversais-7ano') { if (typeof renderTransversais7AnoOverlay === 'function') renderTransversais7AnoOverlay(); }
    else if (activeCalcState.operator === 'triangulos-7ano') { if (typeof renderTriangulos7AnoOverlay === 'function') renderTriangulos7AnoOverlay(); }
    else if (activeCalcState.operator === 'poligonos-reg-7ano') { if (typeof renderPoligonosReg7AnoOverlay === 'function') renderPoligonosReg7AnoOverlay(); }
    else if (activeCalcState.operator === 'circunferencia-7ano') { if (typeof renderCircunferencia7AnoOverlay === 'function') renderCircunferencia7AnoOverlay(); }
    else if (activeCalcState.operator === 'construcoes-7ano') { if (typeof renderConstrucoes7AnoOverlay === 'function') renderConstrucoes7AnoOverlay(); }
    else if (activeCalcState.operator === 'raiz-eq-7ano') { if (typeof renderRaizEq7AnoOverlay === 'function') renderRaizEq7AnoOverlay(); }
    else if (activeCalcState.operator === 'razao-7ano') { if (typeof renderRazao7AnoOverlay === 'function') renderRazao7AnoOverlay(); }
    else if (activeCalcState.operator === 'proporcao-7ano') { if (typeof renderProporcao7AnoOverlay === 'function') renderProporcao7AnoOverlay(); }
    else if (activeCalcState.operator === 'regra3-simples-7ano') { if (typeof renderRegra3Simples7AnoOverlay === 'function') renderRegra3Simples7AnoOverlay(); }
    else if (activeCalcState.operator === 'regra3-comp-7ano') { if (typeof renderRegra3Comp7AnoOverlay === 'function') renderRegra3Comp7AnoOverlay(); }
    else if (activeCalcState.operator === 'porcentagem-7ano') { if (typeof renderPorcentagem7AnoOverlay === 'function') renderPorcentagem7AnoOverlay(); }
    else if (activeCalcState.operator === 'probabilidade-7ano') { if (typeof renderProbabilidade7AnoOverlay === 'function') renderProbabilidade7AnoOverlay(); }
    else if (activeCalcState.operator === 'estatistica-7ano') { if (typeof renderEstatistica7AnoOverlay === 'function') renderEstatistica7AnoOverlay(); }
    else if (activeCalcState.operator === 'area-ret-7ano') { if (typeof renderAreaRet7AnoOverlay === 'function') renderAreaRet7AnoOverlay(); }
    else if (activeCalcState.operator === 'area-polig-7ano') { if (typeof renderAreaPolig7AnoOverlay === 'function') renderAreaPolig7AnoOverlay(); }
    else if (activeCalcState.operator === 'volume-7ano') { if (typeof renderVolume7AnoOverlay === 'function') renderVolume7AnoOverlay(); }
    else if (activeCalcState.operator === 'unid-volume-7ano') { if (typeof renderUnidVolume7AnoOverlay === 'function') renderUnidVolume7AnoOverlay(); }
    else if (activeCalcState.operator === 'reais-8ano') { if (typeof renderReais8AnoOverlay === 'function') renderReais8AnoOverlay(); }
    else if (activeCalcState.operator === 'dizima-simples-8ano') { if (typeof renderDizimaSimples8AnoOverlay === 'function') renderDizimaSimples8AnoOverlay(); }
    else if (activeCalcState.operator === 'dizima-composta-8ano') { if (typeof renderDizimaComposta8AnoOverlay === 'function') renderDizimaComposta8AnoOverlay(); }
    else if (activeCalcState.operator === 'porcentagem-8ano') { if (typeof renderPorcentagem8AnoOverlay === 'function') renderPorcentagem8AnoOverlay(); }
    else if (activeCalcState.operator === 'juros-simples-8ano') { if (typeof renderJurosSimples8AnoOverlay === 'function') renderJurosSimples8AnoOverlay(); }
    else if (activeCalcState.operator === 'potencia-8ano') { if (typeof renderPotencia8AnoOverlay === 'function') renderPotencia8AnoOverlay(); }
    else if (activeCalcState.operator === 'prop-pot-8ano') { if (typeof renderPropPot8AnoOverlay === 'function') renderPropPot8AnoOverlay(); }
    else if (activeCalcState.operator === 'notacao-8ano') { if (typeof renderNotacao8AnoOverlay === 'function') renderNotacao8AnoOverlay(); }
    else if (activeCalcState.operator === 'quad-perfeitos-8ano') { if (typeof renderQuadPerfeitos8AnoOverlay === 'function') renderQuadPerfeitos8AnoOverlay(); }
    else if (activeCalcState.operator === 'raiz-quadrada-8ano') { if (typeof renderRaizQuadrada8AnoOverlay === 'function') renderRaizQuadrada8AnoOverlay(); }
    else if (activeCalcState.operator === 'raiz-enesima-8ano') { if (typeof renderRaizEnesima8AnoOverlay === 'function') renderRaizEnesima8AnoOverlay(); }
    else if (activeCalcState.operator === 'exp-frac-8ano') { if (typeof renderExpFrac8AnoOverlay === 'function') renderExpFrac8AnoOverlay(); }
    else if (activeCalcState.operator === 'tipos-angulos-8ano') { if (typeof renderTiposAngulos8AnoOverlay === 'function') renderTiposAngulos8AnoOverlay(); }
    else if (activeCalcState.operator === 'triangulos-elem-8ano') { if (typeof renderTriangulosElem8AnoOverlay === 'function') renderTriangulosElem8AnoOverlay(); }
    else if (activeCalcState.operator === 'cevianas-8ano') { if (typeof renderCevianas8AnoOverlay === 'function') renderCevianas8AnoOverlay(); }
    else if (activeCalcState.operator === 'congruencia-8ano') { if (typeof renderCongruencia8AnoOverlay === 'function') renderCongruencia8AnoOverlay(); }
    else if (activeCalcState.operator === 'cilindros-2em') { if (typeof renderCilindros2EmOverlay === 'function') renderCilindros2EmOverlay(); }
    else if (activeCalcState.operator === 'cones-2em') { if (typeof renderCones2EmOverlay === 'function') renderCones2EmOverlay(); }
          else if (activeCalcState.operator === 'tronco-cone-2em') { if (typeof renderTroncoCone2EmOverlay === 'function') renderTroncoCone2EmOverlay(); }
          else if (activeCalcState.operator === 'esferas-2em') { if (typeof renderEsferas2EmOverlay === 'function') renderEsferas2EmOverlay(); }
          else if (activeCalcState.operator === 'partes-esfera-2em') { if (typeof renderPartesEsfera2EmOverlay === 'function') renderPartesEsfera2EmOverlay(); }
          else if (activeCalcState.operator === 'matrizes-def-2em') { if (typeof renderMatrizesDef2EmOverlay === 'function') renderMatrizesDef2EmOverlay(); }
          else if (activeCalcState.operator === 'op-mat-2em') { if (typeof renderOpMat2EmOverlay === 'function') renderOpMat2EmOverlay(); }
          else if (activeCalcState.operator === 'mult-mat-2em') { if (typeof renderMultMat2EmOverlay === 'function') renderMultMat2EmOverlay(); }
          else if (activeCalcState.operator === 'inversa-2em') { if (typeof renderInversa2EmOverlay === 'function') renderInversa2EmOverlay(); }
          else if (activeCalcState.operator === 'det-sar-2em') { if (typeof renderDetSar2EmOverlay === 'function') renderDetSar2EmOverlay(); }
          else if (activeCalcState.operator === 'laplace-2em') { if (typeof renderLaplace2EmOverlay === 'function') renderLaplace2EmOverlay(); }
          else if (activeCalcState.operator === 'sist-lin-intro-2em') { if (typeof renderSistLinIntro2EmOverlay === 'function') renderSistLinIntro2EmOverlay(); }
          else if (activeCalcState.operator === 'gauss-2em') { if (typeof renderGauss2EmOverlay === 'function') renderGauss2EmOverlay(); }
          else if (activeCalcState.operator === 'cramer-2em') { if (typeof renderCramer2EmOverlay === 'function') renderCramer2EmOverlay(); }
          else if (activeCalcState.operator === 'discussao-2em') { if (typeof renderDiscussao2EmOverlay === 'function') renderDiscussao2EmOverlay(); }
          else if (activeCalcState.operator === 'pfc-2em') { if (typeof renderPfc2EmOverlay === 'function') renderPfc2EmOverlay(); }
          else if (activeCalcState.operator === 'perm-2em') { if (typeof renderPerm2EmOverlay === 'function') renderPerm2EmOverlay(); }
          else if (activeCalcState.operator === 'arr-comb-2em') { if (typeof renderArrComb2EmOverlay === 'function') renderArrComb2EmOverlay(); }
          else if (activeCalcState.operator === 'prob-cond-2em') { if (typeof renderProbCond2EmOverlay === 'function') renderProbCond2EmOverlay(); }
          else if (activeCalcState.operator === 'prob-av-2em') { if (typeof renderProbAv2EmOverlay === 'function') renderProbAv2EmOverlay(); }
          else if (activeCalcState.operator === 'binomio-2em') { if (typeof renderBinomio2EmOverlay === 'function') renderBinomio2EmOverlay(); }
          else if (activeCalcState.operator === 'prob-uniao-2em') { if (typeof renderProbUniao2EmOverlay === 'function') renderProbUniao2EmOverlay(); }
          else if (activeCalcState.operator === 'prob-binomial-2em') { if (typeof renderProbBinomial2EmOverlay === 'function') renderProbBinomial2EmOverlay(); }
          else if (activeCalcState.operator === 'rev-afim-quad-3em') { if (typeof renderRevAfimQuad3EmOverlay === 'function') renderRevAfimQuad3EmOverlay(); }
          else if (activeCalcState.operator === 'exponencial-3em') { if (typeof renderExponencial3EmOverlay === 'function') renderExponencial3EmOverlay(); }
          else if (activeCalcState.operator === 'logaritmica-3em') { if (typeof renderLogaritmica3EmOverlay === 'function') renderLogaritmica3EmOverlay(); }
          else if (activeCalcState.operator === 'trigonometricas-3em') { if (typeof renderTrigonometricas3EmOverlay === 'function') renderTrigonometricas3EmOverlay(); }
          else if (activeCalcState.operator === 'variacao-3em') { if (typeof renderVariacao3EmOverlay === 'function') renderVariacao3EmOverlay(); }
          else if (activeCalcState.operator === 'perimetros-3em') { if (typeof renderPerimetros3EmOverlay === 'function') renderPerimetros3EmOverlay(); }
          else if (activeCalcState.operator === 'quad-ret-tri-3em') { if (typeof renderQuadRetTri3EmOverlay === 'function') renderQuadRetTri3EmOverlay(); }
          else if (activeCalcState.operator === 'trap-para-3em') { if (typeof renderTrapPara3EmOverlay === 'function') renderTrapPara3EmOverlay(); }
          else if (activeCalcState.operator === 'circulo-3em') { if (typeof renderCirculo3EmOverlay === 'function') renderCirculo3EmOverlay(); }
          else if (activeCalcState.operator === 'ponto-3em') { if (typeof renderPonto3EmOverlay === 'function') renderPonto3EmOverlay(); }
          else if (activeCalcState.operator === 'reta-2pontos-3em') { if (typeof renderReta2Pontos3EmOverlay === 'function') renderReta2Pontos3EmOverlay(); }
          else if (activeCalcState.operator === 'reta-inclinacao-3em') { if (typeof renderRetaInclinacao3EmOverlay === 'function') renderRetaInclinacao3EmOverlay(); }
          else if (activeCalcState.operator === 'dist-pontos-3em') { if (typeof renderDistPontos3EmOverlay === 'function') renderDistPontos3EmOverlay(); }
          else if (activeCalcState.operator === 'pos-retas-3em') { if (typeof renderPosRetas3EmOverlay === 'function') renderPosRetas3EmOverlay(); }
          else if (activeCalcState.operator === 'dist-ponto-reta-3em') { if (typeof renderDistPontoReta3EmOverlay === 'function') renderDistPontoReta3EmOverlay(); }
          else if (activeCalcState.operator === 'circunf-eq-3em') { if (typeof renderCircunfEq3EmOverlay === 'function') renderCircunfEq3EmOverlay(); }
          else if (activeCalcState.operator === 'circunf-pos-3em') { if (typeof renderCircunfPos3EmOverlay === 'function') renderCircunfPos3EmOverlay(); }
          else if (activeCalcState.operator === 'conicas-3em') { if (typeof renderConicas3EmOverlay === 'function') renderConicas3EmOverlay(); }
          else if (activeCalcState.operator === 'pos-retas-espaco-3em') { if (typeof renderPosRetasEspaco3EmOverlay === 'function') renderPosRetasEspaco3EmOverlay(); }
          else if (activeCalcState.operator === 'pos-reta-plano-3em') { if (typeof renderPosRetaPlano3EmOverlay === 'function') renderPosRetaPlano3EmOverlay(); }
          else if (activeCalcState.operator === 'pos-planos-3em') { if (typeof renderPosPlanos3EmOverlay === 'function') renderPosPlanos3EmOverlay(); }
          else if (activeCalcState.operator === 'projecoes-3em') { if (typeof renderProjecoes3EmOverlay === 'function') renderProjecoes3EmOverlay(); }
          else if (activeCalcState.operator === 'areas-3em') { if (typeof renderAreas3EmOverlay === 'function') renderAreas3EmOverlay(); }
          else if (activeCalcState.operator === 'vol-prismas-3em') { if (typeof renderVolPrismas3EmOverlay === 'function') renderVolPrismas3EmOverlay(); }
          else if (activeCalcState.operator === 'vol-piramides-3em') { if (typeof renderVolPiramides3EmOverlay === 'function') renderVolPiramides3EmOverlay(); }
          else if (activeCalcState.operator === 'tronco-3em') { if (typeof renderTronco3EmOverlay === 'function') renderTronco3EmOverlay(); }
          else if (activeCalcState.operator === 'cilindros-3em') { if (typeof renderCilindros3EmOverlay === 'function') renderCilindros3EmOverlay(); }
          else if (activeCalcState.operator === 'cones-3em') { if (typeof renderCones3EmOverlay === 'function') renderCones3EmOverlay(); }
          else if (activeCalcState.operator === 'esferas-3em') { if (typeof renderEsferas3EmOverlay === 'function') renderEsferas3EmOverlay(); }
          else if (activeCalcState.operator === 'tronco-cone-3em') { if (typeof renderTroncoCone3EmOverlay === 'function') renderTroncoCone3EmOverlay(); }
          else if (activeCalcState.operator === 'insc-circ-3em') { if (typeof renderInscCirc3EmOverlay === 'function') renderInscCirc3EmOverlay(); }
          else if (activeCalcState.operator === 'conceitos-fin-3em') { if (typeof renderConceitosFin3EmOverlay === 'function') renderConceitosFin3EmOverlay(); }
          else if (activeCalcState.operator === 'juros-simples-3em') { if (typeof renderJurosSimples3EmOverlay === 'function') renderJurosSimples3EmOverlay(); }
          else if (activeCalcState.operator === 'juros-comp-3em') { if (typeof renderJurosComp3EmOverlay === 'function') renderJurosComp3EmOverlay(); }
          else if (activeCalcState.operator === 'amortizacao-3em') { if (typeof renderAmortizacao3EmOverlay === 'function') renderAmortizacao3EmOverlay(); }
          else if (activeCalcState.operator === 'pop-amostra-3em') { if (typeof renderPopAmostra3EmOverlay === 'function') renderPopAmostra3EmOverlay(); }
          else if (activeCalcState.operator === 'dist-graf-3em') { if (typeof renderDistGraf3EmOverlay === 'function') renderDistGraf3EmOverlay(); }
          else if (activeCalcState.operator === 'tend-central-3em') { if (typeof renderTendCentral3EmOverlay === 'function') renderTendCentral3EmOverlay(); }
          else if (activeCalcState.operator === 'dispersao-3em') { if (typeof renderDispersao3EmOverlay === 'function') renderDispersao3EmOverlay(); }
          else if (activeCalcState.operator === 'fatorial-3em') { if (typeof renderFatorial3EmOverlay === 'function') renderFatorial3EmOverlay(); }
          else if (activeCalcState.operator === 'arranjo-comb-3em') { if (typeof renderArranjoComb3EmOverlay === 'function') renderArranjoComb3EmOverlay(); }
          else if (activeCalcState.operator === 'permutacao-3em') { if (typeof renderPermutacao3EmOverlay === 'function') renderPermutacao3EmOverlay(); }
          else if (activeCalcState.operator === 'complexos-alg-3em') { if (typeof renderComplexosAlg3EmOverlay === 'function') renderComplexosAlg3EmOverlay(); }
          else if (activeCalcState.operator === 'complexos-trig-3em') { if (typeof renderComplexosTrig3EmOverlay === 'function') renderComplexosTrig3EmOverlay(); }
          else if (activeCalcState.operator === 'polinomios-op-3em') { if (typeof renderPolinomiosOp3EmOverlay === 'function') renderPolinomiosOp3EmOverlay(); }
          else if (activeCalcState.operator === 'polinomios-div-3em') { if (typeof renderPolinomiosDiv3EmOverlay === 'function') renderPolinomiosDiv3EmOverlay(); }
          else if (activeCalcState.operator === 'polinomios-eq-3em') { if (typeof renderPolinomiosEq3EmOverlay === 'function') renderPolinomiosEq3EmOverlay(); }
          else renderBasicOverlay();
    

    // NOVO: Garantir que a bolinha de redimensionar sobrevive quando a conta é "acordada" e reescrita!
    const el = activeCalcState.el;
    if (el.classList.contains('floating-obj')) {
        if (!el.querySelector('.resize-handle')) {
            const resizer = document.createElement('div');
            resizer.className = 'resize-handle';
            el.appendChild(resizer);
        }
    }
}

function handleCalcKeydown(e) {
    if (!activeCalcState) return;

    if (['Enter'].includes(e.key)) {
        e.preventDefault();
        
        if (activeCalcState.operator === '/') {
            if (activeCalcState.activePart === 'dividend') activeCalcState.activePart = 'divisor';
            else if (activeCalcState.activePart === 'divisor') activeCalcState.activePart = 'quotient';
            else if (activeCalcState.activePart === 'quotient') {
                if (activeCalcState.steps.length > 0) activeCalcState.activePart = `step-rem-${activeCalcState.steps.length - 1}`;
            }
            else if (activeCalcState.activePart.startsWith('step-sub-')) {
                const idx = activeCalcState.activePart.split('-')[2];
                activeCalcState.activePart = `step-rem-${idx}`;
            }
            else if (activeCalcState.activePart.startsWith('step-rem-')) {
                activeCalcState.activePart = 'quotient';
            }
            updateCalcOverlay();
            return;
        }
        
        if (activeCalcState.operator === '^') {
            if (activeCalcState.activePart === 'base') activeCalcState.activePart = 'exp';
            else if (activeCalcState.activePart === 'exp') activeCalcState.activePart = 'result';
            else finalizeCalc(); 
            updateCalcOverlay();
            return;
        }

        if (activeCalcState.operator === '√') {
            if (activeCalcState.activePart === 'radicand') activeCalcState.activePart = 'index';
            else if (activeCalcState.activePart === 'index') activeCalcState.activePart = 'result';
            else finalizeCalc(); 
            updateCalcOverlay();
            return;
        }

        if (activeCalcState.operator === 'multiples') {
            if (activeCalcState.phase === 1) {
                if (activeCalcState.baseVal !== '') {
                    activeCalcState.phase = 2; 
                    activeCalcState.activePart = 'ans-0';
                }
            } else {
                if (activeCalcState.activePart.startsWith('ans-')) {
                    let idx = parseInt(activeCalcState.activePart.split('-')[1]);
                    if (idx < 9) activeCalcState.activePart = `ans-${idx + 1}`;
                    else finalizeCalc(); 
                }
            }
            updateCalcOverlay();
            return;
        }

        if (activeCalcState.operator === 'divisors') {
            if (activeCalcState.phase === 1 && activeCalcState.baseVal !== '') {
                activeCalcState.phase = 2; 
                buildDivisorsGrid(parseInt(activeCalcState.baseVal, 10)); 
                activeCalcState.activePart = 'mid-0'; 
            } else if (activeCalcState.phase === 2) {
                moveToNextDivisorCell(); 
            }
            updateCalcOverlay();
            return;
        }

        if (activeCalcState.operator === 'divisibility') {
            if (activeCalcState.phase === 1 && activeCalcState.baseVal !== '') {
                const num = parseInt(activeCalcState.baseVal, 10);
                let allDivisors = [];
                for (let i = 1; i <= num; i++) {
                    if (num % i === 0) allDivisors.push(i);
                }
                activeCalcState.correctSet = allDivisors;
                activeCalcState.answers = new Array(activeCalcState.correctSet.length).fill('');
                activeCalcState.phase = 2; 
                if (activeCalcState.correctSet.length > 0) activeCalcState.activePart = 'ans-0';
                else finalizeCalc();
            } else if (activeCalcState.phase === 2) {
                if (activeCalcState.activePart.startsWith('ans-')) {
                    let idx = parseInt(activeCalcState.activePart.split('-')[1]);
                    if (idx < activeCalcState.correctSet.length - 1) activeCalcState.activePart = `ans-${idx + 1}`;
                    else finalizeCalc(); 
                }
            }
            updateCalcOverlay();
            return;
        }

        if (activeCalcState.operator === 'primes') {
            if (activeCalcState.phase === 1 && activeCalcState.baseVal !== '') {
                const num = parseInt(activeCalcState.baseVal, 10);
                if (num <= 1) {
                    activeCalcState.correctSet = [num]; 
                    activeCalcState.isPrime = false;
                    activeCalcState.isSpecial = true;
                } else {
                    let d2 = num;
                    for (let i = 2; i <= Math.sqrt(num); i++) {
                        if (num % i === 0) { d2 = i; break; }
                    }
                    activeCalcState.correctSet = [1, d2];
                    activeCalcState.isPrime = (d2 === num); 
                    activeCalcState.isSpecial = false;
                }
                
                activeCalcState.answers = new Array(activeCalcState.correctSet.length).fill('');
                activeCalcState.phase = 2;
                activeCalcState.activePart = 'ans-0';
            } else if (activeCalcState.phase === 2) {
                if (activeCalcState.activePart.startsWith('ans-')) {
                    let idx = parseInt(activeCalcState.activePart.split('-')[1]);
                    if (idx < activeCalcState.correctSet.length - 1) activeCalcState.activePart = `ans-${idx + 1}`;
                    else finalizeCalc(); 
                }
            }
            updateCalcOverlay();
            return;
        }

        if (activeCalcState.operator === 'mmc') {
            if (activeCalcState.phase === 1 && activeCalcState.baseVal !== '') {
                const nums = activeCalcState.baseVal.split(',').map(n => parseInt(n.trim(), 10)).filter(n => !isNaN(n) && n > 0);
                if (nums.length > 1) {
                    activeCalcState.phase = 2;
                    buildMmcGrid(nums);
                    activeCalcState.activePart = 'right-0';
                }
            } else if (activeCalcState.phase === 2) {
                moveToNextMmcCell(); 
            }
            updateCalcOverlay();
            return;
        }

        if (activeCalcState.operator === 'mdc') {
            if (activeCalcState.phase === 1 && activeCalcState.baseVal !== '') {
                const nums = activeCalcState.baseVal.split(',').map(n => parseInt(n.trim(), 10)).filter(n => !isNaN(n) && n > 0);
                if (nums.length > 1) {
                    activeCalcState.phase = 2;
                    buildMdcGrid(nums);
                    activeCalcState.activePart = 'right-0';
                }
            } else if (activeCalcState.phase === 2) {
                moveToNextMdcCell(); 
            }
            updateCalcOverlay();
            return;
        }

        if (activeCalcState.operator === 'roman') {
            if (activeCalcState.phase === 1 && activeCalcState.baseVal !== '') {
                const num = parseInt(activeCalcState.baseVal, 10);
                if (num > 0 && num <= 3999) {
                    activeCalcState.phase = 2;
                    let m = Math.floor(num / 1000) * 1000;
                    let c = Math.floor((num % 1000) / 100) * 100;
                    let d = Math.floor((num % 100) / 10) * 10;
                    let u = num % 10;
                    const parts = [m, c, d, u].filter(x => x > 0);
                    
                    activeCalcState.decomposed = parts;
                    activeCalcState.expectedParts = parts.map(x => convertToRoman(x));
                    activeCalcState.expectedFinal = convertToRoman(num);
                    activeCalcState.userParts = new Array(parts.length).fill('');
                    activeCalcState.activePart = 'ans-0';
                }
            } else if (activeCalcState.phase === 2) {
                if (activeCalcState.activePart.startsWith('ans-')) {
                    let idx = parseInt(activeCalcState.activePart.split('-')[1]);
                    if (idx < activeCalcState.decomposed.length - 1) {
                        activeCalcState.activePart = `ans-${idx + 1}`;
                    } else {
                        activeCalcState.activePart = 'result';
                    }
                } else if (activeCalcState.activePart === 'result') {
                    finalizeCalc(); 
                }
            }
            updateCalcOverlay();
            return;
        }

        if (activeCalcState.operator === 'decimal') {
            if (activeCalcState.phase === 1 && activeCalcState.baseVal !== '') {
                activeCalcState.phase = 2;
                activeCalcState.activePart = 'add-0';
            } else if (activeCalcState.phase === 2) {
                if (activeCalcState.activePart.startsWith('add-')) {
                    let idx = parseInt(activeCalcState.activePart.split('-')[1]);
                    if (idx < activeCalcState.baseVal.length - 1) {
                        activeCalcState.activePart = `add-${idx + 1}`;
                    } else {
                        activeCalcState.activePart = 'mult-0';
                    }
                } else if (activeCalcState.activePart.startsWith('mult-')) {
                    let idx = parseInt(activeCalcState.activePart.split('-')[1]);
                    if (idx < activeCalcState.baseVal.length - 1) {
                        activeCalcState.activePart = `mult-${idx + 1}`;
                    } else {
                        finalizeCalc();
                    }
                }
            }
            updateCalcOverlay();
            return;
        }

        if (activeCalcState.operator === 'graf-coluna') {
            handleGrafColunaKeydown(e);
            return;
        }

        if (activeCalcState.operator === 'graf-segmento') {
            handleGrafSegmentoKeydown(e);
            return;
        }

        if (activeCalcState.operator === 'arredondamento') {
            handleArredondamentoKeydown(e);
            return;
        }
	
	    if (activeCalcState.operator === 'expressao') {
            handleExpressaoKeydown(e);
            return;
        }

        if (activeCalcState.operator === 'geo-basica') {
            handleGeoBasicaKeydown(e);
            return;
        }
        if (activeCalcState.operator === 'solidos-3d') {
            handleSolidos3DKeydown(e);
            return;
        }
        if (activeCalcState.operator === 'fracao') {
            handleFracaoKeydown(e);
            return;
        }
        if (activeCalcState.operator === 'equiv') {
            handleEquivKeydown(e);
            return;
        }
        finalizeCalc();
        return;
    }

    if (activeCalcState.operator === '/') handleDivKeydown(e);
    else if (activeCalcState.operator === '*') handleMulKeydown(e);
    else if (activeCalcState.operator === '^') handlePowKeydown(e);
    else if (activeCalcState.operator === '√') handleRootKeydown(e);
    else if (activeCalcState.operator === 'multiples') handleMultiplesKeydown(e);
    else if (activeCalcState.operator === 'divisors') handleDivisorsKeydown(e);
    else if (activeCalcState.operator === 'divisibility') handleDivisibilityKeydown(e);
    else if (activeCalcState.operator === 'primes') handlePrimesKeydown(e);
    else if (activeCalcState.operator === 'mmc') handleMmcKeydown(e); 
    else if (activeCalcState.operator === 'mdc') handleMdcKeydown(e); 
    else if (activeCalcState.operator === 'roman') handleRomanKeydown(e);
    else if (activeCalcState.operator === 'decimal') handleDecimalKeydown(e);
    else if (activeCalcState.operator === 'graf-coluna') handleGrafColunaKeydown(e);
    else if (activeCalcState.operator === 'graf-segmento') handleGrafSegmentoKeydown(e);
    else if (activeCalcState.operator === 'arredondamento') handleArredondamentoKeydown(e);
    else if (activeCalcState.operator === 'expressao') handleExpressaoKeydown(e);
    else if (activeCalcState.operator === 'geo-basica') handleGeoBasicaKeydown(e);
    else if (activeCalcState.operator === 'solidos-3d') handleSolidos3DKeydown(e);
    else if (activeCalcState.operator === 'fracao') handleFracaoKeydown(e);
    else if (activeCalcState.operator === 'equiv') handleEquivKeydown(e);
    else if (activeCalcState.operator === 'frac-add-sub') handleFracAddSubKeydown(e);
    else if (activeCalcState.operator === 'numero-misto') handleMistoKeydown(e);
    else if (activeCalcState.operator === 'frac-mult-div') handleFracMultDivKeydown(e);
    else if (activeCalcState.operator === 'reta-decimal') handleRetaDecimalKeydown(e);
    else if (activeCalcState.operator === 'cartesiano') handleCartesianoKeydown(e);
    else if (activeCalcState.operator === 'perimetro') handlePerimetroKeydown(e);
    else if (activeCalcState.operator === 'massa-conversao' || activeCalcState.operator === 'capacidade-conversao') handleMassaConversaoKeydown(e);
    else if (activeCalcState.operator === 'tempo-temp') handleTempoTempKeydown(e);
    else if (activeCalcState.operator === 'volume') handleVolumeKeydown(e);
    else if (activeCalcState.operator === 'sequencias-7ano') { if (typeof handleSeq7AnoKeydown === 'function') handleSeq7AnoKeydown(e); }
    else if (activeCalcState.operator === 'divisores-7ano') { if (typeof handleDivisores7AnoKeydown === 'function') handleDivisores7AnoKeydown(e); }
    else if (activeCalcState.operator === 'criterios-7ano') { if (typeof handleCriterios7AnoKeydown === 'function') handleCriterios7AnoKeydown(e); }
    else if (activeCalcState.operator === 'multiplos-7ano') { if (typeof handleMultiplos7AnoKeydown === 'function') handleMultiplos7AnoKeydown(e); }
    else if (activeCalcState.operator === 'primes-7ano') { if (typeof handlePrimes7AnoKeydown === 'function') handlePrimes7AnoKeydown(e); }
    else if (activeCalcState.operator === 'fatoracao-7ano') { if (typeof handleFatoracao7AnoKeydown === 'function') handleFatoracao7AnoKeydown(e); }
    else if (activeCalcState.operator === 'mdc-7ano') { if (typeof handleMdc7AnoKeydown === 'function') handleMdc7AnoKeydown(e); }
    else if (activeCalcState.operator === 'mmc-7ano') { if (typeof handleMmc7AnoKeydown === 'function') handleMmc7AnoKeydown(e); }
    else if (activeCalcState.operator === 'reta-z-7ano') { if (typeof handleRetaZ7AnoKeydown === 'function') handleRetaZ7AnoKeydown(e); }
    else if (activeCalcState.operator === 'modulo-7ano') { if (typeof handleModulo7AnoKeydown === 'function') handleModulo7AnoKeydown(e); }
    else if (activeCalcState.operator === 'algebrica-7ano') { if (typeof handleAlgebrica7AnoKeydown === 'function') handleAlgebrica7AnoKeydown(e); }
    else if (activeCalcState.operator === 'potencia-z-7ano') { if (typeof handlePotenciaZ7AnoKeydown === 'function') handlePotenciaZ7AnoKeydown(e); }
    else if (activeCalcState.operator === 'raiz-z-7ano') { if (typeof handleRaizZ7AnoKeydown === 'function') handleRaizZ7AnoKeydown(e); }
    else if (activeCalcState.operator === 'simetria-7ano') { if (typeof handleSimetria7AnoKeydown === 'function') handleSimetria7AnoKeydown(e); }
    else if (activeCalcState.operator === 'ampliacao-7ano') { if (typeof handleAmpliacao7AnoKeydown === 'function') handleAmpliacao7AnoKeydown(e); }
    else if (activeCalcState.operator === 'cartesiano-7ano') { if (typeof handleCartesiano7AnoKeydown === 'function') handleCartesiano7AnoKeydown(e); }
    else if (activeCalcState.operator === 'conceitos-reta-7ano') { if (typeof handleConceitosReta7AnoKeydown === 'function') handleConceitosReta7AnoKeydown(e); }
    else if (activeCalcState.operator === 'adicao-racionais-7ano') { if (typeof handleAdicaoRacionais7AnoKeydown === 'function') handleAdicaoRacionais7AnoKeydown(e); }
    else if (activeCalcState.operator === 'mult-div-racionais-7ano') { if (typeof handleMultDivRacionais7AnoKeydown === 'function') handleMultDivRacionais7AnoKeydown(e); }
    else if (activeCalcState.operator === 'pot-raiz-racionais-7ano') { if (typeof handlePotRaizRacionais7AnoKeydown === 'function') handlePotRaizRacionais7AnoKeydown(e); }
    else if (activeCalcState.operator === 'medias-7ano') { if (typeof handleMedias7AnoKeydown === 'function') handleMedias7AnoKeydown(e); }
    else if (activeCalcState.operator === 'expr-algebricas-7ano') { if (typeof handleExprAlgebricas7AnoKeydown === 'function') handleExprAlgebricas7AnoKeydown(e); }
    else if (activeCalcState.operator === 'igualdade-7ano') { if (typeof handleIgualdade7AnoKeydown === 'function') handleIgualdade7AnoKeydown(e); }
    else if (activeCalcState.operator === 'eq1grau-7ano') { if (typeof handleEq1Grau7AnoKeydown === 'function') handleEq1Grau7AnoKeydown(e); }
    else if (activeCalcState.operator === 'prob-eq-7ano') { if (typeof handleProbEq7AnoKeydown === 'function') handleProbEq7AnoKeydown(e); }
    else if (activeCalcState.operator === 'classif-angulos-7ano') { if (typeof handleClassifAngulos7AnoKeydown === 'function') handleClassifAngulos7AnoKeydown(e); }
    else if (activeCalcState.operator === 'rel-angulos-7ano') { if (typeof handleRelAngulos7AnoKeydown === 'function') handleRelAngulos7AnoKeydown(e); }
    else if (activeCalcState.operator === 'transversais-7ano') { if (typeof handleTransversais7AnoKeydown === 'function') handleTransversais7AnoKeydown(e); }
    else if (activeCalcState.operator === 'triangulos-7ano') { if (typeof handleTriangulos7AnoKeydown === 'function') handleTriangulos7AnoKeydown(e); }
    else if (activeCalcState.operator === 'poligonos-reg-7ano') { if (typeof handlePoligonosReg7AnoKeydown === 'function') handlePoligonosReg7AnoKeydown(e); }
    else if (activeCalcState.operator === 'circunferencia-7ano') { if (typeof handleCircunferencia7AnoKeydown === 'function') handleCircunferencia7AnoKeydown(e); }
    else if (activeCalcState.operator === 'construcoes-7ano') { if (typeof handleConstrucoes7AnoKeydown === 'function') handleConstrucoes7AnoKeydown(e); }
    else if (activeCalcState.operator === 'raiz-eq-7ano') { if (typeof handleRaizEq7AnoKeydown === 'function') handleRaizEq7AnoKeydown(e); }
    else if (activeCalcState.operator === 'vertice-9ano') { if (typeof handleVertice9AnoKeydown === 'function') handleVertice9AnoKeydown(e); }
    else if (activeCalcState.operator === 'zero-quad-9ano') { if (typeof handleZeroQuad9AnoKeydown === 'function') handleZeroQuad9AnoKeydown(e); }
    else if (activeCalcState.operator === 'func-quad-9ano') { if (typeof handleFuncQuad9AnoKeydown === 'function') handleFuncQuad9AnoKeydown(e); }
    else if (activeCalcState.operator === 'zero-afim-9ano') { if (typeof handleZeroAfim9AnoKeydown === 'function') handleZeroAfim9AnoKeydown(e); }
    else if (activeCalcState.operator === 'func-afim-9ano') { if (typeof handleFuncAfim9AnoKeydown === 'function') handleFuncAfim9AnoKeydown(e); }
    else if (activeCalcState.operator === 'dominio-9ano') { if (typeof handleDomImg9AnoKeydown === 'function') handleDomImg9AnoKeydown(e); }
    else if (activeCalcState.operator === 'volume-9ano') { if (typeof handleVolume9AnoKeydown === 'function') handleVolume9AnoKeydown(e); }
    else if (activeCalcState.operator === 'proj-ort-9ano') { if (typeof handleProjOrt9AnoKeydown === 'function') handleProjOrt9AnoKeydown(e); }
    else if (activeCalcState.operator === 'area-circ-9ano') { if (typeof handleAreaCirc9AnoKeydown === 'function') handleAreaCirc9AnoKeydown(e); }
    else if (activeCalcState.operator === 'area-polig-9ano') { if (typeof handleAreaPolig9AnoKeydown === 'function') handleAreaPolig9AnoKeydown(e); }
    else if (activeCalcState.operator === 'razao-7ano') { if (typeof handleRazao7AnoKeydown === 'function') handleRazao7AnoKeydown(e); }
    else if (activeCalcState.operator === 'proporcao-7ano') { if (typeof handleProporcao7AnoKeydown === 'function') handleProporcao7AnoKeydown(e); }
    else if (activeCalcState.operator === 'regra3-simples-7ano') { if (typeof handleRegra3Simples7AnoKeydown === 'function') handleRegra3Simples7AnoKeydown(e); }
    else if (activeCalcState.operator === 'regra3-comp-7ano') { if (typeof handleRegra3Comp7AnoKeydown === 'function') handleRegra3Comp7AnoKeydown(e); }
    else if (activeCalcState.operator === 'porcentagem-7ano') { if (typeof handlePorcentagem7AnoKeydown === 'function') handlePorcentagem7AnoKeydown(e); }
    else if (activeCalcState.operator === 'probabilidade-7ano') { if (typeof handleProbabilidade7AnoKeydown === 'function') handleProbabilidade7AnoKeydown(e); }
    else if (activeCalcState.operator === 'estatistica-7ano') { if (typeof handleEstatistica7AnoKeydown === 'function') handleEstatistica7AnoKeydown(e); }
    else if (activeCalcState.operator === 'area-ret-7ano') { if (typeof handleAreaRet7AnoKeydown === 'function') handleAreaRet7AnoKeydown(e); }
    else if (activeCalcState.operator === 'area-polig-7ano') { if (typeof handleAreaPolig7AnoKeydown === 'function') handleAreaPolig7AnoKeydown(e); }
    else if (activeCalcState.operator === 'volume-7ano') { if (typeof handleVolume7AnoKeydown === 'function') handleVolume7AnoKeydown(e); }
    else if (activeCalcState.operator === 'unid-volume-7ano') { if (typeof handleUnidVolume7AnoKeydown === 'function') handleUnidVolume7AnoKeydown(e); }
    else if (activeCalcState.operator === 'regra3-simples-8ano') { if (typeof handleRegra3Simples8AnoKeydown === 'function') handleRegra3Simples8AnoKeydown(e); }
    else if (activeCalcState.operator === 'regra3-comp-8ano') { if (typeof handleRegra3Comp8AnoKeydown === 'function') handleRegra3Comp8AnoKeydown(e); }
    else if (activeCalcState.operator === 'razoes-esp-8ano') { if (typeof handleRazoesEsp8AnoKeydown === 'function') handleRazoesEsp8AnoKeydown(e); }
    else if (activeCalcState.operator === 'grandezas-8ano') { if (typeof handleGrandezas8AnoKeydown === 'function') handleGrandezas8AnoKeydown(e); }
    else if (activeCalcState.operator === 'volume-8ano') { if (typeof handleVolume8AnoKeydown === 'function') handleVolume8AnoKeydown(e); }
    else if (activeCalcState.operator === 'raiz-enesima-8ano') { if (typeof handleRaizEnesima8AnoKeydown === 'function') handleRaizEnesima8AnoKeydown(e); }
    else if (activeCalcState.operator === 'capacidade-8ano') { if (typeof handleCapacidade8AnoKeydown === 'function') handleCapacidade8AnoKeydown(e); }
    else if (activeCalcState.operator === 'transversais1-9ano') { if (typeof handleTransversais19AnoKeydown === 'function') handleTransversais19AnoKeydown(e); }
    else if (activeCalcState.operator === 'transversais2-9ano') { if (typeof handleTransversais29AnoKeydown === 'function') handleTransversais29AnoKeydown(e); }
    else if (activeCalcState.operator === 'pos-reta-9ano') { if (typeof handlePosReta9AnoKeydown === 'function') handlePosReta9AnoKeydown(e); }
    else if (activeCalcState.operator === 'ang-central-9ano') { if (typeof handleAngCentral9AnoKeydown === 'function') handleAngCentral9AnoKeydown(e); }
    else if (activeCalcState.operator === 'ang-inscrito-9ano') { if (typeof handleAngInscrito9AnoKeydown === 'function') handleAngInscrito9AnoKeydown(e); }
    else if (activeCalcState.operator === 'vertice-ext-9ano') { if (typeof handleVerticeExt9AnoKeydown === 'function') handleVerticeExt9AnoKeydown(e); }
    else if (activeCalcState.operator === 'razao-seg-9ano') { if (typeof handleRazaoSeg9AnoKeydown === 'function') handleRazaoSeg9AnoKeydown(e); }
    else if (activeCalcState.operator === 'feixe-paralelas-9ano') { if (typeof handleFeixeParalelas9AnoKeydown === 'function') handleFeixeParalelas9AnoKeydown(e); }
    else if (activeCalcState.operator === 'teorema-tales-9ano') { if (typeof handleTeoremaTales9AnoKeydown === 'function') handleTeoremaTales9AnoKeydown(e); }
    else if (activeCalcState.operator === 'tales-tri-9ano') { if (typeof handleTalesTri9AnoKeydown === 'function') handleTalesTri9AnoKeydown(e); }
    else if (activeCalcState.operator === 'bissetriz-9ano') { if (typeof handleBissetriz9AnoKeydown === 'function') handleBissetriz9AnoKeydown(e); }
    else if (activeCalcState.operator === 'polig-semelh-9ano') { if (typeof handlePoligSemelh9AnoKeydown === 'function') handlePoligSemelh9AnoKeydown(e); }
    else if (activeCalcState.operator === 'tri-semelh-9ano') { if (typeof handleTriSemelh9AnoKeydown === 'function') handleTriSemelh9AnoKeydown(e); }
    else if (activeCalcState.operator === 'porc-juros-9ano') { if (typeof handlePorcJuros9AnoKeydown === 'function') handlePorcJuros9AnoKeydown(e); }
    else if (activeCalcState.operator === 'eventos-prob-9ano') { if (typeof handleEventosProb9AnoKeydown === 'function') handleEventosProb9AnoKeydown(e); }
    else if (activeCalcState.operator === 'analise-graficos-9ano') { if (typeof handleAnaliseGraficos9AnoKeydown === 'function') handleAnaliseGraficos9AnoKeydown(e); }
    else if (activeCalcState.operator === 'plan-pesquisa-9ano') { if (typeof handlePlanPesquisa9AnoKeydown === 'function') handlePlanPesquisa9AnoKeydown(e); }
    else if (activeCalcState.operator === 'teo-pitagoras-9ano') { if (typeof handleTeoPitagoras9AnoKeydown === 'function') handleTeoPitagoras9AnoKeydown(e); }
    else if (activeCalcState.operator === 'aplic-pitagoras-9ano') { if (typeof handleAplicPitagoras9AnoKeydown === 'function') handleAplicPitagoras9AnoKeydown(e); }
    else if (activeCalcState.operator === 'rel-triang-9ano') { if (typeof handleRelTriang9AnoKeydown === 'function') handleRelTriang9AnoKeydown(e); }
    else if (activeCalcState.operator === 'comp-arco-9ano') { if (typeof handleCompArco9AnoKeydown === 'function') handleCompArco9AnoKeydown(e); }
    else if (activeCalcState.operator === 'rel-cordas-9ano') { if (typeof handleRelCordas9AnoKeydown === 'function') handleRelCordas9AnoKeydown(e); }
    else if (activeCalcState.operator === 'sec-tang-9ano') { if (typeof handleSecTang9AnoKeydown === 'function') handleSecTang9AnoKeydown(e); }
    else if (activeCalcState.operator === 'polig-ins-9ano') { if (typeof handlePoligIns9AnoKeydown === 'function') handlePoligIns9AnoKeydown(e); }
    else if (activeCalcState.operator === 'const-polig-9ano') { if (typeof handleConstPolig9AnoKeydown === 'function') handleConstPolig9AnoKeydown(e); }
    else if (activeCalcState.operator === 'conjuntos-1em') { if (typeof handleConjuntos1EmKeydown === 'function') handleConjuntos1EmKeydown(e); }
    else if (activeCalcState.operator === 'op-conjuntos-1em') { if (typeof handleOpConjuntos1EmKeydown === 'function') handleOpConjuntos1EmKeydown(e); }
    else if (activeCalcState.operator === 'conj-num-1em') { if (typeof handleConjNum1EmKeydown === 'function') handleConjNum1EmKeydown(e); }
    else if (activeCalcState.operator === 'intervalos-1em') { if (typeof handleIntervalos1EmKeydown === 'function') handleIntervalos1EmKeydown(e); }
    else if (activeCalcState.operator === 'op-interv-1em') { if (typeof handleOpInterv1EmKeydown === 'function') handleOpInterv1EmKeydown(e); }
    else if (activeCalcState.operator === 'venn-1em') { if (typeof handleVenn1EmKeydown === 'function') handleVenn1EmKeydown(e); }
    else if (activeCalcState.operator === 'prod-cartesiano-1em') { if (typeof handleProdCartesiano1EmKeydown === 'function') handleProdCartesiano1EmKeydown(e); }
    else if (activeCalcState.operator === 'conceito-funcao-1em') { if (typeof handleConceitoFuncao1EmKeydown === 'function') handleConceitoFuncao1EmKeydown(e); }
    else if (activeCalcState.operator === 'analise-grafica-1em') { if (typeof handleAnaliseGrafica1EmKeydown === 'function') handleAnaliseGrafica1EmKeydown(e); }
    else if (activeCalcState.operator === 'crescimento-1em') { if (typeof handleCrescimento1EmKeydown === 'function') handleCrescimento1EmKeydown(e); }
    else if (activeCalcState.operator === 'raizes-1em') { if (typeof handleRaizes1EmKeydown === 'function') handleRaizes1EmKeydown(e); }
    else if (activeCalcState.operator === 'tipos-funcoes-1em') { if (typeof handleTiposFuncoes1EmKeydown === 'function') handleTiposFuncoes1EmKeydown(e); }
    else if (activeCalcState.operator === 'func-composta-1em') { if (typeof handleFuncComposta1EmKeydown === 'function') handleFuncComposta1EmKeydown(e); }
    else if (activeCalcState.operator === 'func-inversa-1em') { if (typeof handleFuncInversa1EmKeydown === 'function') handleFuncInversa1EmKeydown(e); }
    else if (activeCalcState.operator === 'afim-graf-1em') { if (typeof handleAfimGraf1EmKeydown === 'function') handleAfimGraf1EmKeydown(e); }
    else if (activeCalcState.operator === 'afim-sinal-1em') { if (typeof handleAfimSinal1EmKeydown === 'function') handleAfimSinal1EmKeydown(e); }
    else if (activeCalcState.operator === 'ineq1-1em') { if (typeof handleIneq11EmKeydown === 'function') handleIneq11EmKeydown(e); }
    else if (activeCalcState.operator === 'quad-graf-1em') { if (typeof handleQuadGraf1EmKeydown === 'function') handleQuadGraf1EmKeydown(e); }
    else if (activeCalcState.operator === 'vertice-parabola-1em') { if (typeof handleVertice1EmKeydown === 'function') handleVertice1EmKeydown(e); }
    else if (activeCalcState.operator === 'quad-sinal-1em') { if (typeof handleQuadSinal1EmKeydown === 'function') handleQuadSinal1EmKeydown(e); }
    else if (activeCalcState.operator === 'ineq2-1em') { if (typeof handleIneq21EmKeydown === 'function') handleIneq21EmKeydown(e); }
    else if (activeCalcState.operator === 'afim-lei-1em') { if (typeof handleAfimLei1EmKeydown === 'function') handleAfimLei1EmKeydown(e); }
    else if (activeCalcState.operator === 'modular-1em') { if (typeof handleModular1EmKeydown === 'function') handleModular1EmKeydown(e); }
    else if (activeCalcState.operator === 'rev-potencias-1em') { if (typeof handleRevPot1EmKeydown === 'function') handleRevPot1EmKeydown(e); }
    else if (activeCalcState.operator === 'eq-exp-1em') { if (typeof handleEqExp1EmKeydown === 'function') handleEqExp1EmKeydown(e); }
    else if (activeCalcState.operator === 'func-exp-1em') { if (typeof handleFuncExp1EmKeydown === 'function') handleFuncExp1EmKeydown(e); }
    else if (activeCalcState.operator === 'aplic-exp-1em') { if (typeof handleAplicExp1EmKeydown === 'function') handleAplicExp1EmKeydown(e); }
    else if (activeCalcState.operator === 'ineq-exp-1em') { if (typeof handleIneqExp1EmKeydown === 'function') handleIneqExp1EmKeydown(e); }
    else if (activeCalcState.operator === 'log-def-1em') { if (typeof handleLogDef1EmKeydown === 'function') handleLogDef1EmKeydown(e); }
    else if (activeCalcState.operator === 'log-prop-1em') { if (typeof handleLogProp1EmKeydown === 'function') handleLogProp1EmKeydown(e); }
    else if (activeCalcState.operator === 'log-mudanca-1em') { if (typeof handleLogMudanca1EmKeydown === 'function') handleLogMudanca1EmKeydown(e); }
    else if (activeCalcState.operator === 'eq-log-1em') { if (typeof handleEqLog1EmKeydown === 'function') handleEqLog1EmKeydown(e); }
    else if (activeCalcState.operator === 'func-log-1em') { if (typeof handleFuncLog1EmKeydown === 'function') handleFuncLog1EmKeydown(e); }
    else if (activeCalcState.operator === 'aplic-log-1em') { if (typeof handleAplicLog1EmKeydown === 'function') handleAplicLog1EmKeydown(e); }
    else if (activeCalcState.operator === 'ineq-log-1em') { if (typeof handleIneqLog1EmKeydown === 'function') handleIneqLog1EmKeydown(e); }
    else if (activeCalcState.operator === 'seq-num-1em') { if (typeof handleSeqNum1EmKeydown === 'function') handleSeqNum1EmKeydown(e); }
    else if (activeCalcState.operator === 'pa-termo-1em') { if (typeof handlePaTermo1EmKeydown === 'function') handlePaTermo1EmKeydown(e); }
    else if (activeCalcState.operator === 'pa-soma-1em') { if (typeof handlePaSoma1EmKeydown === 'function') handlePaSoma1EmKeydown(e); }
    else if (activeCalcState.operator === 'pg-termo-1em') { if (typeof handlePgTermo1EmKeydown === 'function') handlePgTermo1EmKeydown(e); }
    else if (activeCalcState.operator === 'pg-soma-fin-1em') { if (typeof handlePgSomaFin1EmKeydown === 'function') handlePgSomaFin1EmKeydown(e); }
    else if (activeCalcState.operator === 'pg-soma-inf-1em') { if (typeof handlePgSomaInf1EmKeydown === 'function') handlePgSomaInf1EmKeydown(e); }
    else if (activeCalcState.operator === 'rev-porc-1em') { if (typeof handleRevPorc1EmKeydown === 'function') handleRevPorc1EmKeydown(e); }
    else if (activeCalcState.operator === 'juros-simples-1em') { if (typeof handleJurosSimples1EmKeydown === 'function') handleJurosSimples1EmKeydown(e); }
    else if (activeCalcState.operator === 'juros-comp-1em') { if (typeof handleJurosComp1EmKeydown === 'function') handleJurosComp1EmKeydown(e); }
    else if (activeCalcState.operator === 'ed-fin-1em') { if (typeof handleEdFin1EmKeydown === 'function') handleEdFin1EmKeydown(e); }
    else if (activeCalcState.operator === 'trig-ret-1em') { if (typeof handleTrigRet1EmKeydown === 'function') handleTrigRet1EmKeydown(e); }
    else if (activeCalcState.operator === 'ang-notaveis-1em') { if (typeof handleAngNotaveis1EmKeydown === 'function') handleAngNotaveis1EmKeydown(e); }
    else if (activeCalcState.operator === 'lei-sen-1em') { if (typeof handleLeiSen1EmKeydown === 'function') handleLeiSen1EmKeydown(e); }
    else if (activeCalcState.operator === 'lei-cos-1em') { if (typeof handleLeiCos1EmKeydown === 'function') handleLeiCos1EmKeydown(e); }
    else if (activeCalcState.operator === 'area-irreg-1em') { if (typeof handleAreaIrreg1EmKeydown === 'function') handleAreaIrreg1EmKeydown(e); }
    else if (activeCalcState.operator === 'arcos-angulos-2em') { if (typeof handleArcosAngulos2EmKeydown === 'function') handleArcosAngulos2EmKeydown(e); }
    else if (activeCalcState.operator === 'ciclo-trig-2em') { if (typeof handleCicloTrig2EmKeydown === 'function') handleCicloTrig2EmKeydown(e); }
    else if (activeCalcState.operator === 'razoes-ciclo-2em') { if (typeof handleRazoesCiclo2EmKeydown === 'function') handleRazoesCiclo2EmKeydown(e); }
    else if (activeCalcState.operator === 'rel-fund-2em') { if (typeof handleRelFund2EmKeydown === 'function') handleRelFund2EmKeydown(e); }
    else if (activeCalcState.operator === 'red-quad-2em') { if (typeof handleRedQuad2EmKeydown === 'function') handleRedQuad2EmKeydown(e); }
    else if (activeCalcState.operator === 'identidades-trig-2em') { if (typeof handleIdentidadesTrig2EmKeydown === 'function') handleIdentidadesTrig2EmKeydown(e); }
    else if (activeCalcState.operator === 'func-seno-2em') { if (typeof handleFuncSeno2EmKeydown === 'function') handleFuncSeno2EmKeydown(e); }
    else if (activeCalcState.operator === 'func-cos-2em') { if (typeof handleFuncCos2EmKeydown === 'function') handleFuncCos2EmKeydown(e); }
    else if (activeCalcState.operator === 'func-tan-2em') { if (typeof handleFuncTan2EmKeydown === 'function') handleFuncTan2EmKeydown(e); }
    else if (activeCalcState.operator === 'transf-graf-2em') { if (typeof handleTransfGraf2EmKeydown === 'function') handleTransfGraf2EmKeydown(e); }
    else if (activeCalcState.operator === 'sec-csc-cot-2em') { if (typeof handleSecCscCot2EmKeydown === 'function') handleSecCscCot2EmKeydown(e); }
    else if (activeCalcState.operator === 'adic-arcos-2em') { if (typeof handleAdicArcos2EmKeydown === 'function') handleAdicArcos2EmKeydown(e); }
    else if (activeCalcState.operator === 'arco-duplo-2em') { if (typeof handleArcoDuplo2EmKeydown === 'function') handleArcoDuplo2EmKeydown(e); }
    else if (activeCalcState.operator === 'eq-trig-2em') { if (typeof handleEqTrig2EmKeydown === 'function') handleEqTrig2EmKeydown(e); }
    else if (activeCalcState.operator === 'ineq-trig-2em') { if (typeof handleIneqTrig2EmKeydown === 'function') handleIneqTrig2EmKeydown(e); }
    else if (activeCalcState.operator === 'conceitos-espacial-2em') { if (typeof handleConceitos2EmKeydown === 'function') handleConceitos2EmKeydown(e); }
    else if (activeCalcState.operator === 'posicoes-espacial-2em') { if (typeof handlePosicoes2EmKeydown === 'function') handlePosicoes2EmKeydown(e); }
    else if (activeCalcState.operator === 'poliedros-2em') { if (typeof handlePoliedros2EmKeydown === 'function') handlePoliedros2EmKeydown(e); }
    else if (activeCalcState.operator === 'euler-2em') { if (typeof handleEuler2EmKeydown === 'function') handleEuler2EmKeydown(e); }
    else if (activeCalcState.operator === 'platao-2em') { if (typeof handlePlatao2EmKeydown === 'function') handlePlatao2EmKeydown(e); }
    else if (activeCalcState.operator === 'prismas-2em') { if (typeof handlePrismas2EmKeydown === 'function') handlePrismas2EmKeydown(e); }
    else if (activeCalcState.operator === 'cubo-paralelepipedo-2em') { if (typeof handleCuboParalelepipedo2EmKeydown === 'function') handleCuboParalelepipedo2EmKeydown(e); }
    else if (activeCalcState.operator === 'piramides-2em') { if (typeof handlePiramides2EmKeydown === 'function') handlePiramides2EmKeydown(e); }
    else if (activeCalcState.operator === 'tronco-piramide-2em') { if (typeof handleTroncoPiramide2EmKeydown === 'function') handleTroncoPiramide2EmKeydown(e); }
    else if (activeCalcState.operator === 'cilindros-2em') { if (typeof handleCilindros2EmKeydown === 'function') handleCilindros2EmKeydown(e); }
    else if (activeCalcState.operator === 'cones-2em') { if (typeof handleCones2EmKeydown === 'function') handleCones2EmKeydown(e); }
          else if (activeCalcState.operator === 'tronco-cone-2em') { if (typeof handleTroncoCone2EmKeydown === 'function') handleTroncoCone2EmKeydown(e); }
          else if (activeCalcState.operator === 'esferas-2em') { if (typeof handleEsferas2EmKeydown === 'function') handleEsferas2EmKeydown(e); }
          else if (activeCalcState.operator === 'partes-esfera-2em') { if (typeof handlePartesEsfera2EmKeydown === 'function') handlePartesEsfera2EmKeydown(e); }
          else if (activeCalcState.operator === 'matrizes-def-2em') { if (typeof handleMatrizesDef2EmKeydown === 'function') handleMatrizesDef2EmKeydown(e); }
          else if (activeCalcState.operator === 'op-mat-2em') { if (typeof handleOpMat2EmKeydown === 'function') handleOpMat2EmKeydown(e); }
          else if (activeCalcState.operator === 'mult-mat-2em') { if (typeof handleMultMat2EmKeydown === 'function') handleMultMat2EmKeydown(e); }
          else if (activeCalcState.operator === 'inversa-2em') { if (typeof handleInversa2EmKeydown === 'function') handleInversa2EmKeydown(e); }
          else if (activeCalcState.operator === 'det-sar-2em') { if (typeof handleDetSar2EmKeydown === 'function') handleDetSar2EmKeydown(e); }
          else if (activeCalcState.operator === 'laplace-2em') { if (typeof handleLaplace2EmKeydown === 'function') handleLaplace2EmKeydown(e); }
          else if (activeCalcState.operator === 'sist-lin-intro-2em') { if (typeof handleSistLinIntro2EmKeydown === 'function') handleSistLinIntro2EmKeydown(e); }
          else if (activeCalcState.operator === 'gauss-2em') { if (typeof handleGauss2EmKeydown === 'function') handleGauss2EmKeydown(e); }
          else if (activeCalcState.operator === 'cramer-2em') { if (typeof handleCramer2EmKeydown === 'function') handleCramer2EmKeydown(e); }
          else if (activeCalcState.operator === 'discussao-2em') { if (typeof handleDiscussao2EmKeydown === 'function') handleDiscussao2EmKeydown(e); }
          else if (activeCalcState.operator === 'pfc-2em') { if (typeof handlePfc2EmKeydown === 'function') handlePfc2EmKeydown(e); }
          else if (activeCalcState.operator === 'perm-2em') { if (typeof handlePerm2EmKeydown === 'function') handlePerm2EmKeydown(e); }
          else if (activeCalcState.operator === 'arr-comb-2em') { if (typeof handleArrComb2EmKeydown === 'function') handleArrComb2EmKeydown(e); }
          else if (activeCalcState.operator === 'prob-cond-2em') { if (typeof handleProbCond2EmKeydown === 'function') handleProbCond2EmKeydown(e); }
          else if (activeCalcState.operator === 'prob-av-2em') { if (typeof handleProbAv2EmKeydown === 'function') handleProbAv2EmKeydown(e); }
          else if (activeCalcState.operator === 'binomio-2em') { if (typeof handleBinomio2EmKeydown === 'function') handleBinomio2EmKeydown(e); }
          else if (activeCalcState.operator === 'prob-uniao-2em') { if (typeof handleProbUniao2EmKeydown === 'function') handleProbUniao2EmKeydown(e); }
          else if (activeCalcState.operator === 'prob-binomial-2em') { if (typeof handleProbBinomial2EmKeydown === 'function') handleProbBinomial2EmKeydown(e); }
          else if (activeCalcState.operator === 'rev-afim-quad-3em') { if (typeof handleRevAfimQuad3EmKeydown === 'function') handleRevAfimQuad3EmKeydown(e); }
          else if (activeCalcState.operator === 'exponencial-3em') { if (typeof handleExponencial3EmKeydown === 'function') handleExponencial3EmKeydown(e); }
          else if (activeCalcState.operator === 'logaritmica-3em') { if (typeof handleLogaritmica3EmKeydown === 'function') handleLogaritmica3EmKeydown(e); }
          else if (activeCalcState.operator === 'trigonometricas-3em') { if (typeof handleTrigonometricas3EmKeydown === 'function') handleTrigonometricas3EmKeydown(e); }
          else if (activeCalcState.operator === 'variacao-3em') { if (typeof handleVariacao3EmKeydown === 'function') handleVariacao3EmKeydown(e); }
          else if (activeCalcState.operator === 'perimetros-3em') { if (typeof handlePerimetros3EmKeydown === 'function') handlePerimetros3EmKeydown(e); }
          else if (activeCalcState.operator === 'quad-ret-tri-3em') { if (typeof handleQuadRetTri3EmKeydown === 'function') handleQuadRetTri3EmKeydown(e); }
          else if (activeCalcState.operator === 'trap-para-3em') { if (typeof handleTrapPara3EmKeydown === 'function') handleTrapPara3EmKeydown(e); }
          else if (activeCalcState.operator === 'circulo-3em') { if (typeof handleCirculo3EmKeydown === 'function') handleCirculo3EmKeydown(e); }
          else if (activeCalcState.operator === 'ponto-3em') { if (typeof handlePonto3EmKeydown === 'function') handlePonto3EmKeydown(e); }
          else if (activeCalcState.operator === 'reta-2pontos-3em') { if (typeof handleReta2Pontos3EmKeydown === 'function') handleReta2Pontos3EmKeydown(e); }
          else if (activeCalcState.operator === 'reta-inclinacao-3em') { if (typeof handleRetaInclinacao3EmKeydown === 'function') handleRetaInclinacao3EmKeydown(e); }
          else if (activeCalcState.operator === 'dist-pontos-3em') { if (typeof handleDistPontos3EmKeydown === 'function') handleDistPontos3EmKeydown(e); }
          else if (activeCalcState.operator === 'pos-retas-3em') { if (typeof handlePosRetas3EmKeydown === 'function') handlePosRetas3EmKeydown(e); }
          else if (activeCalcState.operator === 'dist-ponto-reta-3em') { if (typeof handleDistPontoReta3EmKeydown === 'function') handleDistPontoReta3EmKeydown(e); }
          else if (activeCalcState.operator === 'circunf-eq-3em') { if (typeof handleCircunfEq3EmKeydown === 'function') handleCircunfEq3EmKeydown(e); }
          else if (activeCalcState.operator === 'circunf-pos-3em') { if (typeof handleCircunfPos3EmKeydown === 'function') handleCircunfPos3EmKeydown(e); }
          else if (activeCalcState.operator === 'conicas-3em') { if (typeof handleConicas3EmKeydown === 'function') handleConicas3EmKeydown(e); }
          else if (activeCalcState.operator === 'pos-retas-espaco-3em') { if (typeof handlePosRetasEspaco3EmKeydown === 'function') handlePosRetasEspaco3EmKeydown(e); }
          else if (activeCalcState.operator === 'pos-reta-plano-3em') { if (typeof handlePosRetaPlano3EmKeydown === 'function') handlePosRetaPlano3EmKeydown(e); }
          else if (activeCalcState.operator === 'pos-planos-3em') { if (typeof handlePosPlanos3EmKeydown === 'function') handlePosPlanos3EmKeydown(e); }
          else if (activeCalcState.operator === 'projecoes-3em') { if (typeof handleProjecoes3EmKeydown === 'function') handleProjecoes3EmKeydown(e); }
          else if (activeCalcState.operator === 'areas-3em') { if (typeof handleAreas3EmKeydown === 'function') handleAreas3EmKeydown(e); }
          else if (activeCalcState.operator === 'vol-prismas-3em') { if (typeof handleVolPrismas3EmKeydown === 'function') handleVolPrismas3EmKeydown(e); }
          else if (activeCalcState.operator === 'vol-piramides-3em') { if (typeof handleVolPiramides3EmKeydown === 'function') handleVolPiramides3EmKeydown(e); }
          else if (activeCalcState.operator === 'tronco-3em') { if (typeof handleTronco3EmKeydown === 'function') handleTronco3EmKeydown(e); }
          else if (activeCalcState.operator === 'cilindros-3em') { if (typeof handleCilindros3EmKeydown === 'function') handleCilindros3EmKeydown(e); }
          else if (activeCalcState.operator === 'cones-3em') { if (typeof handleCones3EmKeydown === 'function') handleCones3EmKeydown(e); }
          else if (activeCalcState.operator === 'esferas-3em') { if (typeof handleEsferas3EmKeydown === 'function') handleEsferas3EmKeydown(e); }
          else if (activeCalcState.operator === 'tronco-cone-3em') { if (typeof handleTroncoCone3EmKeydown === 'function') handleTroncoCone3EmKeydown(e); }
          else if (activeCalcState.operator === 'insc-circ-3em') { if (typeof handleInscCirc3EmKeydown === 'function') handleInscCirc3EmKeydown(e); }
          else if (activeCalcState.operator === 'conceitos-fin-3em') { if (typeof handleConceitosFin3EmKeydown === 'function') handleConceitosFin3EmKeydown(e); }
          else if (activeCalcState.operator === 'juros-simples-3em') { if (typeof handleJurosSimples3EmKeydown === 'function') handleJurosSimples3EmKeydown(e); }
          else if (activeCalcState.operator === 'juros-comp-3em') { if (typeof handleJurosComp3EmKeydown === 'function') handleJurosComp3EmKeydown(e); }
          else if (activeCalcState.operator === 'amortizacao-3em') { if (typeof handleAmortizacao3EmKeydown === 'function') handleAmortizacao3EmKeydown(e); }
          else if (activeCalcState.operator === 'pop-amostra-3em') { if (typeof handlePopAmostra3EmKeydown === 'function') handlePopAmostra3EmKeydown(e); }
          else if (activeCalcState.operator === 'dist-graf-3em') { if (typeof handleDistGraf3EmKeydown === 'function') handleDistGraf3EmKeydown(e); }
          else if (activeCalcState.operator === 'tend-central-3em') { if (typeof handleTendCentral3EmKeydown === 'function') handleTendCentral3EmKeydown(e); }
          else if (activeCalcState.operator === 'dispersao-3em') { if (typeof handleDispersao3EmKeydown === 'function') handleDispersao3EmKeydown(e); }
          else if (activeCalcState.operator === 'fatorial-3em') { if (typeof handleFatorial3EmKeydown === 'function') handleFatorial3EmKeydown(e); }
          else if (activeCalcState.operator === 'arranjo-comb-3em') { if (typeof handleArranjoComb3EmKeydown === 'function') handleArranjoComb3EmKeydown(e); }
          else if (activeCalcState.operator === 'permutacao-3em') { if (typeof handlePermutacao3EmKeydown === 'function') handlePermutacao3EmKeydown(e); }
          else if (activeCalcState.operator === 'complexos-alg-3em') { if (typeof handleComplexosAlg3EmKeydown === 'function') handleComplexosAlg3EmKeydown(e); }
          else if (activeCalcState.operator === 'complexos-trig-3em') { if (typeof handleComplexosTrig3EmKeydown === 'function') handleComplexosTrig3EmKeydown(e); }
          else if (activeCalcState.operator === 'polinomios-op-3em') { if (typeof handlePolinomiosOp3EmKeydown === 'function') handlePolinomiosOp3EmKeydown(e); }
          else if (activeCalcState.operator === 'polinomios-div-3em') { if (typeof handlePolinomiosDiv3EmKeydown === 'function') handlePolinomiosDiv3EmKeydown(e); }
          else if (activeCalcState.operator === 'polinomios-eq-3em') { if (typeof handlePolinomiosEq3EmKeydown === 'function') handlePolinomiosEq3EmKeydown(e); }
          else handleBasicKeydown(e);
}

// =========================================
// CAMADA DE NUMERAÇÃO DINÂMICA DO FUNDO CARTESIANO
// =========================================
(function initCartesianBackgroundNumbers() {
    const STEP = 40; // Mesmo passo de 40px da malha em .bg-cartesian
    const LAYER_ID = 'cartesian-bg-numbers-overlay';
    let resizeObs = null;
    let observedTarget = null;

    function removeLayer() {
        const existing = document.getElementById(LAYER_ID);
        if (existing) existing.remove();
        if (resizeObs && observedTarget) {
            resizeObs.unobserve(observedTarget);
            observedTarget = null;
        }
    }

    function renderCartesianNumbers() {
        const target = document.querySelector('.bg-cartesian');
        if (!target) {
            removeLayer();
            return;
        }

        const isBody = target === document.body || target === document.documentElement;

        let layer = document.getElementById(LAYER_ID);
        if (!layer) {
            layer = document.createElement('div');
            layer.id = LAYER_ID;
            layer.style.pointerEvents = 'none';
            layer.style.userSelect = 'none';
            layer.style.overflow = 'hidden';
            layer.style.zIndex = '1';
        }

        if (isBody) {
            layer.style.position = 'fixed';
            layer.style.left = '0px';
            layer.style.top = '0px';
            layer.style.width = '100vw';
            layer.style.height = '100vh';
            if (layer.parentElement !== document.body) {
                document.body.appendChild(layer);
            }
        } else {
            const targetPos = window.getComputedStyle(target).position;
            if (targetPos === 'static') {
                target.style.position = 'relative';
            }
            layer.style.position = 'absolute';
            layer.style.left = '0px';
            layer.style.top = '0px';
            layer.style.width = '100%';
            layer.style.height = '100%';
            if (layer.parentElement !== target) {
                target.insertBefore(layer, target.firstChild);
            }
        }

        const w = isBody ? window.innerWidth : target.offsetWidth;
        const h = isBody ? window.innerHeight : target.offsetHeight;
        if (w <= 0 || h <= 0) return;

        const cx = w / 2;
        const cy = h / 2;

        let svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block; width:100%; height:100%;">`;

        // Estilo de texto com contorno branco sutil para leitura nítida sobre a malha
        const textStyle = `font-family:'Poppins', sans-serif; font-size:11px; font-weight:700; fill:#111827; paint-order:stroke; stroke:#FFFFFF; stroke-width:3px; stroke-linejoin:round;`;
        const axisLabelStyle = `font-family:'Poppins', sans-serif; font-size:13px; font-weight:900; fill:#111827; paint-order:stroke; stroke:#FFFFFF; stroke-width:3.5px; stroke-linejoin:round;`;

        // Setas nas pontas positivas dos eixos X (direita) e Y (topo)
        svg += `<polygon points="${w - 2},${cy} ${w - 11},${cy - 5} ${w - 11},${cy + 5}" fill="#111827" />`;
        svg += `<text x="${w - 16}" y="${cy - 8}" style="${axisLabelStyle}" text-anchor="end">x</text>`;

        svg += `<polygon points="${cx},2 ${cx - 5},11 ${cx + 5},11" fill="#111827" />`;
        svg += `<text x="${cx + 10}" y="16" style="${axisLabelStyle}" text-anchor="start">y</text>`;

        // Origem (0)
        svg += `<text x="${cx - 6}" y="${cy + 15}" style="${textStyle}" text-anchor="end">0</text>`;

        // Eixo X Positivo (1, 2, 3...)
        for (let i = 1; cx + i * STEP <= w - 22; i++) {
            const x = cx + i * STEP;
            svg += `<line x1="${x}" y1="${cy - 4}" x2="${x}" y2="${cy + 4}" stroke="#111827" stroke-width="1.6" />`;
            svg += `<text x="${x}" y="${cy + 16}" style="${textStyle}" text-anchor="middle">${i}</text>`;
        }

        // Eixo X Negativo (-1, -2, -3...)
        for (let i = 1; cx - i * STEP >= 16; i++) {
            const x = cx - i * STEP;
            svg += `<line x1="${x}" y1="${cy - 4}" x2="${x}" y2="${cy + 4}" stroke="#111827" stroke-width="1.6" />`;
            svg += `<text x="${x}" y="${cy + 16}" style="${textStyle}" text-anchor="middle">-${i}</text>`;
        }

        // Eixo Y Positivo (1, 2, 3... para cima)
        for (let i = 1; cy - i * STEP >= 22; i++) {
            const y = cy - i * STEP;
            svg += `<line x1="${cx - 4}" y1="${y}" x2="${cx + 4}" y2="${y}" stroke="#111827" stroke-width="1.6" />`;
            svg += `<text x="${cx - 8}" y="${y + 4}" style="${textStyle}" text-anchor="end">${i}</text>`;
        }

        // Eixo Y Negativo (-1, -2, -3... para baixo)
        for (let i = 1; cy + i * STEP <= h - 12; i++) {
            const y = cy + i * STEP;
            svg += `<line x1="${cx - 4}" y1="${y}" x2="${cx + 4}" y2="${y}" stroke="#111827" stroke-width="1.6" />`;
            svg += `<text x="${cx - 8}" y="${y + 4}" style="${textStyle}" text-anchor="end">-${i}</text>`;
        }

        svg += `</svg>`;
        layer.innerHTML = svg;

        if (typeof ResizeObserver === 'function' && observedTarget !== target) {
            if (resizeObs && observedTarget) resizeObs.unobserve(observedTarget);
            if (!resizeObs) {
                resizeObs = new ResizeObserver(() => renderCartesianNumbers());
            }
            resizeObs.observe(target);
            observedTarget = target;
        }
    }

    const observer = new MutationObserver(() => {
        renderCartesianNumbers();
    });

    function startCartesianObserver() {
        if (!document.body) return;
        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ['class'],
            subtree: true
        });
        window.addEventListener('resize', renderCartesianNumbers);
        renderCartesianNumbers();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startCartesianObserver);
    } else {
        startCartesianObserver();
    }
})();

// =========================================
// MENU DROPDOWN DE FORMAS, TEXTO E IMAGEM
// =========================================
(function initShapesDropdown() {
    const dropdown = document.getElementById('shapes-dropdown');
    const toggleBtn = document.getElementById('btn-shapes-dropdown');
    const menu = document.getElementById('shapes-dropdown-menu');
    if (!dropdown || !toggleBtn || !menu) return;

    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = menu.style.display === 'flex';
        menu.style.display = isOpen ? 'none' : 'flex';
    });

    menu.addEventListener('click', (e) => {
        if (e.target.closest('button')) {
            menu.style.display = 'none';
        }
    });

    document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target)) {
            menu.style.display = 'none';
        }
    });
})();

// =========================================
// MENU DROPDOWN DE INSTRUMENTOS GEOMÉTRICOS
// =========================================
(function initInstrumentsDropdown() {
    const dropdown = document.getElementById('instruments-dropdown');
    const toggleBtn = document.getElementById('btn-instruments-dropdown');
    const menu = document.getElementById('instruments-dropdown-menu');
    if (!dropdown || !toggleBtn || !menu) return;

    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = menu.style.display === 'flex';
        menu.style.display = isOpen ? 'none' : 'flex';
    });

    menu.addEventListener('click', (e) => {
        if (e.target.closest('button')) {
            menu.style.display = 'none';
        }
    });

    document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target)) {
            menu.style.display = 'none';
        }
    });
})();

// =========================================
// BOTÃO "X" VERMELHO INDIVIDUAL POR FERRAMENTA
// =========================================
(function initUniversalToolCloseButton() {
    if (!document.getElementById('universal-tool-close-style')) {
        const style = document.createElement('style');
        style.id = 'universal-tool-close-style';
        style.textContent = `
            .universal-tool-close-btn {
                position: absolute !important;
                top: 0 !important;
                right: 0 !important;
                width: 24px !important;
                height: 24px !important;
                min-width: 24px !important;
                min-height: 24px !important;
                padding: 0 !important;
                margin: 0 !important;
                border-radius: 50% !important;
                background: #ef4444 !important;
                color: #ffffff !important;
                border: 2px solid #ffffff !important;
                font-family: Arial, sans-serif !important;
                font-size: 14px !important;
                font-weight: 700 !important;
                line-height: 1 !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                cursor: pointer !important;
                box-shadow: 0 2px 6px rgba(0, 0, 0, 0.28) !important;
                z-index: 99999 !important;
                user-select: none !important;
                pointer-events: auto !important;
                transform-origin: top right !important;
                transition: background 0.15s ease !important;
            }
            .universal-tool-close-btn:hover {
                background: #dc2626 !important;
            }
            .floating-obj:not(.selected) .universal-tool-close-btn {
                display: none !important;
            }
        `;
        document.head.appendChild(style);
    }

    // Identifica apenas ferramentas individuais (ignora camadas/containers do quadro)
    function isIndividualTool(el) {
        if (!el || el.nodeType !== 1) return false;
        if (el.classList.contains('universal-tool-close-btn')) return false;

        // 1. Ferramenta atualmente ativa em edição
        if (typeof activeCalcState !== 'undefined' && activeCalcState && activeCalcState.el === el) {
            return true;
        }

        // 2. Ferramentas já finalizadas ou overlays matemáticos
        if (el.classList.contains('floating-obj') || el.classList.contains('math-calc-overlay')) {
            return true;
        }

        return false;
    }

    // Mantém o X exatamente com 24x24px mesmo se a ferramenta for aumentada ou encolhida
    function syncCloseButtonScale(toolEl, btn) {
        const computed = window.getComputedStyle(toolEl);
        const transform = computed.transform;
        let scaleX = 1;
        let scaleY = 1;

        if (transform && transform !== 'none') {
            const match = transform.match(/matrix\(([^)]+)\)/);
            if (match) {
                const values = match[1].split(',').map(parseFloat);
                if (values.length >= 4) {
                    scaleX = Math.hypot(values[0], values[1]) || 1;
                    scaleY = Math.hypot(values[2], values[3]) || 1;
                }
            }
        }

        const invX = 1 / scaleX;
        const invY = 1 / scaleY;

        const isClipped = computed.overflow === 'hidden' || computed.overflowX === 'hidden' || computed.overflowY === 'hidden';
        const translate = isClipped ? 'translate(-20%, 20%)' : 'translate(45%, -45%)';

        btn.style.transform = `scale(${invX}, ${invY}) ${translate}`;
    }

    function attachCloseButton(toolEl) {
        if (!isIndividualTool(toolEl)) return;

        // Garante que o X fique preso ao canto superior direito DESTA ferramenta
        if (window.getComputedStyle(toolEl).position === 'static') {
            toolEl.style.position = 'relative';
        }

        let btn = toolEl.querySelector(':scope > .universal-tool-close-btn');
        if (!btn) {
            btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'universal-tool-close-btn';
            btn.title = 'Remover ferramenta';
            btn.textContent = '×';

            ['mousedown', 'pointerdown', 'touchstart'].forEach(evt => {
                btn.addEventListener(evt, (e) => e.stopPropagation());
            });

            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();
                if (typeof activeCalcState !== 'undefined' && activeCalcState && activeCalcState.el === toolEl) {
                    activeCalcState = null;
                }
                toolEl.remove();
            });

            toolEl.appendChild(btn);
        }

        syncCloseButtonScale(toolEl, btn);

        if (!toolEl._universalCloseObserved) {
            toolEl._universalCloseObserved = true;
            const toolObserver = new MutationObserver(() => {
                const currentBtn = toolEl.querySelector(':scope > .universal-tool-close-btn');
                if (!currentBtn) {
                    attachCloseButton(toolEl);
                } else {
                    syncCloseButtonScale(toolEl, currentBtn);
                }
            });
            toolObserver.observe(toolEl, {
                attributes: true,
                attributeFilter: ['style', 'class'],
                childList: true
            });
        }
    }

    function scanTools() {
        document.querySelectorAll('.floating-obj, .math-calc-overlay').forEach(attachCloseButton);
        if (typeof activeCalcState !== 'undefined' && activeCalcState && activeCalcState.el) {
            attachCloseButton(activeCalcState.el);
        }
    }

    function startObserver() {
        scanTools();

        const observer = new MutationObserver((mutations) => {
            let shouldScan = false;
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                    shouldScan = true;
                } else if (mutation.type === 'attributes' && isIndividualTool(mutation.target)) {
                    attachCloseButton(mutation.target);
                }
            });
            if (shouldScan) scanTools();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class']
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startObserver);
    } else {
        startObserver();
    }
})();

// =========================================
// RASTREAMENTO AUTOMÁTICO DE CLIQUE (GA4)
// =========================================
document.addEventListener('click', function(event) {
    const button = event.target.closest('button, .lesson-card');
    
    if (!button) return;
    
    const buttonId = button.id || 'botao_sem_id';
    
    gtag('event', 'clique_ferramenta', {
        'event_category': 'Interacao UI',
        'event_label': buttonId
    });
});

