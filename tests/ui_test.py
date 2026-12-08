"""Chromium smoke tests for the shipped HTML, with a stub foobar2000 bridge.

Requirements for maintainers only: pip install playwright; python -m playwright install chromium.
No external HTTP requests are made. The music library is entirely synthetic.
"""
from __future__ import annotations

import os
import shutil
import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright

APP_DIR = Path(__file__).resolve().parents[1] / 'app'
HTML_CONTENT = (APP_DIR / 'index.html').read_text(encoding='utf-8')

BRIDGE = r"""(() => {
  const paths = Array.from({length: 8}, (_,i) => ({
    artist: 'PJ Harvey',title:'Song '+(i+1),path:'C:/MockMusic/PJ Harvey/song'+(i+1)+'.flac'
  }));
  const playlists = [];
  window.__testBridge = {paths,playlists};
  window.chrome = window.chrome || {};
  window.chrome.webview = {hostObjects:{sync:{foo_uie_webview:{
    nowPlaying:()=> 'PJ Harvey\u001fSong 1',
    searchLibrary:()=> 101,
    getMetaDBHandleListCount:()=>paths.length,
    formatMetaDBHandleList:()=>JSON.stringify(paths.map(p=>
      [p.artist,p.artist,p.title,'FLAC','220.000',p.path].join('\u001f'))),
    releaseMetaDBHandleList:()=>{},
    get playlistCount(){return playlists.length},
    findPlaylist:(name)=>playlists.findIndex(p=>p.name===name),
    createPlaylist:(_index,name)=>playlists.push({name,paths:[]}),
    getPlaylistItemCount:(index)=>playlists[index].paths.length,
    addPath:(index,_position,path)=>playlists[index].paths.push(path),
    getPlaylistItems:(index)=>JSON.stringify(playlists[index].paths),
    set activePlaylist(_index){}
  }}}};
  window.fb2k = {on:()=>{},invoke:async(method,args)=>{
    switch(method){
      case 'playback.getState': return {state:'stopped'};
      case 'playlist.getActive':return 0;
      case 'playlist.getSelectedItemHandles':return 202;
      case 'list.count':return 1;
      case 'list.item':return 203;
      case 'handle.formatTitle':return args.script==='%title%'?'Song 1':'PJ Harvey';
      case 'list.release':return null;
      default:throw Error('Missing fake foobar2000 method: '+method);
    }
  }};
})()"""

ARTIST_ID='11111111-2222-4333-8444-555555555555'
def rid(i):return f'00000000-0000-4000-8000-{i+1:012d}'

class BrowserTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.p=sync_playwright().start()
  executable=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium') or shutil.which('google-chrome')
  cls.browser=cls.p.chromium.launch(headless=True,executable_path=executable if executable else None,args=['--no-sandbox'])
 @classmethod
 def tearDownClass(cls):
  cls.browser.close();cls.p.stop()
 def open(self,with_bridge=False,stored=None):
  ctx=self.browser.new_context(viewport={'width':520,'height':1000},locale='fr-FR')
  page=ctx.new_page()
  page.route('https://**/*',lambda route:route.abort('blockedbyclient')) # no real network
  page.evaluate("""(items) => {
    const storage=new Map(Object.entries(items||{}));
    Object.defineProperty(window,'localStorage',{configurable:true,value:{
      getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),
      removeItem:k=>storage.delete(k),clear:()=>storage.clear()
    }});
  }""",stored or {})
  if with_bridge:page.evaluate(BRIDGE)
  # set_content avoids file:// and localhost restrictions in managed browsers.
  page.set_content(HTML_CONTENT,wait_until='load')
  return ctx,page

 def test_01_fresh_profile_without_foobar_shows_clear_message(self):
  ctx,page=self.open()
  try:
   self.assertIn('foobar2000',page.locator('#status').inner_text().lower())
   self.assertTrue(page.locator('#search').is_disabled())
   self.assertEqual(page.locator('#language').input_value(),'fr')
  finally:ctx.close()

 def test_02_language_switch_and_reload_persist(self):
  ctx,page=self.open()
  try:
   page.locator('#language').select_option('en')
   self.assertEqual(page.locator('html').get_attribute('lang'),'en')
   self.assertEqual(page.locator('#search').inner_text(),'Search')
   self.assertEqual(page.evaluate("localStorage.getItem('lbrainz.uiLanguage.v1')"),'en')
   page.locator('#language').select_option('fr')
   self.assertEqual(page.locator('#search').inner_text(),'Rechercher')
   ctx2,page2=self.open(stored={'lbrainz.uiLanguage.v1':'en'})
   try:self.assertEqual(page2.locator('#language').input_value(),'en')
   finally:ctx2.close()
  finally:ctx.close()

 def test_03_foobar_selection_sync_and_manual_override(self):
  ctx,page=self.open(True)
  try:
   page.locator('#selected').click()
   page.wait_for_function("document.getElementById('artist').value === 'PJ Harvey'")
   page.locator('#artist').fill('Nina Simone')
   page.locator('#refresh').click()
   page.wait_for_function("document.getElementById('artist').value === 'PJ Harvey'")
   self.assertEqual(page.locator('#artist').input_value(),'PJ Harvey')
  finally:ctx.close()

 def test_04_offline_network_error_clears_search_state(self):
  ctx,page=self.open(True)
  try:
   page.locator('#artist').fill('PJ Harvey')
   page.locator('#search').click()
   page.wait_for_function("document.querySelector('#status').textContent.includes('Erreur')",timeout=12000)
   self.assertFalse(page.locator('#search').is_disabled())
   self.assertNotIn('Recherche en cours',page.locator('#comparisonNote').inner_text())
  finally:ctx.close()

 def test_05_cancel_pending_radio_request(self):
  ctx,page=self.open(True)
  try:
   # Explicit MBID means there is no MusicBrainz artist lookup first.
   page.locator('#artist').fill('PJ Harvey')
   page.locator('#advancedRadio summary').click()
   page.locator('#mbid').fill(ARTIST_ID)
   # Don't install a blocking sync route handler: intercept via JS fetch instead.
   page.evaluate("""() => {
     window.fetch=(url,options={})=>new Promise((resolve,reject)=>{
       options.signal?.addEventListener('abort',()=>reject(Object.assign(new Error('aborted'),{name:'AbortError'})),{once:true});
     });
   }""")
   page.locator('#search').click()
   page.wait_for_function("!document.querySelector('#cancelSearch').disabled",timeout=4000)
   page.locator('#cancelSearch').click()
   page.wait_for_function("document.querySelector('#status').textContent.includes('annulée')",timeout=5000)
   self.assertFalse(page.locator('#search').is_disabled())
  finally:ctx.close()

 def test_06_mock_radio_creates_verified_foobar_playlist(self):
  ctx,page=self.open(True)
  try:
   page.locator('#artist').fill('PJ Harvey')
   page.locator('#advancedRadio summary').click()
   page.locator('#mbid').fill(ARTIST_ID)
   page.locator('#target').fill('2')
   # All API calls use fixture responses. Nothing leaves the browser.
   page.evaluate("""() => {
     const ids=Array.from({length:8},(_,i)=>'00000000-0000-4000-8000-'+String(i+1).padStart(12,'0'));
     const ok=data=>({ok:true,status:200,headers:{get:()=>null},json:async()=>data});
     window.fetch=async (url,options={})=>{
       url=String(url);
       if(url.includes('lb-radio/'))return ok({payload:{recordings:ids.map((id,i)=>({recording_mbid:id,similar_artist_mbid:'11111111-2222-4333-8444-555555555555',similar_artist_name:'PJ Harvey',total_listen_count:100-i}))}});
       if(url.includes('/ws/2/recording/?'))return ok({recordings:ids.map((id,i)=>({id,title:'Song '+(i+1),'artist-credit':[{name:'PJ Harvey',artist:{name:'PJ Harvey'}}]}))});
       if(url.includes('/1/metadata/recording/'))return ok({});
       throw Error('Unexpected mocked URL: '+url);
     };
   }""")
   page.locator('#search').click()
   page.wait_for_function("document.querySelector('#create').disabled===false",timeout=10000)
   self.assertGreaterEqual(page.locator('#results .item').count(),2)
   page.locator('#create').click()
   page.wait_for_function("document.querySelector('#status').textContent.includes('ordre vérifié')",timeout=10000)
   result=page.evaluate('window.__testBridge.playlists[0].paths')
   self.assertEqual(len(result),2)
   self.assertEqual(len(set(result)),2)
  finally:ctx.close()

 def test_07_ui_fits_narrow_panel(self):
  ctx,page=self.open()
  try:
   page.set_viewport_size({'width':350,'height':800})
   self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'),350)
   self.assertTrue(page.locator('#search').is_visible())
  finally:ctx.close()

 def test_08_zip_import_is_processed_locally(self):
  ctx,page=self.open()
  try:
   data=page.evaluate("""async () => {
     const zip=new JSZip();
     const lines=[
       {listened_at:1765000000,track_metadata:{artist_name:'椎名林檎',track_name:'本能'}},
       {listened_at:1765001000,track_metadata:{artist_name:'PJ Harvey',track_name:'Down by the Water'}}
     ].map(JSON.stringify).join('\\n');
     zip.file('listens/2026/12.jsonl',lines);
     const bytes=await zip.generateAsync({type:'uint8array'});
     await importListenBrainzZip(new File([bytes],'fixture.zip',{type:'application/zip'}));
     return {rows:personalProfile.rows,artists:Object.keys(personalProfile.artists).length,
       tracks:Object.keys(personalProfile.tracks).length,active:document.querySelector('#personalEnabled').checked};
   }""")
   self.assertEqual(data['rows'],2)
   self.assertEqual(data['artists'],2)
   self.assertEqual(data['tracks'],2)
   self.assertTrue(data['active'])
  finally:ctx.close()

 def test_09_one_track_is_grammatical_in_both_languages(self):
  ctx,page=self.open(True)
  try:
   page.locator('#artist').fill('PJ Harvey')
   page.locator('#advancedRadio summary').click()
   page.locator('#mbid').fill(ARTIST_ID)
   page.locator('#target').fill('1')
   page.evaluate("""() => {
     const id='00000000-0000-4000-8000-000000000001';
     const ok=data=>({ok:true,status:200,headers:{get:()=>null},json:async()=>data});
     window.fetch=async (url)=>{
       url=String(url);
       if(url.includes('lb-radio/'))return ok({payload:{recordings:[{recording_mbid:id,similar_artist_name:'PJ Harvey',total_listen_count:99}]}});
       if(url.includes('/ws/2/recording/?'))return ok({recordings:[{id,title:'Song 1','artist-credit':[{name:'PJ Harvey',artist:{name:'PJ Harvey'}}]}]});
       if(url.includes('/1/metadata/recording/'))return ok({});
       throw Error('Unexpected mocked URL: '+url);
     };
   }""")
   page.locator('#search').click()
   page.wait_for_function("document.querySelector('#create').disabled===false",timeout=12000)
   summary=page.locator('#summary').text_content()
   self.assertIn('Playlist : 1 titre, 1 artiste distinct',summary)
   self.assertIn('1 artiste distinct',page.locator('#status').inner_text())
   self.assertIn('0 lots réellement échoués, 0 lots évités (protection)',summary)
   self.assertNotIn('requêtes Foobar/titre',summary)
   page.locator('#create').click()
   page.wait_for_function("document.querySelector('#status').textContent.includes('1 titre ajouté.')",timeout=10000)
   self.assertEqual(len(page.evaluate('window.__testBridge.playlists[0].paths')),1)
   page.locator('#language').select_option('en')
   page.wait_for_function("document.querySelector('#status').textContent.includes('1 track added.')",timeout=5000)
  finally:ctx.close()

if __name__=='__main__':unittest.main(verbosity=2)
