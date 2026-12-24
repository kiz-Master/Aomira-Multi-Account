'use strict';
const {app,BrowserWindow,session,ipcMain,Tray,Menu,nativeImage,safeStorage,dialog}=require('electron');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const C=require('./config');
app.setName('Aomira Multi Account V2');
app.setAppUserModelId('local.aomira.manager.v2');
app.enableSandbox();
const locked=app.requestSingleInstanceLock();
if(!locked) app.quit();
else boot();
function boot(){
  let manager,tray,quitting=false,profiles,configPath;
  const active=new Map();
  const uiPath=path.join(__dirname,'index.html');
  const icon=path.join(__dirname,'icon.png');
  const managerURL=pathToFileURL(uiPath).href;
  function loadProfiles(){
    const defaults=C.defaultProfiles();
    if(!fs.existsSync(configPath)) return defaults;
    const saved=JSON.parse(fs.readFileSync(configPath,'utf8'));
    if(!Array.isArray(saved)||saved.length!==6) throw Error('Tệp cấu hình không hợp lệ.');
    return defaults.map((p,i)=>{
      const s=saved[i];
      if(!s || s.id!==p.id || typeof s.name!=='string' || !s.name.trim() || s.name.length>50 || !s.proxy ||
        typeof s.proxy.username!=='string'||typeof s.proxy.secret!=='string'||typeof s.proxy.enabled!=='boolean')
        throw Error('Tệp cấu hình không hợp lệ.');
      C.proxyConfig(s.proxy);
      if(s.proxy.enabled && s.proxy.username && !s.proxy.secret) throw Error('Thiếu thông tin xác thực.');
      return s;
    });
  }
  function persist(next){
    const tmp=configPath+'.tmp';
    fs.writeFileSync(tmp,JSON.stringify(next,null,2),{mode:0o600});
    fs.renameSync(tmp,configPath);
    profiles=next;
  }
  function encrypt(value){
    if(process.platform!=='win32'||!safeStorage.isEncryptionAvailable()) throw Error('Không thể mã hóa mật khẩu bằng Windows. Không lưu mật khẩu.');
    return safeStorage.encryptString(value).toString('base64');
  }
  function decrypt(secret){
    if(process.platform!=='win32'||!safeStorage.isEncryptionAvailable()) throw Error('Không thể giải mã mật khẩu.');
    return safeStorage.decryptString(Buffer.from(secret,'base64'));
  }
  function state(){
    return {max:C.MAX_ACTIVE,active:active.size,groups:{direct:C.groupCount(active,'direct'),proxy:C.groupCount(active,'proxy')},profiles:profiles.map(p=>{
      const a=active.get(p.id);
      return {...C.publicProfile(p),status:a?.status||'stopped',note:a?.note||''};
    })};
  }
  function publish(){
    if(manager&&!manager.isDestroyed())manager.webContents.send('profiles:state',state());
    if(tray) tray.setToolTip('Aomira V2.1 — '+active.size+'/'+C.MAX_ACTIVE+' profile');
  }
  function showManager(){
    if(!manager||manager.isDestroyed())return;
    if(manager.isMinimized())manager.restore();
    manager.show();manager.focus();
  }
  function visibility(a){
    if(!a.win||a.win.isDestroyed()||a.status==='stopping')return;
    a.status=a.win.isVisible()&&!a.win.isMinimized()?'visible':'hidden';
    publish();
  }
  function showProfile(a){
    if(!a.win||a.win.isDestroyed()||a.status==='stopping')throw Error('Profile đang khởi động hoặc dừng.');
    if(a.win.isMinimized())a.win.restore();
    a.win.show();a.win.focus();visibility(a);
  }
  async function stop(id){
    C.validId(id);
    const a=active.get(id);
    if(!a)return;
    if(a.status==='starting')throw Error('Đợi profile khởi động xong.');
    if(a.stopPromise)return a.stopPromise;
    a.status='stopping';publish();
    a.stopPromise=(async()=>{
      try{
        if(a.win&&!a.win.isDestroyed())a.win.destroy();
        await a.ses.closeAllConnections();
        await a.ses.clearAuthCache();
        a.ses.flushStorageData();
        await a.ses.cookies.flushStore();
      } finally {
        active.delete(id);publish();
      }
    })();
    return a.stopPromise;
  }
  async function open(id){
    C.validId(id);
    const existing=active.get(id);
    if(existing){showProfile(existing);return;}
    if(!C.canStart(active,id))throw Error('Nhóm kết nối đã đủ 3 profile đang hoạt động.');
    const p=profiles[id-1];
    const issue=C.connectionIssue(p);
    if(issue)throw Error(issue);
    const a={status:'starting',note:'',ses:session.fromPartition('persist:aomira-v2-profile-'+id),win:null,password:''};
    active.set(id,a);publish();
    try{
      if(p.proxy.enabled&&p.proxy.secret)a.password=decrypt(p.proxy.secret);
      await a.ses.setProxy(C.proxyConfig(p.proxy));
      await a.ses.closeAllConnections();
      await a.ses.clearAuthCache();
      a.ses.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));
      a.ses.setPermissionCheckHandler(()=>false);
      const win=new BrowserWindow({title:p.name,width:1180,height:800,minWidth:600,minHeight:450,
        autoHideMenuBar:true,icon,show:false,webPreferences:{session:a.ses,nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true}});
      a.win=win;
      win.setMenu(null);
      win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
      win.webContents.on('will-navigate',(e,url)=>{if(!C.permittedPage(url))e.preventDefault();});
      win.webContents.on('will-redirect',(e,url)=>{if(!C.permittedPage(url))e.preventDefault();});
      win.on('page-title-updated',(e)=>{e.preventDefault();});
      win.on('close',e=>{if(!quitting&&a.status!=='stopping'){e.preventDefault();win.hide();}});
      for(const event of ['show','hide','minimize','restore'])win.on(event,()=>visibility(a));
      win.webContents.on('did-fail-load',(_e,code,_desc,_url,mainFrame)=>{
        if(mainFrame&&code!==-3){a.note='Không tải được game (mã '+code+'). Kiểm tra mạng/proxy rồi dừng và mở lại.';publish();}
      });
      win.webContents.on('did-finish-load',()=>{a.note='';publish();});
      win.webContents.on('render-process-gone',()=>{a.note='Trang game gặp lỗi. Hãy dừng và mở lại.';publish();});
      win.on('closed',()=>{a.password=''; if(!quitting&&a.status!=='stopping')void stop(id).catch(()=>{});});
      a.status='visible';win.show();publish();
      void win.loadURL(C.GAME_URL).catch(()=>{if(active.get(id)===a&&a.status!=='stopping'){a.note='Không tải được trang game. Kiểm tra kết nối.';publish();}});
    }catch(e){
      a.status='stopping';
      if(a.win&&!a.win.isDestroyed())a.win.destroy();
      a.password='';
      active.delete(id);publish();
      throw Error('Không mở được profile. Kiểm tra cấu hình proxy và mật khẩu đã lưu.');
    }
  }
  app.on('login',(event,wc,details,auth,callback)=>{
    const a=[...active.values()].find(x=>x.win&&!x.win.isDestroyed()&&x.win.webContents===wc);
    if(!a||!auth?.isProxy)return;
    event.preventDefault();
    const id=[...active.entries()].find(([,x])=>x===a)[0];
    const p=profiles[id-1].proxy;
    if(a.status!=='stopping'&&C.authMatches(p,auth,details)&&a.password)callback(p.username,a.password);
    else {a.note='Proxy yêu cầu xác thực hoặc từ chối thông tin đăng nhập.';publish();callback();}
  });
  function register(channel,fn){
    ipcMain.handle(channel,async(event,...args)=>{
      if(!manager||manager.isDestroyed()||event.sender!==manager.webContents||event.senderFrame!==manager.webContents.mainFrame||event.senderFrame.url!==managerURL)
        throw Error('Yêu cầu không được phép.');
      try{return {ok:true,data:await fn(...args)};}catch(e){return {ok:false,error:e.message};}
    });
  }
  app.on('second-instance',showManager);
  app.on('window-all-closed',()=>{});
  app.on('before-quit',()=>{quitting=true;});
  app.whenReady().then(()=>{
    configPath=path.join(app.getPath('userData'),'profiles-v2.json');
    try{profiles=loadProfiles();}catch{
      dialog.showErrorBox('Không đọc được cấu hình','Tệp profiles-v2.json bị lỗi. Hãy sao lưu và đổi tên tệp trong thư mục dữ liệu rồi mở lại.');
      app.quit();return;
    }
    register('profiles:list',state);
    register('profiles:open',open);
    register('profiles:hide',id=>{C.validId(id);const a=active.get(id);if(a?.win&&!a.win.isDestroyed()&&a.status!=='stopping')a.win.hide();});
    register('profiles:stop',stop);
    register('profiles:save',(id,data)=>{
      C.validId(id);
      if(active.has(id))throw Error('Dừng profile trước khi sửa cấu hình.');
      const next=profiles.slice();
      next[id-1]=C.normalizeUpdate(next[id-1],data,encrypt);
      persist(next);publish();
    });
    register('profiles:hide-manager',()=>manager.hide());
    register('profiles:stop-all',async()=>{for(const id of [...active.keys()])if(active.get(id)?.status!=='starting')await stop(id);});
    register('profiles:quit',()=>app.quit());
    manager=new BrowserWindow({width:1060,height:760,minWidth:760,minHeight:580,title:'Aomira Multi Account V2.1',icon,autoHideMenuBar:true,
      webPreferences:{preload:path.join(__dirname,'preload.js'),nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,partition:'manager-v2'}});
    manager.setMenu(null);
    manager.webContents.setWindowOpenHandler(()=>({action:'deny'}));
    manager.webContents.on('will-navigate',e=>e.preventDefault());
    manager.webContents.on('will-redirect',e=>e.preventDefault());
    manager.on('close',e=>{if(!quitting){e.preventDefault();manager.hide();}});
    tray=new Tray(nativeImage.createFromPath(icon).resize({width:24,height:24}));
    tray.setContextMenu(Menu.buildFromTemplate([
      {label:'Mở trình quản lý',click:showManager},
      {label:'Dừng tất cả profile',click:()=>{for(const id of [...active.keys()])if(active.get(id)?.status!=='starting')void stop(id).catch(()=>{});}},
      {type:'separator'},{label:'Thoát ứng dụng',click:()=>app.quit()}
    ]));
    tray.on('double-click',showManager);
    void manager.loadFile(uiPath);
    publish();
  }).catch(()=>{dialog.showErrorBox('Lỗi khởi động','Không khởi động được ứng dụng.');app.quit();});
}
