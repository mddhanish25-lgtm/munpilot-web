#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const appPath = path.join(__dirname, 'public', 'app.js');
const htmlPath = path.join(__dirname, 'public', 'index.html');
function fail(message) { throw new Error('[Quota patch] ' + message); }
let app = fs.readFileSync(appPath, 'utf8');
const oldJsonConfig = [
  '        maxOutputTokens: maxTokens,',
  "        responseMimeType: 'application/json',",
  '        responseSchema: OUTPUT_SCHEMA,',
  '        ...(search ? { temperature: 1.0 } : {})'
].join('\n');
const newJsonConfig = [
  '        maxOutputTokens: maxTokens,',
  "        ...(search ? { temperature: 1.0 } : { responseMimeType: 'application/json', responseSchema: OUTPUT_SCHEMA })"
].join('\n');
if (!app.includes(oldJsonConfig)) fail('Could not locate Gemini JSON/search conflict.');
app = app.replace(oldJsonConfig, newJsonConfig);
app = app.replace("return localStorage.getItem('munpilot_gemini_model') || 'gemini-3.5-flash';", "return localStorage.getItem('munpilot_gemini_model') || 'gemini-3.8-flash';");
const start = app.indexOf('function getGeminiModelLadder(search) {');
const end = app.indexOf('\nasync function callGemini', start);
if (start < 0 || end < 0) fail('Could not locate Gemini model ladder.');
const ladder = [
  'function getGeminiModelLadder(search) {',
  '  // Follow the Google AI Studio quotas supplied by the project owner.',
  '  // Gemini 3+ Search grounding is 0/0; the enabled Search tier is Gemini 2.5.',
  '  const smart = [',
  "    'gemini-3.8-flash',",
  "    'gemini-3.6-flash',",
  "    'gemini-3.1-flash-lite',",
  "    'gemini-2.5-flash-lite'",
  '  ];',
  "  const groundedSearch = ['gemini-2.5-flash-lite'];",
  '  const chosen = getSelectedModel();',
  '  const selected = smart.includes(chosen) ? [chosen] : [];',
  '  return search ? groundedSearch : [...new Set([...selected, ...smart])];',
  '}'
].join('\n');
app = app.slice(0, start) + ladder + app.slice(end);
fs.writeFileSync(appPath, app);
let html = fs.readFileSync(htmlPath, 'utf8');
const selector = '<select class="input" id="geminiModel"><option value="gemini-3.8-flash">Gemini 3.8 Flash · Recommended</option><option value="gemini-3.6-flash">Gemini 3.6 Flash</option><option value="gemini-3.1-flash-lite">Gemini 3.1 Flash-Lite · High quota</option><option value="gemini-2.5-flash-lite">Gemini 2.5 Flash-Lite · Web research</option></select>';
const pattern = /<select class="input" id="geminiModel">[\s\S]*?<\/select>/;
if (!pattern.test(html)) fail('Could not locate Gemini model selector.');
html = html.replace(pattern, selector);
fs.writeFileSync(htmlPath, html);
console.log('MUNPilot quota-aware Gemini models configured.');
