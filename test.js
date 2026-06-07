const fs = require('fs');
const jsdom = require('jsdom');
const { JSDOM } = jsdom;

const html = fs.readFileSync('index.html', 'utf8');
const script = fs.readFileSync('app.js', 'utf8');

const dom = new JSDOM(html, { runScripts: "outside-only" });
const window = dom.window;
const document = window.document;

// Mock qrcode
window.qrcode = function() { return { addData: ()=>{}, make: ()=>{}, getModuleCount: ()=>29, isDark: ()=>true, getTypeNumber: ()=>3 }; };

try {
  // Execute app.js in the dom context
  dom.window.eval(script);
  // Trigger DOMContentLoaded
  const event = document.createEvent('Event');
  event.initEvent('DOMContentLoaded', true, true);
  document.dispatchEvent(event);
  console.log("No errors on init!");
} catch (err) {
  console.error("ERROR:", err.message);
  console.error(err.stack);
}
