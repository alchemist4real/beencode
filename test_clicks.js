const fs = require('fs');
const jsdom = require('jsdom');
const { JSDOM } = jsdom;

const html = fs.readFileSync('index.html', 'utf8');
const script = fs.readFileSync('app.js', 'utf8');

const dom = new JSDOM(html, { runScripts: "outside-only" });
const window = dom.window;
const document = window.document;

// Mock qrcode
window.qrcode = function() { 
  return { 
    addData: ()=>{}, 
    make: ()=>{}, 
    getModuleCount: ()=>29, 
    isDark: ()=>true, 
    getTypeNumber: ()=>3 
  }; 
};

try {
  dom.window.eval(script);
  
  // Trigger DOMContentLoaded
  const event = document.createEvent('Event');
  event.initEvent('DOMContentLoaded', true, true);
  document.dispatchEvent(event);
  console.log("No errors on init!");
  
  // Trigger Generate Button
  const genBtn = document.getElementById('generate-btn');
  if(genBtn) {
    console.log("Found Generate Button, clicking...");
    const clickEvent = document.createEvent('Event');
    clickEvent.initEvent('click', true, true);
    genBtn.dispatchEvent(clickEvent);
    console.log("Generate Button clicked!");
  } else {
    console.log("GENERATE BUTTON NOT FOUND IN DOM!");
  }
  
  // Trigger Download PNG
  const dlBtn = document.getElementById('download-png');
  if(dlBtn) {
    console.log("Found Download Button, clicking...");
    const clickEvent = document.createEvent('Event');
    clickEvent.initEvent('click', true, true);
    dlBtn.dispatchEvent(clickEvent);
    console.log("Download Button clicked!");
  } else {
    console.log("DOWNLOAD BUTTON NOT FOUND IN DOM!");
  }

} catch (err) {
  console.error("ERROR:", err.message);
  console.error(err.stack);
}
