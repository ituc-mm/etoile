/* Etoile shared save API, schema 1 (integration draft). Same-origin browser storage. */
(function(root){
 'use strict';
 const KEY='etoile_save', VERSION=1;
 // Explicit game-owned keys only; never clear localStorage or user settings.
 const LEGACY=['etoile05intro','etoile05ready','etoile05after','etoile-story-last-episode','etoile-battle-002'];
 const copy=v=>JSON.parse(JSON.stringify(v));
 const id=()=>root.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
 function read(){
  const raw=root.localStorage.getItem(KEY);if(raw===null)return null;
  const data=JSON.parse(raw);
  if(!data||data.schemaVersion!==VERSION||typeof data.saveId!=='string'||!Number.isSafeInteger(data.revision)||!data.garden||!data.battle||!data.story)throw new Error('未対応または破損したセーブデータ');
  return data;
 }
 function create(garden){
  const existing=read();if(existing)return existing;
  const now=Date.now();const data={schemaVersion:VERSION,saveId:id(),revision:0,createdAt:now,savedAt:now,garden:copy(garden),battle:{},story:{}};
  root.localStorage.setItem(KEY,JSON.stringify(data));return data;
 }
 function update(mutator,expected={}){
  const data=read();if(!data)throw new Error('セーブデータが初期化されています');
  if(expected.saveId!==undefined&&data.saveId!==expected.saveId||expected.revision!==undefined&&data.revision!==expected.revision)throw new Error('別の画面でセーブが更新されました。再読み込みしてください');
  const draft=copy(data);mutator(draft);
  // Revision and identity are managed by this API, not screen-specific code.
  draft.schemaVersion=VERSION;draft.saveId=data.saveId;draft.createdAt=data.createdAt;draft.revision=data.revision+1;draft.savedAt=Date.now();
  if(!draft.garden||!draft.battle||!draft.story)throw new Error('セーブ構造が不正です');
  root.localStorage.setItem(KEY,JSON.stringify(draft));return draft;
 }
 function reset(){for(const k of LEGACY)root.localStorage.removeItem(k);root.localStorage.removeItem(KEY)}
 root.EtoileSave=Object.freeze({key:KEY,schemaVersion:VERSION,read,create,update,reset});
})(window);
