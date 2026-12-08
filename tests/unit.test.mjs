import test from 'node:test';
import assert from 'node:assert/strict';
import {harness,html,appScript} from './harness.mjs';

const mockTrack=(artist,title,i,alternative=false)=>({artist,title,path:`C:/music/${i}.flac`,duration:185+i*2,
 graphHop:0,seedSource:artist,listenCount:100-i,localAlternative:alternative,radioPass:0});

test('Application HTML contains embedded JavaScript, localized UI and no network-loaded script',()=>{
 assert.match(html,/<html lang="fr">/);
 assert.match(html,/id="language"/);
 assert.match(html,/JSZip v3\.10\.1/);
 assert.doesNotMatch(html,/<script[^>]+src\s*=/i);
 assert.ok(appScript.length>100_000);
});

test('Unicode normalization is safe for distinct Japanese, Cyrillic and Korean artists',()=>{
 const h=harness();
 assert.equal(h.run("artistEquals('椎名林檎','宇多田ヒカル')"),false);
 assert.equal(h.run("artistEquals('Кино','ДДТ')"),false);
 assert.equal(h.run("artistEquals('방탄소년단','블랙핑크')"),false);
 assert.equal(h.run("artistEquals('Björk','Bjork')"),true);
 assert.equal(h.run("Boolean(simpleTitle('夜に駆ける'))"),true);
 assert.equal(h.run("Boolean(simplifiedArtist('محمد عبده'))"),true);
});

test('Titles are matched by title and primary artist, not only album artist',()=>{
 const h=harness();
 assert.equal(h.run("artistCreditMatches('PJ Harvey','PJ Harvey')"),true);
 assert.equal(h.run("artistCreditMatches('Courtney Barnett','The Velvet Underground')"),false);
 assert.equal(h.run("simpleTitle('The Passenger (Remastered 2020)') === simpleTitle('The Passenger')"),true);
});

test('A deterministic pool yields identical playlist and limited artist repetition',()=>{
 const h=harness();
 const pool=Array.from({length:60},(_,i)=>mockTrack(`Artist ${Math.floor(i/4)}`,`Track ${i}`,i));
 h.context.testPool=pool;
 const a=h.run('diversifiedSelection(testPool,25,50)').map(x=>x.path);
 const b=h.run('diversifiedSelection(testPool,25,50)').map(x=>x.path);
 assert.deepEqual(a,b);
 assert.equal(a.length,25);
 assert.equal(new Set(a).size,25);
 assert.ok(new Set(a.map(x=>Math.floor(Number(x.match(/(\d+)\.flac/)[1])/4))).size>=12);
});

test('Curiosity 20 vs 90 uses exactly the same candidates and favors known tracks at 20',()=>{
 const h=harness();
 const pool=Array.from({length:65},(_,i)=>mockTrack(`Artist ${Math.floor(i/3)}`,`Track ${i}`,i,i>=25));
 h.context.testPool=pool;
 const profile={source:'test fixture',artists:{},tracks:{},recent:{},maxArtist:50,maxTrack:20};
 for(let i=0;i<30;i++){
  const a=pool[i].artist,t=pool[i].title;
  profile.artists[h.run(`simplifiedArtist(${JSON.stringify(a)})`)]=50;
  profile.tracks[h.run(`personalTrackKey(${JSON.stringify(a)},${JSON.stringify(t)})`)]=20;
 }
 h.context.testProfile=profile;
 h.run('personalProfile=testProfile');h.el('personalEnabled').checked=true;
 const low=h.run("$('personalCuriosity').value='20'; diversifiedSelection(testPool,25,50)");
 const high=h.run("$('personalCuriosity').value='90'; diversifiedSelection(testPool,25,50)");
 const known=(items)=>items.filter(x=>profile.tracks[h.run(`personalTrackKey(${JSON.stringify(x.artist)},${JSON.stringify(x.title)})`)]).length;
 assert.equal(low.length,25);assert.equal(high.length,25);
 assert.ok(known(low)>known(high),`known at 20=${known(low)} vs at 90=${known(high)}`);
});

test('Official ListenBrainz JSONL recognizes valid and invalid rows',async()=>{
 const h=harness();
 const valid={listened_at:1760000000,track_metadata:{artist_name:'椎名林檎',track_name:'本能'}};
 const input=[JSON.stringify(valid),'not-json',JSON.stringify({track_metadata:{artist_name:'No Title'}})].join('\n');
 h.context.testInput=input;
 const acc=await h.run('(async()=>{const a=newListenAccumulator();await parseListenJsonl(testInput,a);return a})()');
 assert.equal(acc.rows,1);assert.equal(acc.skipped,2);
 assert.equal(Object.keys(acc.artists).length,1);
 assert.equal(Object.keys(acc.tracks).length,1);
});

test('HTTP 503 and timeout are rejected with no actual internet calls',async()=>{
 const h=harness({fetch:async()=>({ok:false,status:503})});
 const r=await h.run("jsonHttp('https://api.listenbrainz.org/test',{},100)");
 assert.equal(r.response.status,503);
 const t=harness({fetch:(_url,{signal})=>new Promise((resolve,reject)=>{
  signal.addEventListener('abort',()=>reject(Object.assign(new Error('aborted'),{name:'AbortError'})),{once:true});
 })});
 await assert.rejects(t.run("jsonHttp('https://api.listenbrainz.org/test',{},30)"),/Délai réseau dépassé/);
});

test('Aborting a search interrupts an in-flight HTTP request',async()=>{
 const h=harness({fetch:(_url,{signal})=>new Promise((_,reject)=>{
  signal.addEventListener('abort',()=>reject(new Error('aborted')),{once:true});
 })});
 const pending=h.run("(async()=>{searchAbortController=new AbortController();return jsonHttp('https://api.listenbrainz.org/test',{},3000)})()");
 h.run('searchAbortController.abort()');
 await assert.rejects(pending,e=>e?.name==='SearchCancelled');
});

test('Stored radio and UI language settings survive reload without changing the engine',()=>{
 const h=harness();
 h.el('artist').value='PJ Harvey';h.el('target').value='25';h.el('surprise').value='60';
 h.run("seedManualOverride=true;storeRadioSettings();setUiLanguage('en')");
 const refreshed=harness({stored:Object.fromEntries(h.store)});
 assert.equal(refreshed.el('artist').value,'PJ Harvey');
 assert.equal(refreshed.el('surprise').value,'60');
 assert.equal(refreshed.el('language').value,'en');
 assert.equal(refreshed.run('seedManualOverride'),true);
});

test('MusicBrainz caps retries and 503 failures across an entire search, even with successes in between',async()=>{
 const h=harness();
 h.context.fakeResponses=[503,200,503,200,503,200,503,200,503,200,200];
 const result=await h.run(`(async()=>{
  let requests=0,successful=0,failed=0;
  activePerf={mbRequests:0,mb503:0,mbRetryAttempts:0,mbCircuitTrips:0,mbCircuitSkipped:0};
  waitSearch=async()=>{};
  jsonHttp=async()=>{
   requests++;
   const status=fakeResponses.shift();
   if(status===undefined)throw Error('Unexpected extra request');
   return {response:{ok:status===200,status,headers:{get:()=>null}},data:{recordings:[]}};
  };
  clock.last=Date.now()-1150;
  for(let i=0;i<12;i++){
   clock.last=Date.now()-1150;
   try{await mbGet('https://musicbrainz.org/ws/2/recording/?test');successful++;}
   catch(e){failed++;}
  }
  return {requests,successful,failed,errors:activePerf.mb503,retries:activePerf.mbRetryAttempts,
          skipped:activePerf.mbCircuitSkipped,trips:activePerf.mbCircuitTrips};
 })()`);
 assert.equal(result.errors,5,'5 failures must shut off MusicBrainz for this search');
 assert.equal(result.retries,2,'only 2 transient retries allowed per search');
 assert.ok(result.requests<=9,`too many MusicBrainz requests: ${result.requests}`);
 assert.ok(result.skipped>0,'subsequent batches must skip MusicBrainz');
 assert.ok(result.trips>=1,'diagnostics must report breaker trip');
 // A new search starts with a fresh budget, without permanently disabling MB.
 const resumed=await h.run(`(async()=>{
   activePerf={mbRequests:0,mb503:0,mbRetryAttempts:0,mbCircuitTrips:0,mbCircuitSkipped:0};
   jsonHttp=async()=>({response:{ok:true,status:200,headers:{get:()=>null}},data:{recordings:[1]}});
   clock.last=Date.now()-1150;
   const value=await mbGet('https://musicbrainz.org/ws/2/recording/?test');
   return {count:value.recordings.length,requests:activePerf.mbRequests};
 })()`);
 assert.equal(resumed.count,1);
 assert.equal(resumed.requests,1);
});

test('MusicBrainz healthy responses and permanent 404 do not trigger retries',async()=>{
 const h=harness();
 const result=await h.run(`(async()=>{
  activePerf={mbRequests:0,mb503:0,mbRetryAttempts:0,mbCircuitTrips:0,mbCircuitSkipped:0};
  clock.last=Date.now()-1150;
  waitSearch=async()=>{};
  let status=200;
  jsonHttp=async()=>({response:{ok:status===200,status,headers:{get:()=>null}},data:{ok:true}});
  await mbGet('https://musicbrainz.org/ws/2/artist/?test');
  clock.last=Date.now()-1150;
  status=404;
  let error='';try{await mbGet('https://musicbrainz.org/ws/2/artist/?missing');}catch(e){error=e.message;}
  return {requests:activePerf.mbRequests,retries:activePerf.mbRetryAttempts,errors:activePerf.mb503,error};
 })()`);
 assert.equal(result.requests,2);
 assert.equal(result.retries,0);
 assert.equal(result.errors,0);
 assert.match(result.error,/HTTP 404/);
});


test('MusicBrainz skipped batches are distinguishable from attempted failures',()=>{
 const h=harness();
 const result=h.run(`(()=>{
  activePerf={mb503:5,mbCircuitSkipped:0};
  let error;
  try{mbSkipUnavailable();}catch(e){error=e;}
  return {code:error.code,skipped:mbBatchWasSkipped(error),skippedCount:activePerf.mbCircuitSkipped,
    actualError:mbBatchWasSkipped(new Error('MusicBrainz HTTP 503'))};
 })()`);
 assert.equal(result.code,'MB_REQUEST_SKIPPED');
 assert.equal(result.skipped,true);
 assert.equal(result.skippedCount,1);
 assert.equal(result.actualError,false);
});

test('Shipped app labels skipped MusicBrainz batches separately and has no Foobar-per-track metric',()=>{
 assert.match(html,/lots réellement échoués/);
 assert.match(html,/lots évités \(protection\)/);
 assert.doesNotMatch(html,/requêtes Foobar\/titre/);
 assert.match(html,/added===1\?" titre ajouté\."/);
});
