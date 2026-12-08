import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import vm from 'node:vm';

const here=dirname(fileURLToPath(import.meta.url));
export const appPath=resolve(here,'../app/index.html');
export const html=readFileSync(appPath,'utf8');
export const appScript=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].at(-1)?.[1];
if(!appScript?.startsWith("\n'use strict';"))throw Error('Inline app script could not be located');

class FakeElement {
 constructor(id=''){
  this.id=id;this.value='';this.textContent='';this.style={};this.checked=false;this.disabled=false;this.hidden=false;
  this.children=[];this.dataset={};this.className='';this.classList={toggle(){},add(){},remove(){}};
  this.firstChild=null;this.parentElement=null;
 }
 addEventListener(){}
 append(...items){this.children.push(...items);}
 replaceChildren(...items){this.children=[...items];}
 getAttribute(){return null;}
 setAttribute(){}
 closest(){return null;}
}
export function harness({fetch:fetchImpl,stored={},bridge=null}={}){
 const elements=new Map();
 const defaults={language:'fr',radioType:'artist',targetType:'tracks',target:'25',surprise:'50',personalCuriosity:'65',tagOperator:'OR',artist:'',mbid:'',tags:''};
 function getElementById(id){
  if(!elements.has(id)){
   const e=new FakeElement(id);
   if(Object.hasOwn(defaults,id))e.value=defaults[id];
   elements.set(id,e);
  }
  return elements.get(id);
 }
 const store=new Map(Object.entries(stored));
 const document={
  getElementById,createElement:name=>new FakeElement(name),documentElement:{lang:'fr'},
  querySelectorAll:()=>[],createTreeWalker:()=>({nextNode:()=>false,currentNode:null}),
  activeElement:null
 };
 const fakeWindow={addEventListener(){}};
 const context={
  document,window:fakeWindow,console:{warn(){},log(){},error(){}},
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
  fetch:fetchImpl??(async()=>{throw new Error('Tests must mock network requests');}),
  performance:{now:()=>Date.now()},AbortController,URL,URLSearchParams,
  setTimeout,clearTimeout,setInterval:()=>1,clearInterval:()=>{},
  MutationObserver:class {observe(){} disconnect(){}},NodeFilter:{SHOW_TEXT:4},
  chrome:bridge?.chrome,fb2k:bridge?.fb2k,
 };
 vm.createContext(context);
 vm.runInContext(appScript,context,{filename:'listenbrainz-radio-0.9.0-beta.1.js',timeout:8000});
 return {context,elements,store,el:getElementById,run:(code)=>vm.runInContext(code,context,{timeout:10000})};
}
