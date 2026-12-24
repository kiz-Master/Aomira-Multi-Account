'use strict';
const net = require('node:net');
const PROFILE_COUNT = 6;
const MAX_ACTIVE = 6;
const MAX_PER_GROUP = 3;
const GAME_URL = 'https://play.aomira.net/';
const defaultProfiles = () => Array.from({length:PROFILE_COUNT}, (_, i) => ({
  id:i+1, name:'Tài khoản '+(i+1), proxy:{enabled:false,host:'',port:0,username:'',secret:''}
}));
function validId(id) {
  if (!Number.isInteger(id) || id < 1 || id > PROFILE_COUNT) throw Error('Profile không hợp lệ.');
  return id;
}
function groupOf(id) { return validId(id) <= 3 ? 'direct' : 'proxy'; }
function groupCount(active, group) {
  return [...active.keys()].filter(id => groupOf(id) === group).length;
}
function connectionIssue(p) {
  const group = groupOf(p.id);
  if (group === 'direct' && p.proxy.enabled) return 'Profile 1–3 dùng kết nối trực tiếp. Hãy tắt proxy trong Cấu hình.';
  if (group === 'proxy' && !p.proxy.enabled) return 'Profile 4–6 cần cấu hình HTTP proxy trước khi mở.';
  return '';
}
function validHost(host) {
  return typeof host === 'string' && host.length <= 253 &&
    (net.isIP(host) === 4 || (host.includes('.') && !/^[\d.]+$/.test(host) &&
    host.split('.').every(s => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(s))));
}
function permittedPage(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && !u.username && !u.password && !u.port &&
      (u.hostname === 'aomira.net' || u.hostname.endsWith('.aomira.net'));
  } catch { return false; }
}
function normalizeUpdate(old, data, encrypt) {
  if (!data || typeof data !== 'object') throw Error('Cấu hình không hợp lệ.');
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  if (!name || name.length > 50) throw Error('Tên phải có từ 1 đến 50 ký tự.');
  const enabled = data.enabled === true;
  if (groupOf(old.id) === 'direct' && enabled) throw Error('Profile 1–3 chỉ dùng kết nối trực tiếp.');
  if (!enabled) return {id:old.id,name,proxy:{enabled:false,host:'',port:0,username:'',secret:''}};
  const host = typeof data.host === 'string' ? data.host.trim().toLowerCase() : '';
  const port = Number(data.port);
  const username = typeof data.username === 'string' ? data.username.trim() : '';
  const password = typeof data.password === 'string' ? data.password : '';
  if (!validHost(host) || !Number.isInteger(port) || port<1 || port>65535) throw Error('Nhập IP/tên máy chủ và cổng từ 1 đến 65535.');
  if (username.length>256 || password.length>1024) throw Error('Thông tin xác thực quá dài.');
  let secret = '';
  if (password) {
    if (!username) throw Error('Cần tên đăng nhập proxy.');
    secret = encrypt(password);
  } else if (username && !data.clearPassword && old.proxy.host===host &&
      old.proxy.port===port && old.proxy.username===username) {
    secret = old.proxy.secret;
  }
  if (username && !secret) throw Error('Nhập mật khẩu proxy.');
  return {id:old.id,name,proxy:{enabled,host,port,username,secret}};
}
function proxyConfig(p) {
  if (!p.enabled) return {mode:'direct'};
  if (!validHost(p.host) || !Number.isInteger(p.port) || p.port<1 || p.port>65535) throw Error('Proxy đã lưu không hợp lệ.');
  return {mode:'fixed_servers',proxyRules:'http://'+p.host+':'+p.port};
}
function authMatches(p,a,d) {
  return Boolean(p.enabled && p.username && p.secret && a?.isProxy &&
    String(a.host).toLowerCase()===p.host && Number(a.port)===p.port && d?.firstAuthAttempt!==false);
}
function publicProfile(p) {
  const {secret,...proxy}=p.proxy;
  return {id:p.id,name:p.name,group:groupOf(p.id),connectionIssue:connectionIssue(p),proxy:{...proxy,hasPassword:Boolean(secret)}};
}
function canStart(active,id) { const group=groupOf(id); return active.has(id) || (active.size < MAX_ACTIVE && groupCount(active,group) < MAX_PER_GROUP); }
module.exports={PROFILE_COUNT,MAX_ACTIVE,MAX_PER_GROUP,groupOf,groupCount,connectionIssue,GAME_URL,defaultProfiles,validId,validHost,permittedPage,normalizeUpdate,proxyConfig,authMatches,publicProfile,canStart};
