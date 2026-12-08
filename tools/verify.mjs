import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {harness,html,appScript,appPath} from '../tests/harness.mjs';

// Freeze the reference behavior: this development bundle is NOT a rewrite of the tested radio engine.
// A future intentional application change must get a new baseline + regression tests.
const EXPECTED_APP_SHA256='ca6013621601e42f15cbd09a7ca49c20197c976cec27e373d39a6653fd6bc092';
const actual=createHash('sha256').update(readFileSync(appPath)).digest('hex');
if(actual!==EXPECTED_APP_SHA256)throw Error(`App differs from beta 0.9.0-beta.1 baseline: ${actual}`);
new vm.Script(appScript,{filename:'listenbrainz-radio.js'});
const version=html.match(/<title>ListenBrainz Radio ([^<]+)<\/title>/)?.[1];
const visible=html.match(/ListenBrainz Radio <small>([^<]+)<\/small>/)?.[1];
if(version!=='0.9.0-beta.1'||visible!==version)throw Error(`App version inconsistent: ${version} vs ${visible}`);
if(!html.includes('JSZip v3.10.1'))throw Error('Missing embedded JSZip notice');
const license=readFileSync(new URL('../LICENSE',import.meta.url),'utf8');
if(!license.startsWith('MIT License\n')||!license.includes('Copyright (c) 2026 Thomas Andro'))throw Error('Missing project MIT license');
const thirdParty=readFileSync(new URL('../docs/THIRD_PARTY_LICENSES.md',import.meta.url),'utf8');
if(!thirdParty.includes('## JSZip')||!thirdParty.includes('## pako'))throw Error('Missing third-party license notices');
if(/<script\b[^>]*\bsrc\s*=/i.test(html))throw Error('Remote script included; offline build expected');
const h=harness();
const en=h.run('Object.keys(UI_EN)');
const keys=[...html.matchAll(/data-i18n="([^"]+)"/g)].map(v=>v[1]);
const missing=[...new Set(keys)].filter(k=>!en.includes(k));
if(missing.length)throw Error(`Missing English translations: ${missing.join(', ')}`);
// Check the shipped app (not dev tests) for user-specific data before packaging.
const personalPatterns=[
 /\b(?:gloq|andruccini|cieah)\b/i,
 /C:\\Users\\[^\\\s"'<]{2,}/i,
 /(?:190[\s\u202f]?726|407[\s\u202f]?709)/,
 /lastfm_radio_.*\.zip/i
];
for(const rule of personalPatterns)if(rule.test(html))throw Error(`Possible personal data in app: ${rule}`);
console.log(`✓ App 0.9.0-beta.1 SHA-256 verified (${actual.slice(0,12)}…)`);
console.log(`✓ JS syntax, embedded dependency notice, ${new Set(keys).size} translation keys`);
console.log('✓ No known personal identifiers detected in distributable HTML');
