import re

app_js = open('app.js', 'r', encoding='utf-8').read()

# We need to replace the downloadPNG function
# The original function:
#   function downloadPNG() {
#     const size = parseInt(qrResolutionInput.value) || 1000;
#     const tempCanvas = document.createElement('canvas');
#     ...
#     showToast('PNG Downloaded!', 'success');
#   }

cinematic_export = """  function downloadPNG() {
    // We will render the cinematic terminal frame
    const baseSize = parseInt(qrResolutionInput.value) || 1000;
    const padding = Math.floor(baseSize * 0.15); // 15% padding for the cinematic frame
    const totalWidth = baseSize + padding * 2;
    const totalHeight = baseSize + padding * 2.5; // Extra height for header

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = totalWidth;
    tempCanvas.height = totalHeight;
    const ctx = tempCanvas.getContext('2d');

    // 1. Draw base panel (Dark Gunmetal)
    ctx.fillStyle = '#0A0B0E';
    ctx.fillRect(0, 0, totalWidth, totalHeight);
    
    // 2. Draw CRT scanlines faintly on background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    for(let y=0; y<totalHeight; y+=4) {
      ctx.fillRect(0, y, totalWidth, 2);
    }

    // 3. Draw Header text
    ctx.fillStyle = '#8A92A3';
    ctx.font = `bold ${Math.floor(baseSize*0.04)}px 'Share Tech Mono', monospace, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('MATRIX_VIEWPORT', padding, padding * 0.6);

    ctx.fillStyle = '#8BBB5A'; // Phosphor Green
    ctx.font = `${Math.floor(baseSize*0.045)}px 'VT323', monospace, sans-serif`;
    ctx.textAlign = 'right';
    const specText = qrTechSpec.textContent || 'V.3 // 29x29';
    ctx.fillText(specText, totalWidth - padding, padding * 0.6);

    // 4. Draw Viewport Border
    ctx.strokeStyle = '#0D0F12';
    ctx.lineWidth = Math.floor(baseSize*0.01);
    ctx.strokeRect(padding - ctx.lineWidth, padding - ctx.lineWidth + padding*0.3, baseSize + ctx.lineWidth*2, baseSize + ctx.lineWidth*2);
    
    // 5. Draw Crosshairs (Hazard Orange)
    ctx.strokeStyle = '#E8622A';
    ctx.lineWidth = Math.floor(baseSize*0.008);
    const cl = Math.floor(baseSize*0.05); // crosshair length
    const ox = padding - ctx.lineWidth*2;
    const oy = padding - ctx.lineWidth*2 + padding*0.3;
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

    // 6. Draw actual QR Code
    const qrCanvasTemp = document.createElement('canvas');
    qrCanvasTemp.width = baseSize;
    qrCanvasTemp.height = baseSize;
    renderQR(qrCanvasTemp, 1);
    
    ctx.drawImage(qrCanvasTemp, padding, padding + padding*0.3, baseSize, baseSize);

    // 7. Add subtle glass glare over the QR area
    const grad = ctx.createLinearGradient(padding, padding + padding*0.3, padding + baseSize*0.5, padding + padding*0.3 + baseSize*0.5);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(padding, padding + padding*0.3, baseSize, baseSize);

    // Download
    const link = document.createElement('a');
    link.download = `BEENCODE_${Date.now()}.png`;
    link.href = tempCanvas.toDataURL('image/png');
    link.click();
    showToast('MATRIX EXTRACTED!', 'success');
  }"""

# Find the function block to replace
match = re.search(r"function downloadPNG\(\)\s*\{.*?(?=\n  function downloadSVG)", app_js, re.DOTALL)
if match:
    new_app_js = app_js[:match.start()] + cinematic_export + "\n" + app_js[match.end():]
    open('app.js', 'w', encoding='utf-8').write(new_app_js)
    print("Successfully patched downloadPNG in app.js")
else:
    print("Could not find downloadPNG function block!")
