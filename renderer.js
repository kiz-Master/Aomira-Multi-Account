'use strict';
const $=id=>document.getElementById(id);
const api=window.manager;
let current=null,editing=null;
const statusMap={stopped:'Đã dừng',starting:'Đang mở…',visible:'Đang hiển thị',hidden:'Đang ẩn',stopping:'Đang dừng…'};
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function button(label,cls,onClick,disabled=false){const el=node('button',cls,label);el.disabled=disabled;el.addEventListener('click',onClick);return el;}
function render(state){
  current=state;$('count').textContent=state.active+' / '+state.max;
  $('directCount').textContent=state.groups.direct+' / 3';
  $('proxyCount').textContent=state.groups.proxy+' / 3';
  $('directCards').replaceChildren();$('proxyCards').replaceChildren();
  for(const p of state.profiles){
    const card=node('article','profile');
    const top=node('div','top');top.append(node('div','avatar',String(p.id).padStart(2,'0')),node('span','status '+p.status,statusMap[p.status]));
    card.append(top,node('h3','',p.name),node('div','connection',p.group==='proxy'?(p.proxy.enabled?'HTTP proxy · '+p.proxy.host+':'+p.proxy.port:'Chưa cài proxy'):(p.proxy.enabled?'Cần tắt proxy':'Kết nối trực tiếp')));
    if(p.note||p.connectionIssue)card.append(node('div','note',p.note||p.connectionIssue));
    const buttons=node('div','buttons');
    const busy=p.status==='starting'||p.status==='stopping';
    buttons.append(button(p.status==='stopped'?'Mở':'Hiện','primary',()=>act('open',p.id),busy||(p.status==='stopped'&&(!!p.connectionIssue||state.active>=state.max||state.groups[p.group]>=3))),
      button('Ẩn','',()=>act('hide',p.id),p.status!=='visible'),
      button('Dừng','danger',()=>act('stop',p.id),busy||p.status==='stopped'));
    card.append(buttons,button('Cấu hình','settings-btn',()=>edit(p),p.status!=='stopped'));
    $(p.group==='direct'?'directCards':'proxyCards').append(card);
  }
  $('stopAll').disabled=!state.active;
}
async function act(method,...args){
  $('notice').textContent='';
  try{const result=await api[method](...args);if(!result.ok)throw Error(result.error);}catch(e){$('notice').textContent=e.message;}
}
function edit(p){
  editing=p.id;$('name').value=p.name;$('enabled').checked=p.group==='proxy';$('enabled').disabled=p.group==='direct';
  $('host').value=p.proxy.host;$('port').value=p.proxy.port||'';$('username').value=p.proxy.username;
  $('password').value='';$('passwordHint').textContent=p.proxy.hasPassword?'Đã lưu mật khẩu. Để trống để giữ lại nếu máy chủ, cổng và tên đăng nhập không đổi.':'Chỉ nhập nếu proxy cần xác thực.';
  $('proxyFields').disabled=!$('enabled').checked;$('formError').textContent='';$('settings').showModal();
}
$('enabled').onchange=()=>{$('proxyFields').disabled=!$('enabled').checked;};
function closeDialog(){$('password').value='';$('settings').close();editing=null;}
$('cancel').onclick=closeDialog;$('cancel2').onclick=closeDialog;
$('settings').addEventListener('close',()=>{$('password').value='';editing=null;});
$('form').onsubmit=async e=>{
  e.preventDefault();$('formError').textContent='';$('save').disabled=true;
  try{
    const r=await api.save(editing,{name:$('name').value,enabled:$('enabled').checked,host:$('host').value,port:$('port').value,username:$('username').value,password:$('password').value});
    if(!r.ok)throw Error(r.error);closeDialog();
  }catch(err){$('formError').textContent=err.message;}
  finally{$('save').disabled=false;}
};
$('tray').onclick=()=>act('hideManager');
$('quit').onclick=()=>{if(confirm('Thoát ứng dụng và đóng tất cả phiên game?'))void act('quit');};
$('stopAll').onclick=()=>{if(confirm('Dừng tất cả profile đang chạy?'))void act('stopAll');};
api.onState(render);
api.list().then(r=>{if(r.ok)render(r.data);else $('notice').textContent=r.error;}).catch(()=>{$('notice').textContent='Không kết nối được trình quản lý.';});
