'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('manager',{
  list:()=>ipcRenderer.invoke('profiles:list'),
  open:id=>ipcRenderer.invoke('profiles:open',id),
  hide:id=>ipcRenderer.invoke('profiles:hide',id),
  stop:id=>ipcRenderer.invoke('profiles:stop',id),
  save:(id,data)=>ipcRenderer.invoke('profiles:save',id,data),
  stopAll:()=>ipcRenderer.invoke('profiles:stop-all'),
  hideManager:()=>ipcRenderer.invoke('profiles:hide-manager'),
  quit:()=>ipcRenderer.invoke('profiles:quit'),
  onState:fn=>{const listener=(_e,state)=>fn(state);ipcRenderer.on('profiles:state',listener);return ()=>ipcRenderer.removeListener('profiles:state',listener);}
});
