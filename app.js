// AuraQR — Client Application Logic

document.addEventListener('DOMContentLoaded', () => {
  // --- STATE ---
  const state = {
    text: 'https://hipertensimengintaigenz.vercel.app/',
    colorMode: 'solid', // 'solid' | 'gradient'
    fgColor: '#6366f1',
    bgColor: '#ffffff',
    bgTransparent: false,
    gradStart: '#6366f1',
    gradEnd: '#a855f7',
    gradAngle: 135,
    bodyShape: 'square', // 'square' | 'dot' | 'rounded' | 'classy'
    finderOuterShape: 'square', // 'square' | 'rounded' | 'circle'
    finderInnerShape: 'square', // 'square' | 'rounded' | 'circle'
    margin: 20,
    resolution: 1000,
    ecc: 'H', // L, M, Q, H
    logoSrc: null, // DataURL
    logoScale: 20, // percentage
    logoBgClear: true,
    history: [],
    frameEnabled: true,
    frameLabel: 'MATRIX_VIEWPORT'
  };

  let logoImgElement = null;
  let saveHistoryTimeout = null;

  // --- UI DOM ELEMENTS ---
  const qrTextInput = document.getElementById('qr-text');
  const charCounter = document.getElementById('char-counter');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const qrCanvas = document.getElementById('qr-canvas');
  const canvasContainer = document.getElementById('canvas-container');
  const qrTechSpec = document.getElementById('qr-tech-spec');
  
  const frameEnabledCheckbox = document.getElementById('frame-enabled');
  const frameLabelInput = document.getElementById('frame-label');

  // Colors
  const colorTabs = document.querySelectorAll('.color-mode-selector .btn-tab');
  const solidColorSettings = document.getElementById('solid-color-settings');
  const gradientColorSettings = document.getElementById('gradient-color-settings');
  const fgColorInput = document.getElementById('color-foreground');
  const fgColorHexInput = document.getElementById('color-foreground-hex');
  const bgColorInput = document.getElementById('color-background');
  const bgColorHexInput = document.getElementById('color-background-hex');
  const bgTransparentCheckbox = document.getElementById('bg-transparent');
  const gradStartInput = document.getElementById('color-grad-start');
  const gradStartHexInput = document.getElementById('color-grad-start-hex');
  const gradEndInput = document.getElementById('color-grad-end');
  const gradEndHexInput = document.getElementById('color-grad-end-hex');
  const gradAngleInput = document.getElementById('gradient-angle');
  const gradAngleVal = document.getElementById('gradient-angle-val');
  const presetButtons = document.querySelectorAll('.preset-btn');

  // Shapes
  const bodyShapeButtons = document.querySelectorAll('#body-shape-selector .shape-option');
  const finderOuterShapeButtons = document.querySelectorAll('#finder-shape-selector .shape-option');
  const finderInnerShapeButtons = document.querySelectorAll('#finder-inner-selector .shape-option');

  // Logo Overlay
  const logoDropzone = document.getElementById('logo-dropzone');
  const logoFileInput = document.getElementById('logo-input');
  const logoControls = document.getElementById('logo-controls');
  const logoPreview = document.getElementById('logo-preview');
  const removeLogoBtn = document.getElementById('remove-logo-btn');
  const logoSizeInput = document.getElementById('logo-size');
  const logoSizeVal = document.getElementById('logo-size-val');
  const logoBgClearCheckbox = document.getElementById('logo-bg-clear');

  // Advanced
  const qrMarginInput = document.getElementById('qr-margin');
  const qrMarginVal = document.getElementById('qr-margin-val');
  const eccButtons = document.querySelectorAll('.ecc-option');
  const qrResolutionInput = document.getElementById('qr-resolution');
  const qrResolutionVal = document.getElementById('qr-resolution-val');

  // Actions
  const downloadPngBtn = document.getElementById('download-png');
  const downloadSvgBtn = document.getElementById('download-svg');
  const copyClipboardBtn = document.getElementById('copy-clipboard');
  const printQrBtn = document.getElementById('print-qr');
  const shareQrBtn = document.getElementById('share-qr');

  // History
  const historyContainer = document.getElementById('history-container');
  const clearHistoryBtn = document.getElementById('clear-history');

  // Accordion Logic
  const accordionTriggers = document.querySelectorAll('.accordion-trigger');
  accordionTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const parent = trigger.parentElement;
      const isActive = parent.classList.contains('active');
      
      // Close all
      document.querySelectorAll('.accordion-item').forEach(item => {
        item.classList.remove('active');
      });

      if (!isActive) {
        parent.classList.add('active');
      }
    });
  });

  // --- INITIALIZATION ---
  function init() {
    loadTheme();
    loadHistory();
    syncInputsFromState();
    updateCharCounter();
    renderQR();
    setupEventListeners();
  }

  // --- THEME MANAGEMENT ---
  function loadTheme() {
    const savedTheme = localStorage.getItem('auraqr_theme') || 'dark';
    if (savedTheme === 'light') {
      document.body.classList.remove('dark-theme');
      themeToggleBtn.querySelector('i').className = 'ti ti-moon';
    } else {
      document.body.classList.add('dark-theme');
      themeToggleBtn.querySelector('i').className = 'ti ti-sun';
    }
  }

  function toggleTheme() {
    const isDark = document.body.classList.contains('dark-theme');
    if (isDark) {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('auraqr_theme', 'light');
      themeToggleBtn.querySelector('i').className = 'ti ti-moon';
    } else {
      document.body.classList.add('dark-theme');
      localStorage.setItem('auraqr_theme', 'dark');
      themeToggleBtn.querySelector('i').className = 'ti ti-sun';
    }
  }

  // --- SYNCHRONIZE INPUTS ---
  function syncInputsFromState() {
    qrTextInput.value = state.text;
    
    // Colors
    fgColorInput.value = state.fgColor;
    fgColorHexInput.value = state.fgColor;
    bgColorInput.value = state.bgColor;
    bgColorHexInput.value = state.bgColor;
    bgTransparentCheckbox.checked = state.bgTransparent;
    bgColorInput.disabled = state.bgTransparent;
    bgColorHexInput.disabled = state.bgTransparent;

    gradStartInput.value = state.gradStart;
    gradStartHexInput.value = state.gradStart;
    gradEndInput.value = state.gradEnd;
    gradEndHexInput.value = state.gradEnd;
    gradAngleInput.value = state.gradAngle;
    gradAngleVal.textContent = `${state.gradAngle}°`;

    // Mode
    colorTabs.forEach(tab => {
      const mode = tab.dataset.colorMode;
      tab.classList.toggle('active', mode === state.colorMode);
    });
    if (state.colorMode === 'solid') {
      solidColorSettings.classList.remove('hidden');
      gradientColorSettings.classList.add('hidden');
    } else {
      solidColorSettings.classList.add('hidden');
      gradientColorSettings.classList.remove('hidden');
    }

    // Shapes
    syncTabButtons(bodyShapeButtons, state.bodyShape);
    syncTabButtons(finderOuterShapeButtons, state.finderOuterShape);
    syncTabButtons(finderInnerShapeButtons, state.finderInnerShape);

    // Advanced Options
    qrMarginInput.value = state.margin;
    qrMarginVal.textContent = `${state.margin}px`;
    qrResolutionInput.value = state.resolution;
    qrResolutionVal.textContent = `${state.resolution} x ${state.resolution} px`;
    
    // Frame Config
    if(frameEnabledCheckbox) frameEnabledCheckbox.checked = state.frameEnabled;
    if(frameLabelInput) frameLabelInput.value = state.frameLabel;
    
    eccButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.ecc === state.ecc);
    });

    // Logo Overlay
    logoSizeInput.value = state.logoScale;
    logoSizeVal.textContent = `${state.logoScale}%`;
    logoBgClearCheckbox.checked = state.logoBgClear;

    if (state.logoSrc) {
      logoImgElement = new Image();
      logoImgElement.src = state.logoSrc;
      logoImgElement.onload = () => {
        logoPreview.src = state.logoSrc;
        logoControls.classList.remove('hidden');
        logoDropzone.classList.add('hidden');
        renderQR();
      };
    } else {
      logoImgElement = null;
      logoPreview.src = '';
      logoControls.classList.add('hidden');
      logoDropzone.classList.remove('hidden');
    }
  }

  function syncTabButtons(buttonsList, activeValue) {
    buttonsList.forEach(btn => {
      const val = btn.dataset.shape || btn.dataset.ecc;
      btn.classList.toggle('active', val === activeValue);
    });
  }

  function updateCharCounter() {
    const len = qrTextInput.value.length;
    charCounter.textContent = `${len} char${len !== 1 ? 's' : ''}`;
  }

  // --- QR RENDERING ENGINE ---
  
  // --- UNIFIED CINEMATIC RENDERING ENGINE ---
  function renderQR(targetCanvas = qrCanvas, scaleFactor = 1) {
    const text = qrTextInput.value || ' ';
    
    let qr;
    try {
      qr = qrcode(0, state.ecc);
      qr.addData(text);
      qr.make();
    } catch (e) {
      qr = qrcode(0, 'L');
      qr.addData(text);
      qr.make();
    }

    const moduleCount = qr.getModuleCount();
    const version = (moduleCount - 17) / 4;
    const specText = `V.${version} // ${moduleCount}x${moduleCount}`;

    // Dimensions
    if (state.frameEnabled) {
      targetCanvas.height = Math.floor(targetCanvas.width * (1280 / 1080));
    } else {
      targetCanvas.height = targetCanvas.width;
    }
    const totalWidth = targetCanvas.width;
    const totalHeight = targetCanvas.height;
    const ctx = targetCanvas.getContext('2d');
    
    // Determine sizes using margin
    // Default margin=20 -> padding is 10% of totalWidth
    const padding = totalWidth * (state.margin / 200);
    const baseSize = totalWidth - (padding * 2);
    const headerHeight = state.frameEnabled ? (totalHeight - baseSize - padding) : padding;
    const qrYOffset = headerHeight;

    // Clear and draw base panel
    if (state.bgTransparent) {
      ctx.clearRect(0, 0, totalWidth, totalHeight);
    } else {
      ctx.fillStyle = state.frameEnabled ? '#0A0B0E' : state.bgColor;
      ctx.fillRect(0, 0, totalWidth, totalHeight);
    }
    
    // Draw CRT scanlines faintly on background
    if (state.frameEnabled && !state.bgTransparent) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      for(let y=0; y<totalHeight; y+=4) {
        ctx.fillRect(0, y, totalWidth, 2);
      }
    }

    if (state.frameEnabled) {
      // Draw Header text
      ctx.fillStyle = '#8A92A3';
      ctx.font = `bold ${Math.floor(totalWidth*0.04)}px 'Share Tech Mono', monospace, sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(state.frameLabel || 'MATRIX_VIEWPORT', padding, headerHeight * 0.6);

      ctx.fillStyle = '#8BBB5A'; // Phosphor Green
      ctx.font = `${Math.floor(totalWidth*0.045)}px 'VT323', monospace, sans-serif`;
      ctx.textAlign = 'right';
      ctx.fillText(specText, totalWidth - padding, headerHeight * 0.6);

      // Draw Viewport Border
      ctx.strokeStyle = '#0D0F12';
      ctx.lineWidth = Math.floor(baseSize*0.01);
      ctx.strokeRect(padding - ctx.lineWidth, qrYOffset - ctx.lineWidth, baseSize + ctx.lineWidth*2, baseSize + ctx.lineWidth*2);
      
      // Draw Crosshairs (Hazard Orange)
      ctx.strokeStyle = '#E8622A';
      ctx.lineWidth = Math.floor(baseSize*0.008);
      const cl = Math.floor(baseSize*0.05); // crosshair length
      const ox = padding - ctx.lineWidth*2;
      const oy = qrYOffset - ctx.lineWidth*2;
      const ew = baseSize + ctx.lineWidth*4;
      
      ctx.beginPath();
      // Top-Left
      ctx.moveTo(ox, oy + cl); ctx.lineTo(ox, oy); ctx.lineTo(ox + cl, oy);
      // Top-Right
      ctx.moveTo(ox + ew - cl, oy); ctx.lineTo(ox + ew, oy); ctx.lineTo(ox + ew, oy + cl);
      // Bot-Left
      ctx.moveTo(ox, oy + ew - cl); ctx.lineTo(ox, oy + ew); ctx.lineTo(ox + cl, oy + ew);
      // Bot-Right
      ctx.moveTo(ox + ew - cl, oy + ew); ctx.lineTo(ox + ew, oy + ew); ctx.lineTo(ox + ew, oy + ew - cl);
      ctx.stroke();
    }

    // Setup nested QR Matrix drawing
    const size = baseSize;
    const margin = (state.margin / 1000) * size;
    const drawSize = size - 2 * margin;
    const cellSize = drawSize / moduleCount;

    // Background for QR Area
    if (!state.bgTransparent) {
      ctx.fillStyle = state.bgColor;
      ctx.fillRect(padding, qrYOffset, size, size);
    }

    // Setup Foreground Fill
    let fgStyle;
    if (state.colorMode === 'gradient') {
      const angleRad = (state.gradAngle * Math.PI) / 180;
      const r = size / 2;
      const x1 = padding + r - r * Math.cos(angleRad);
      const y1 = qrYOffset + r - r * Math.sin(angleRad);
      const x2 = padding + r + r * Math.cos(angleRad);
      const y2 = qrYOffset + r + r * Math.sin(angleRad);
      
      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, state.gradStart);
      grad.addColorStop(1, state.gradEnd);
      fgStyle = grad;
    } else {
      fgStyle = state.fgColor;
    }
    ctx.fillStyle = fgStyle;
    ctx.strokeStyle = fgStyle;

    const isFinder = (r, c) => {
      return (r < 7 && c < 7) || 
             (r < 7 && c >= moduleCount - 7) || 
             (r >= moduleCount - 7 && c < 7);
    };

    const logoSize = drawSize * (state.logoScale / 100);
    const centerCut = logoSize + (state.logoBgClear ? cellSize : 0);
    const halfCenterCut = centerCut / 2;
    const centerPointX = padding + size / 2;
    const centerPointY = qrYOffset + size / 2;

    const isCoveredByLogo = (r, c) => {
      if (!logoImgElement) return false;
      const cx = padding + margin + c * cellSize + cellSize / 2;
      const cy = qrYOffset + margin + r * cellSize + cellSize / 2;
      return (
        cx >= centerPointX - halfCenterCut &&
        cx <= centerPointX + halfCenterCut &&
        cy >= centerPointY - halfCenterCut &&
        cy <= centerPointY + halfCenterCut
      );
    };

    const drawFinderRing = (x, y, ringShape) => {
      const w = 7 * cellSize;
      const strokeW = cellSize;
      ctx.lineWidth = strokeW;
      
      ctx.beginPath();
      if (ringShape === 'circle') {
        const radius = w / 2;
        ctx.arc(x + radius, y + radius, radius - strokeW / 2, 0, Math.PI * 2);
        ctx.stroke();
      } else if (ringShape === 'rounded') {
        const rad = cellSize * 2;
        drawRoundedRectPath(ctx, x + strokeW/2, y + strokeW/2, w - strokeW, w - strokeW, rad - strokeW/2);
        ctx.stroke();
      } else {
        ctx.strokeRect(x + strokeW/2, y + strokeW/2, w - strokeW, w - strokeW);
      }
    };

    const drawFinderDot = (x, y, dotShape) => {
      const w = 3 * cellSize;
      ctx.beginPath();
      if (dotShape === 'circle') {
        const radius = w / 2;
        ctx.arc(x + radius, y + radius, radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (dotShape === 'rounded') {
        const rad = cellSize * 0.8;
        drawRoundedRectPath(ctx, x, y, w, w, rad);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, w, w);
      }
    };

    // Draw Finder Outer Rings
    drawFinderRing(padding + margin, qrYOffset + margin, state.finderOuterShape);
    drawFinderRing(padding + margin + (moduleCount - 7) * cellSize, qrYOffset + margin, state.finderOuterShape);
    drawFinderRing(padding + margin, qrYOffset + margin + (moduleCount - 7) * cellSize, state.finderOuterShape);

    // Draw Finder Inner Dots
    drawFinderDot(padding + margin + 2 * cellSize, qrYOffset + margin + 2 * cellSize, state.finderInnerShape);
    drawFinderDot(padding + margin + (moduleCount - 5) * cellSize, qrYOffset + margin + 2 * cellSize, state.finderInnerShape);
    drawFinderDot(padding + margin + 2 * cellSize, qrYOffset + margin + (moduleCount - 5) * cellSize, state.finderInnerShape);

    // Draw QR Modules
    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        if (!qr.isDark(r, c)) continue;
        if (isFinder(r, c)) continue;
        if (isCoveredByLogo(r, c)) continue;

        const x = padding + margin + c * cellSize;
        const y = qrYOffset + margin + r * cellSize;

        ctx.beginPath();
        if (state.bodyShape === 'dot') {
          const radius = (cellSize / 2) * 0.9;
          ctx.arc(x + cellSize / 2, y + cellSize / 2, radius, 0, Math.PI * 2);
          ctx.fill();
        } else if (state.bodyShape === 'rounded') {
          const radius = cellSize * 0.25;
          drawRoundedRectPath(ctx, x, y, cellSize, cellSize, radius);
          ctx.fill();
        } else if (state.bodyShape === 'classy') {
          const rad = cellSize * 0.45;
          ctx.moveTo(x + rad, y);
          ctx.lineTo(x + cellSize, y);
          ctx.lineTo(x + cellSize, y + cellSize - rad);
          ctx.arcTo(x + cellSize, y + cellSize, x + cellSize - rad, y + cellSize, rad);
          ctx.lineTo(x, y + cellSize);
          ctx.lineTo(x, y + rad);
          ctx.arcTo(x, y, x + rad, y, rad);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(x, y, cellSize, cellSize);
        }
      }
    }

    if (logoImgElement && logoImgElement.complete) {
      const cx = centerPointX - logoSize / 2;
      const cy = centerPointY - logoSize / 2;

      if (state.logoBgClear) {
        ctx.fillStyle = state.bgTransparent ? '#ffffff' : state.bgColor;
        const shieldR = logoSize * 0.12;
        ctx.beginPath();
        drawRoundedRectPath(ctx, cx, cy, logoSize, logoSize, shieldR);
        ctx.fill();
      }
      ctx.drawImage(logoImgElement, cx, cy, logoSize, logoSize);
    }

    // Add subtle glass glare over the QR area
    const glareGrad = ctx.createLinearGradient(padding, qrYOffset, padding + size*0.5, qrYOffset + size*0.5);
    glareGrad.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
    glareGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glareGrad;
    ctx.fillRect(padding, qrYOffset, size, size);
  }

  // Draw rounded rectangle path helper
  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // --- SVG PATH STRING BUILDERS ---
  function buildSVGString() {
    const text = qrTextInput.value || ' ';
    const R = state.resolution;
    
    let qr;
    try {
      qr = qrcode(0, state.ecc);
      qr.addData(text);
      qr.make();
    } catch (e) {
      qr = qrcode(0, 'L');
      qr.addData(text);
      qr.make();
    }

    const moduleCount = qr.getModuleCount();
    const margin = (state.margin / 1000) * R;
    const drawSize = R - 2 * margin;
    const cellSize = drawSize / moduleCount;
    
    // Set up fill references
    let fillStr = '';
    let svgDefs = '';
    
    if (state.colorMode === 'gradient') {
      const angleRad = (state.gradAngle * Math.PI) / 180;
      const r = R / 2;
      const x1 = r - r * Math.cos(angleRad);
      const y1 = r - r * Math.sin(angleRad);
      const x2 = r + r * Math.cos(angleRad);
      const y2 = r + r * Math.sin(angleRad);
      
      svgDefs = `
  <defs>
    <linearGradient id="aura-grad" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${state.gradStart}" />
      <stop offset="100%" stop-color="${state.gradEnd}" />
    </linearGradient>
  </defs>`;
      fillStr = 'url(#aura-grad)';
    } else {
      fillStr = state.fgColor;
    }

    let svg = `<?xml version="1.0" encoding="utf-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${R} ${R}" width="100%" height="100%">${svgDefs}`;

    // Background
    if (!state.bgTransparent) {
      svg += `\n  <rect width="${R}" height="${R}" fill="${state.bgColor}" />`;
    }

    let pathData = '';

    // Helper: is finder outer/inner
    const isFinder = (r, c) => {
      return (r < 7 && c < 7) || 
             (r < 7 && c >= moduleCount - 7) || 
             (r >= moduleCount - 7 && c < 7);
    };

    // Helper: is logo center area cover
    const logoSize = drawSize * (state.logoScale / 100);
    const centerCut = logoSize + (state.logoBgClear ? cellSize : 0);
    const halfCenterCut = centerCut / 2;
    const centerPoint = R / 2;

    const isCoveredByLogo = (r, c) => {
      if (!state.logoSrc) return false;
      const cx = margin + c * cellSize + cellSize / 2;
      const cy = margin + r * cellSize + cellSize / 2;
      return (
        cx >= centerPoint - halfCenterCut &&
        cx <= centerPoint + halfCenterCut &&
        cy >= centerPoint - halfCenterCut &&
        cy <= centerPoint + halfCenterCut
      );
    };

    // Write SVG paths for Finder outer rings
    const appendFinderRingSVG = (x, y, ringShape) => {
      const w = 7 * cellSize;
      const sw = cellSize;
      
      if (ringShape === 'circle') {
        const rOuter = w / 2;
        const rInner = (5 * cellSize) / 2;
        const cx = x + rOuter;
        const cy = y + rOuter;
        // SVG circle with cutout (using sub-paths and evenodd fill rule)
        pathData += `M ${cx} ${cy - rOuter} a ${rOuter} ${rOuter} 0 1 0 0.001 0 Z M ${cx} ${cy - rInner} a ${rInner} ${rInner} 0 1 1 -0.001 0 Z `;
      } else if (ringShape === 'rounded') {
        const radOuter = cellSize * 2;
        const radInner = cellSize * 1;
        pathData += buildRoundedRectPathSVG(x, y, w, w, radOuter);
        pathData += buildRoundedRectPathSVG(x + sw, y + sw, 5 * cellSize, 5 * cellSize, radInner, true); // true = draw reverse/inner cutout
      } else {
        // Square Ring
        pathData += `M ${x} ${y} h ${w} v ${w} h ${-w} z M ${x+sw} ${y+sw} h ${5*cellSize} v ${5*cellSize} h ${-5*cellSize} z `;
      }
    };

    // Write SVG paths for Finder inner dots
    const appendFinderDotSVG = (x, y, dotShape) => {
      const w = 3 * cellSize;
      if (dotShape === 'circle') {
        const r = w / 2;
        pathData += `M ${x + r} ${y} a ${r} ${r} 0 1 0 0.001 0 z `;
      } else if (dotShape === 'rounded') {
        const rad = cellSize * 0.8;
        pathData += buildRoundedRectPathSVG(x, y, w, w, rad);
      } else {
        // Square
        pathData += `M ${x} ${y} h ${w} v ${w} h ${-w} z `;
      }
    };

    // Build Finder Outer Rings
    appendFinderRingSVG(margin, margin, state.finderOuterShape);
    appendFinderRingSVG(margin + (moduleCount - 7) * cellSize, margin, state.finderOuterShape);
    appendFinderRingSVG(margin, margin + (moduleCount - 7) * cellSize, state.finderOuterShape);

    // Build Finder Inner Dots
    appendFinderDotSVG(margin + 2 * cellSize, margin + 2 * cellSize, state.finderInnerShape);
    appendFinderDotSVG(margin + (moduleCount - 5) * cellSize, margin + 2 * cellSize, state.finderInnerShape);
    appendFinderDotSVG(margin + 2 * cellSize, margin + (moduleCount - 5) * cellSize, state.finderInnerShape);

    // Build Body modules path
    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        if (!qr.isDark(r, c)) continue;
        if (isFinder(r, c)) continue;
        if (isCoveredByLogo(r, c)) continue;

        const x = margin + c * cellSize;
        const y = margin + r * cellSize;

        if (state.bodyShape === 'dot') {
          const radius = (cellSize / 2) * 0.9;
          const cx = x + cellSize / 2;
          const cy = y + cellSize / 2;
          pathData += `M ${cx} ${cy - radius} a ${radius} ${radius} 0 1 1 0 ${2*radius} a ${radius} ${radius} 0 1 1 0 ${-2*radius} Z `;
        } else if (state.bodyShape === 'rounded') {
          const radius = cellSize * 0.25;
          pathData += buildRoundedRectPathSVG(x, y, cellSize, cellSize, radius);
        } else if (state.bodyShape === 'classy') {
          const radius = cellSize * 0.45;
          pathData += `M ${x + radius} ${y} h ${cellSize - radius} v ${cellSize - radius} a ${radius} ${radius} 0 0 1 ${-radius} ${radius} h ${-(cellSize - radius)} v ${-(cellSize - radius)} a ${radius} ${radius} 0 0 1 ${radius} ${-radius} Z `;
        } else {
          // Standard Square Module
          pathData += `M ${x} ${y} h ${cellSize} v ${cellSize} h ${-cellSize} Z `;
        }
      }
    }

    svg += `\n  <path d="${pathData}" fill="${fillStr}" fill-rule="evenodd" />`;

    // Draw logo if overlay active
    if (state.logoSrc) {
      const cx = centerPoint - logoSize / 2;
      const cy = centerPoint - logoSize / 2;

      if (state.logoBgClear) {
        const shieldR = logoSize * 0.12;
        svg += `\n  <rect x="${cx}" y="${cy}" width="${logoSize}" height="${logoSize}" fill="${state.bgTransparent ? '#ffffff' : state.bgColor}" rx="${shieldR}" />`;
      }
      
      svg += `\n  <image href="${state.logoSrc}" x="${cx}" y="${cy}" width="${logoSize}" height="${logoSize}" />`;
    }

    svg += `\n</svg>`;
    return svg;
  }

  // Draw rounded rect SVG path utility
  function buildRoundedRectPathSVG(x, y, w, h, r, reverse = false) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    if (reverse) {
      // Counter-clockwise rendering for cutouts (evenodd/nonzero support)
      return `M ${x + r} ${y} A ${r} ${r} 0 0 0 ${x} ${y + r} v ${h - 2*r} a ${r} ${r} 0 0 0 ${r} ${r} h ${w - 2*r} a ${r} ${r} 0 0 0 ${r} ${-r} v ${-(h - 2*r)} a ${r} ${r} 0 0 0 ${-r} ${-r} Z `;
    } else {
      // Clockwise rendering
      return `M ${x + r} ${y} h ${w - 2*r} a ${r} ${r} 0 0 1 ${r} ${r} v ${h - 2*r} a ${r} ${r} 0 0 1 ${-r} ${r} h ${-(w - 2*r)} a ${r} ${r} 0 0 1 ${-r} ${-r} v ${-(h - 2*r)} a ${r} ${r} 0 0 1 ${r} ${-r} Z `;
    }
  }

  // --- INPUT CONTROLS EVENT HANDLERS ---
  function setupEventListeners() {
    // Theme toggle
    themeToggleBtn.addEventListener('click', toggleTheme);

    // Text typing listener
    
    // Text typing listener
    qrTextInput.addEventListener('input', () => {
      state.text = qrTextInput.value;
      updateCharCounter();
      renderQR();
      debouncedSaveHistory();
    });
    
    const generateBtn = document.getElementById('generate-btn');
    if(generateBtn) {
      generateBtn.addEventListener('click', () => {
        renderQR();
        // Play an animation to simulate generating
        qrCanvas.style.opacity = 0;
        setTimeout(() => qrCanvas.style.opacity = 1, 100);
      });
    }

    // Frame Config listeners
    if(frameEnabledCheckbox) {
      frameEnabledCheckbox.addEventListener('change', () => {
        state.frameEnabled = frameEnabledCheckbox.checked;
        renderQR();
        debouncedSaveHistory();
      });
    }
    if(frameLabelInput) {
      frameLabelInput.addEventListener('input', () => {
        state.frameLabel = frameLabelInput.value;
        renderQR();
        debouncedSaveHistory();
      });
    }


    // Solid/Gradient tabs
    colorTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        state.colorMode = tab.dataset.colorMode;
        colorTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        if (state.colorMode === 'solid') {
          solidColorSettings.classList.remove('hidden');
          gradientColorSettings.classList.add('hidden');
        } else {
          solidColorSettings.classList.add('hidden');
          gradientColorSettings.classList.remove('hidden');
        }
        renderQR();
        debouncedSaveHistory();
      });
    });

    // Color Inputs Sync
    setupColorSync(fgColorInput, fgColorHexInput, 'fgColor');
    setupColorSync(bgColorInput, bgColorHexInput, 'bgColor');
    setupColorSync(gradStartInput, gradStartHexInput, 'gradStart');
    setupColorSync(gradEndInput, gradEndHexInput, 'gradEnd');

    // Transparent BG toggle
    bgTransparentCheckbox.addEventListener('change', () => {
      state.bgTransparent = bgTransparentCheckbox.checked;
      bgColorInput.disabled = state.bgTransparent;
      bgColorHexInput.disabled = state.bgTransparent;
      renderQR();
      debouncedSaveHistory();
    });

    // Angle slider
    gradAngleInput.addEventListener('input', () => {
      state.gradAngle = parseInt(gradAngleInput.value);
      gradAngleVal.textContent = `${state.gradAngle}°`;
      renderQR();
      debouncedSaveHistory();
    });

    // Preset color triggers
    presetButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const fg = btn.dataset.fg;
        const bg = btn.dataset.bg;
        const end = btn.dataset.end;

        state.fgColor = fg;
        state.bgColor = bg;
        state.bgTransparent = false;

        if (end) {
          state.colorMode = 'gradient';
          state.gradStart = fg;
          state.gradEnd = end;
        } else {
          state.colorMode = 'solid';
        }
        syncInputsFromState();
        renderQR();
        debouncedSaveHistory();
      });
    });

    // Shape selectors
    setupSelectorSync(bodyShapeButtons, 'bodyShape');
    setupSelectorSync(finderOuterShapeButtons, 'finderOuterShape');
    setupSelectorSync(finderInnerShapeButtons, 'finderInnerShape');

    // Advanced sliders
    qrMarginInput.addEventListener('input', () => {
      state.margin = parseInt(qrMarginInput.value);
      qrMarginVal.textContent = `${state.margin}px`;
      renderQR();
      debouncedSaveHistory();
    });

    qrResolutionInput.addEventListener('input', () => {
      state.resolution = parseInt(qrResolutionInput.value);
      qrResolutionVal.textContent = `${state.resolution} x ${state.resolution} px`;
      debouncedSaveHistory();
    });

    // ECC options
    eccButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        state.ecc = btn.dataset.ecc;
        eccButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderQR();
        debouncedSaveHistory();
      });
    });

    // Logo dropzone & uploads
    logoDropzone.addEventListener('click', () => logoFileInput.click());
    
    // Dragover visual cues
    ['dragenter', 'dragover'].forEach(eventName => {
      logoDropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        logoDropzone.classList.add('dragover');
      }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      logoDropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        logoDropzone.classList.remove('dragover');
      }, false);
    });

    logoDropzone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const files = dt.files;
      if (files.length > 0) {
        handleLogoFile(files[0]);
      }
    });

    logoFileInput.addEventListener('change', (e) => {
      if (logoFileInput.files.length > 0) {
        handleLogoFile(logoFileInput.files[0]);
      }
    });

    removeLogoBtn.addEventListener('click', () => {
      state.logoSrc = null;
      logoImgElement = null;
      syncInputsFromState();
      renderQR();
      debouncedSaveHistory();
    });

    logoSizeInput.addEventListener('input', () => {
      state.logoScale = parseInt(logoSizeInput.value);
      logoSizeVal.textContent = `${state.logoScale}%`;
      renderQR();
      debouncedSaveHistory();
    });

    logoBgClearCheckbox.addEventListener('change', () => {
      state.logoBgClear = logoBgClearCheckbox.checked;
      renderQR();
      debouncedSaveHistory();
    });

    // --- OPERATIONAL ACTIONS ---
    downloadPngBtn.addEventListener('click', downloadPNG);
    downloadSvgBtn.addEventListener('click', downloadSVG);
    copyClipboardBtn.addEventListener('click', copyToClipboard);
    printQrBtn.addEventListener('click', () => window.print());
    shareQrBtn.addEventListener('click', shareLink);
    clearHistoryBtn.addEventListener('click', clearHistory);
  }

  // Handle color selection helper
  function setupColorSync(colorPicker, hexText, stateProp) {
    colorPicker.addEventListener('input', () => {
      state[stateProp] = colorPicker.value;
      hexText.value = colorPicker.value;
      renderQR();
      debouncedSaveHistory();
    });
    
    hexText.addEventListener('input', () => {
      let val = hexText.value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9A-F]{6}$/i.test(val)) {
        state[stateProp] = val;
        colorPicker.value = val;
        renderQR();
        debouncedSaveHistory();
      }
    });
  }

  // Handle shape selectors helper
  function setupSelectorSync(buttons, stateProp) {
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        state[stateProp] = btn.dataset.shape;
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderQR();
        debouncedSaveHistory();
      });
    });
  }

  // File processing loader
  function handleLogoFile(file) {
    if (!file.type.startsWith('image/')) {
      showToast('Error', 'Please select an image file only.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      state.logoSrc = reader.result;
      logoImgElement = new Image();
      logoImgElement.src = reader.result;
      logoImgElement.onload = () => {
        syncInputsFromState();
        renderQR();
        debouncedSaveHistory();
        showToast('Success', 'Logo uploaded successfully!', 'success');
      };
    };
  }

  // --- ACTIONS & EXPORTS ---
      function downloadPNG() {
    const link = document.createElement('a');
    link.download = `BEENCODE_${Date.now()}.png`;
    link.href = qrCanvas.toDataURL('image/png');
    link.click();
    
    // Add lucide icons dynamically if showToast exists
    showToast('MATRIX EXTRACTED!', 'success');
  }

  function downloadSVG() {
    const svgStr = buildSVGString();
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.download = `AuraQR_${Date.now()}.svg`;
    link.href = url;
    link.click();
    
    setTimeout(() => URL.revokeObjectURL(url), 100);
    showToast('Success', 'SVG exported successfully!');
  }

  function copyToClipboard() {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 1000;
    tempCanvas.height = 1000;
    renderQR(tempCanvas, 1000 / qrCanvas.width);

    tempCanvas.toBlob(blob => {
      if (!blob) {
        showToast('Error', 'Failed to copy image.', 'error');
        return;
      }
      try {
        navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]).then(() => {
          showToast('Success', 'QR Code copied to clipboard!');
        }).catch(err => {
          console.error(err);
          showToast('Error', 'Clipboard copying blocked on this browser.', 'error');
        });
      } catch (e) {
        showToast('Error', 'Clipboard API unsupported on this connection.', 'error');
      }
    }, 'image/png');
  }

  function shareLink() {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl).then(() => {
      showToast('Copied', 'App shareable link copied to clipboard!');
    });
  }

  // --- LOCAL HISTORY MANAGEMENT ---
  function debouncedSaveHistory() {
    clearTimeout(saveHistoryTimeout);
    saveHistoryTimeout = setTimeout(() => {
      saveToHistory();
    }, 1800); // 1.8 seconds quiet period saves history entry
  }

  function saveToHistory() {
    if (!state.text.trim()) return;

    // Check if the exact text & main style already exists as the latest item to avoid redundancy
    if (state.history.length > 0) {
      const latest = state.history[0];
      if (latest.text === state.text && 
          latest.fgColor === state.fgColor && 
          latest.bgColor === state.bgColor &&
          latest.colorMode === state.colorMode &&
          latest.bodyShape === state.bodyShape) {
        return;
      }
    }

    // Capture small thumbnail rendering (120x120px)
    const thumbCanvas = document.createElement('canvas');
    thumbCanvas.width = 120;
    thumbCanvas.height = 120;
    renderQR(thumbCanvas, 120 / qrCanvas.width);
    const thumbData = thumbCanvas.toDataURL('image/png');

    const stateCopy = { ...state };
    delete stateCopy.history;
    
    const historyItem = {
      id: Date.now(),
      text: state.text,
      date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ', ' + new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
      thumb: thumbData,
      settings: JSON.parse(JSON.stringify(stateCopy))
    };

    try {
      state.history.unshift(historyItem);
      
      // Cap history size at 12 entries
      if (state.history.length > 12) {
        state.history.pop();
      }

      localStorage.setItem('auraqr_history', JSON.stringify(state.history));
    } catch (err) {
      console.warn("Storage full, clearing history", err);
      state.history = [historyItem];
      localStorage.setItem('auraqr_history', JSON.stringify(state.history));
    }

    renderHistoryDOM();
  }

  function loadHistory() {
    try {
      const saved = localStorage.getItem('auraqr_history');
      if (saved) {
        state.history = JSON.parse(saved);
        renderHistoryDOM();
      }
    } catch (e) {
      console.error(e);
      state.history = [];
    }
  }

  function renderHistoryDOM() {
    if (state.history.length === 0) {
      historyContainer.innerHTML = `
        <div class="no-history-state">
          <i class="ti ti-folder-open"></i>
          <span>No history yet. Generate a QR code to save it here!</span>
        </div>`;
      return;
    }

    historyContainer.innerHTML = '';
    state.history.forEach(item => {
      const card = document.createElement('div');
      card.className = 'history-item';
      
      card.innerHTML = `
        <div class="history-qr-thumb">
          <img src="${item.thumb}" alt="QR Thumb">
        </div>
        <div class="history-details">
          <span class="history-text" title="${escapeHtml(item.text)}">${escapeHtml(item.text)}</span>
          <span class="history-date">${item.date}</span>
        </div>
        <div class="history-actions">
          <button class="btn-icon btn-sm restore-btn" title="Restore configuration"><i class="ti ti-rotate-clockwise"></i></button>
          <button class="btn-icon btn-sm delete-btn text-danger" title="Remove entry"><i class="ti ti-trash"></i></button>
        </div>`;

      // Restore action
      card.querySelector('.restore-btn').addEventListener('click', () => {
        Object.assign(state, item.settings);
        syncInputsFromState();
        renderQR();
        showToast('Restored', 'Restored configuration from history log.');
      });

      // Delete action
      card.querySelector('.delete-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        state.history = state.history.filter(h => h.id !== item.id);
        localStorage.setItem('auraqr_history', JSON.stringify(state.history));
        renderHistoryDOM();
        showToast('Removed', 'History entry deleted.');
      });

      historyContainer.appendChild(card);
    });
  }

  function clearHistory() {
    if (state.history.length === 0) return;
    if (confirm('Clear all local QR generation history logs? This cannot be undone.')) {
      state.history = [];
      localStorage.removeItem('auraqr_history');
      renderHistoryDOM();
      showToast('Cleared', 'History cleared.');
    }
  }

  // --- UI TOAST MESSAGES ---
  function showToast(title, message, type = 'success') {
    // Check if container exists, create if not
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.position = 'fixed';
      container.style.bottom = '24px';
      container.style.right = '24px';
      container.style.display = 'flex';
      container.style.flexDirection = 'column';
      container.style.gap = '10px';
      container.style.zIndex = '99999';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.style.background = 'var(--bg-card)';
    toast.style.backdropFilter = 'blur(16px)';
    toast.style.webkitBackdropFilter = 'blur(16px)';
    toast.style.border = `1.5px solid ${type === 'success' ? '#10b981' : (type === 'error' ? '#ef4444' : 'var(--border-color)')}`;
    toast.style.borderRadius = 'var(--radius-md)';
    toast.style.padding = '12px 18px';
    toast.style.boxShadow = 'var(--shadow-md)';
    toast.style.display = 'flex';
    toast.style.alignItems = 'center';
    toast.style.gap = '12px';
    toast.style.color = 'var(--text-primary)';
    toast.style.fontFamily = 'var(--font-sans)';
    toast.style.fontSize = '0.85rem';
    toast.style.animation = 'slideDown var(--transition-normal) forwards';

    const icon = type === 'success' ? 'ti ti-circle-check-filled' : (type === 'error' ? 'ti ti-circle-x-filled' : 'ti ti-info-circle-filled');
    const iconColor = type === 'success' ? '#10b981' : (type === 'error' ? '#ef4444' : 'var(--accent-primary)');

    toast.innerHTML = `
      <i class="${icon}" style="font-size: 1.25rem; color: ${iconColor};"></i>
      <div>
        <strong style="display:block; font-weight:700;">${title}</strong>
        <span style="color:var(--text-secondary); font-size:0.75rem;">${message}</span>
      </div>`;

    container.appendChild(toast);

    // Auto dismiss after 3.2 seconds
    setTimeout(() => {
      toast.style.animation = 'fadeOut var(--transition-normal) forwards';
      setTimeout(() => {
        toast.remove();
        if (container.children.length === 0) container.remove();
      }, 300);
    }, 3200);
  }

  // Helper helper
  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  // CSS injection for extra animation frames (like toast fadeout)
  const style = document.createElement('style');
  style.textContent = `
    @keyframes fadeOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(8px); }
    }
    .text-danger { color: #ef4444 !important; }
    .color-options-grid.hidden, .logo-controls-wrap.hidden, .hidden { display: none !important; }
  `;
  document.head.appendChild(style);

  // Run initialization
  init();
});
