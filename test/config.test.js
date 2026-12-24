const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../config');
const p=C.defaultProfiles()[3];
const update={name:'Kiếm khách',enabled:true,host:'proxy.example.com',port:'8080',username:'demo',password:'test-password'};
const enc=s=>'encrypted:'+s.length;
test('six separate IDs; three direct and three proxy sessions including hidden',()=>{
  assert.deepEqual(C.defaultProfiles().map(p=>p.id),[1,2,3,4,5,6]);
  const active=new Map([[1,{status:'hidden'}],[2,{status:'starting'}],[3,{status:'visible'}]]);
  assert.equal(C.canStart(active,4),true);
  assert.equal(C.canStart(active,1),true);
  active.set(4,{status:'hidden'});active.set(5,{status:'starting'});active.set(6,{status:'visible'});
  assert.equal(active.size,C.MAX_ACTIVE);
  assert.equal(C.groupCount(active,'direct'),3);
  assert.equal(C.groupCount(active,'proxy'),3);
  assert.equal(C.canStart(active,6),true);
  assert.throws(()=>C.canStart(active,7));
  active.delete(2);assert.equal(C.canStart(active,2),true);
  assert.equal(C.groupCount(active,'direct'),2);
});
test('proxy syntax and no embedded credentials',()=>{
  let cfg=C.normalizeUpdate(p,update,enc);
  assert.deepEqual(C.proxyConfig(cfg.proxy),{mode:'fixed_servers',proxyRules:'http://proxy.example.com:8080'});
  assert.equal(cfg.proxy.secret,enc(update.password));
  assert.ok(!JSON.stringify(cfg).includes(update.password));
  assert.equal(C.publicProfile(cfg).proxy.secret,undefined);
  assert.equal(C.publicProfile(cfg).proxy.hasPassword,true);
  assert.deepEqual(C.proxyConfig(p.proxy),{mode:'direct'});
});
test('invalid hosts, ports and IDs rejected',()=>{
  for(const host of ['https://example.com','1.2.3.4:8080','user@host.com','999.999.999.999','a.com;direct://'])assert.throws(()=>C.normalizeUpdate(p,{...update,host},enc));
  for(const port of [0,65536,1.5,'x'])assert.throws(()=>C.normalizeUpdate(p,{...update,port},enc));
  for(const id of [0,7,'1',null])assert.throws(()=>C.validId(id));
});
test('stored password retained only with unchanged endpoint and user',()=>{
  const cfg=C.normalizeUpdate(p,update,enc);
  assert.equal(C.normalizeUpdate(cfg,{...update,password:''},enc).proxy.secret,cfg.proxy.secret);
  for(const changed of [{port:8081},{host:'other.example.com'},{username:'different'}])
    assert.throws(()=>C.normalizeUpdate(cfg,{...update,...changed,password:''},enc));
  assert.throws(()=>C.normalizeUpdate(p,update,()=>{throw Error('encryption unavailable');}));
  assert.equal(C.normalizeUpdate(cfg,{...update,enabled:false},enc).proxy.secret,'');
});
test('authentication never matches ordinary website or wrong proxy',()=>{
  const cfg=C.normalizeUpdate(p,update,enc).proxy;
  const good={isProxy:true,host:cfg.host,port:cfg.port};
  assert.equal(C.authMatches(cfg,good,{firstAuthAttempt:true}),true);
  for(const bad of [{isProxy:false},{host:'other.example.com'},{port:9999}])
    assert.equal(C.authMatches(cfg,{...good,...bad},{}),false);
  assert.equal(C.authMatches(cfg,good,{firstAuthAttempt:false}),false);
});
test('only official HTTPS aomira origins are permitted for navigation',()=>{
  for(const good of ['https://play.aomira.net/','https://www.aomira.net/wiki/','https://aomira.net/'])
    assert.equal(C.permittedPage(good),true);
  for(const bad of ['http://play.aomira.net','https://aomira.net.evil.com','https://fakeaomira.net','file:///C:/','https://evil.com','https://x@y.aomira.net','https://aomira.net:8080'])
    assert.equal(C.permittedPage(bad),false);
});

test('fixed groups reject proxy for 1–3 and require proxy for 4–6 before launch',()=>{
  const ps=C.defaultProfiles();
  for(const d of ps.slice(0,3)){
    assert.equal(C.connectionIssue(d),'');
    assert.throws(()=>C.normalizeUpdate(d,update,enc));
    assert.notEqual(C.connectionIssue({...d,proxy:{...d.proxy,enabled:true}}),'');
  }
  for(const q of ps.slice(3)){
    assert.notEqual(C.connectionIssue(q),'');
    const configured=C.normalizeUpdate(q,update,enc);
    assert.equal(C.connectionIssue(configured),'');
    assert.equal(C.publicProfile(configured).group,'proxy');
  }
});
