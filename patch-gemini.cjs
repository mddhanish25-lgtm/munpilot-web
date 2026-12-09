#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const appPath = path.join(__dirname, 'public', 'app.js');
const htmlPath = path.join(__dirname, 'public', 'index.html');
function fail(message) { throw new Error('[Gemini patch] ' + message); }
function replaceRequired(source, before, after, label) {
  if (!source.includes(before)) fail('Expected source fragment for ' + label + ' was not found.');
  return source.replace(before, after);
}
let app = fs.readFileSync(appPath, 'utf8');
app = replaceRequired(app, "const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1/interactions';", "const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';", 'old Gemini endpoint');
app = replaceRequired(app, "return localStorage.getItem('munpilot_gemini_model') || 'gemini-3.6-flash';", "return localStorage.getItem('munpilot_gemini_model') || 'gemini-3.5-flash';", 'default Gemini model');
const oldTest = `const result=await callGemini('Return concise valid JSON. Do not use tools.', 'Return a JSON object with title set to MUNPilot connection test, markdown set to Gemini is connected., and empty topics and sources arrays.',{search:false,maxTokens:120});`;
const newTest = `const result=await callGemini('Return concise valid JSON. Do not use tools.', 'Return title "MUNPilot connection test", markdown "Gemini is connected.", topics [], sources [].',{search:false,maxTokens:120});`;
app = app.replace(oldTest, newTest);
const begin = app.indexOf('function normalizeSources(output, response) {');
const finish = app.indexOf('\nconst SYSTEM_BASE =', begin);
if (begin < 0 || finish < 0) fail('Gemini request block markers were not found.');
const replacement = zlib.gunzipSync(Buffer.from("H4sIAOxKGWsC/61Z627byBX+n6eYBYwl6cqUnUubleEIjuNmtWsnQSRnsfC69kgaSYwpUuGQdlRZQF+jr9cn6XfOzJDUxUG66I8g4sy5zbmf41GRDPIoTUSSZlMZR/9U3bTIBkr7aZHPirwhMqVnaaJVIBZPhBjgZy6iXE21OBKXV4c4G6yZ",'base64')).toString('utf8');
app = app.slice(0, begin) + replacement + app.slice(finish);
const ladderStart = app.indexOf('function getGeminiModelLadder(search) {');
const ladderEnd = app.indexOf('\nasync function callGemini', ladderStart);
if (ladderStart < 0 || ladderEnd < 0) fail('Model ladder markers were not found.');
const quotaAwareLadder = `function getGeminiModelLadder(search) {
  // Quotas supplied by the project owner: Gemini 3+ Search grounding is 0/0.
  // Gemini 2.5 Search grounding is enabled, so use 2.5 Flash-Lite for research.
  const smart = [
    'gemini-3.8-flash',
    'gemini-3.6-flash',
    'gemini-3.1-flash-lite',
    'gemini-2.5-flash-lite'
  ];
  const groundedSearch = ['gemini-2.5-flash-lite'];
  const chosen = getSelectedModel();
  return search ? groundedSearch : [...new Set([chosen, ...smart])];
}`;
app = app.slice(0, ladderStart) + quotaAwareLadder + app.slice(ladderEnd);
fs.writeFileSync(appPath, app);
let html = fs.readFileSync(htmlPath, 'utf8');
html = replaceRequired(html, 'Requests use store=false.', 'Generation uses Google’s standard generateContent API directly from this browser.', 'Gemini settings API explanation');
const oldSelect = "<select class=\"input\" id=\"geminiModel\"><option value=\"gemini-3.6-flash\">Gemini 3.6 Flash · Recommended</option><option value=\"gemini-3.5-flash\">Gemini 3.5 Flash · Advanced</option><option value=\"gemini-2.5-flash\">Gemini 2.5 Flash · Stable</option><option value=\"gemini-3.1-flash-lite\">Gemini 3.1 Flash-Lite · Efficient</option><option value=\"gemini-2.5-flash-lite\">Gemini 2.5 Flash-Lite · Lightweight</option></select>";
const newSelect = "<select class=\"input\" id=\"geminiModel\"><option value=\"gemini-3.8-flash\">Gemini 3.8 Flash · Recommended</option><option value=\"gemini-3.6-flash\">Gemini 3.6 Flash</option><option value=\"gemini-3.1-flash-lite\">Gemini 3.1 Flash-Lite · High quota</option><option value=\"gemini-2.5-flash-lite\">Gemini 2.5 Flash-Lite · Web research</option></select>";
html = replaceRequired(html, oldSelect, newSelect, 'Gemini model selector');
fs.writeFileSync(htmlPath, html);
console.log('MUNPilot Gemini request structure patched to match google-genai generate_content.');
