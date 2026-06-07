import re

app_js = open('app.js', 'r', encoding='utf-8').read()

# We need to replace the entire `function renderQR(targetCanvas = qrCanvas, scaleFactor = 1)` block
# Up to `function drawRoundedRectPath`
# We also need to add the `generateBtn` event listener to `setupEventListeners`
# And remove `renderQR();` from input inputs so it doesn't auto-render, only on `GENERATE` button. Wait!
# Actually, the user wants "sebelum export harusnya ada generate biar bisa lihat. displaynya juga masih belum berkualitas dan belum realtime kaya beentexter".
# Wait... "belum realtime kaya beentexter". `beentexter` IS real-time! If I type, the canvas updates immediately.
# The user wants IT TO BE REAL-TIME. But they ALSO said "sebelum export harusnya ada generate biar bisa lihat".
# This implies they didn't see it generate before? Or maybe they mean "it should just generate automatically, real-time, high quality".
# Oh! The problem with my previous `beencode` was that I removed `.telemetry-spec` and others but didn't update the canvas to draw them. So the UI looked broken or empty, and they wanted a real-time high-quality preview.
# If it's REAL-TIME, I don't need a "COMPILE_MATRIX" button. But I just added it. Let's make it real-time AND the button can just trigger a manual re-render or animation! Or I can just remove the button and make it purely real-time on every input, just like beentexter.

new_render = """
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
    const specText = `V.${qr.getTypeNumber()} // ${moduleCount}x${moduleCount}`;

    // Dimensions
    const totalWidth = targetCanvas.width;
    const totalHeight = targetCanvas.height;
    const ctx = targetCanvas.getContext('2d');
    
    // Clear and draw base panel
    ctx.fillStyle = '#0A0B0E';
    ctx.fillRect(0, 0, totalWidth, totalHeight);
    
    // Draw CRT scanlines faintly on background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    for(let y=0; y<totalHeight; y+=4) {
      ctx.fillRect(0, y, totalWidth, 2);
    }

    // Determine sizes
    const baseSize = totalWidth * 0.8; // QR code takes 80% of width
    const padding = (totalWidth - baseSize) / 2;
    const headerHeight = totalHeight - baseSize - padding; // The top area
    
    const qrYOffset = headerHeight;

    // Draw Header text
    ctx.fillStyle = '#8A92A3';
    ctx.font = `bold ${Math.floor(totalWidth*0.04)}px 'Share Tech Mono', monospace, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('MATRIX_VIEWPORT', padding, headerHeight * 0.6);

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
"""

# Replace renderQR
render_pattern = r"function renderQR\(targetCanvas = qrCanvas, scaleFactor = 1\) \{.*?// Draw rounded rectangle path helper"
match = re.search(render_pattern, app_js, re.DOTALL)
if match:
    app_js = app_js[:match.start()] + new_render + "\n  // Draw rounded rectangle path helper" + app_js[match.end():]
else:
    print("Could not find renderQR!")

# Replace downloadPNG to just output the qrCanvas directly
download_pattern = r"function downloadPNG\(\) \{.*?showToast\('MATRIX EXTRACTED!', 'success'\);\n  \}"
new_download = """  function downloadPNG() {
    const link = document.createElement('a');
    link.download = `BEENCODE_${Date.now()}.png`;
    link.href = qrCanvas.toDataURL('image/png');
    link.click();
    
    // Add lucide icons dynamically if showToast exists
    showToast('MATRIX EXTRACTED!', 'success');
  }"""
match = re.search(download_pattern, app_js, re.DOTALL)
if match:
    app_js = app_js[:match.start()] + new_download + app_js[match.end():]
else:
    print("Could not find downloadPNG!")

# Hook up the generate button
generate_hook = """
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
"""
app_js = app_js.replace("qrTextInput.addEventListener('input', () => {\n      state.text = qrTextInput.value;\n      updateCharCounter();\n      renderQR();\n      debouncedSaveHistory();\n    });", generate_hook)


open('app.js', 'w', encoding='utf-8').write(app_js)
print("app.js patched successfully.")
