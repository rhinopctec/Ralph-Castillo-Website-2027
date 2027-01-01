(function(){
'use strict';
var KEY='rc-admin-preview-seeded',MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var PST={new:'New',open:'In progress',waiting:'Waiting on customer',resolved:'Resolved',closed:'Closed'},PRI={urgent:0,high:1,normal:2,low:3};
function assets(s){return s.replace(/\/fonts\/([\w-]+\.woff2)/g,function(m,n){return F[n]||m}).replace(/\/img\/([\w-]+\.\w+)(\?[\w=.-]*)?/g,function(m,n){return I[n]||m})}
var st=document.createElement('style');st.textContent=assets(CSS);document.head.appendChild(st);
function q(e,s){return e.querySelector(s)}function qa(e,s){return [].slice.call(e.querySelectorAll(s))}
function esc(s){var d=document.createElement('div');d.textContent=s==null?'':s;return d.innerHTML}
function cap(s){return s[0].toUpperCase()+s.slice(1)}
function fmt(d){var h=d.getHours();return MON[d.getMonth()]+' '+d.getDate()+', '+d.getFullYear()+' '+(h%12||12)+':'+('0'+d.getMinutes()).slice(-2)+(h<12?' am':' pm')}
function parse(h){var d=document.createElement('div');d.innerHTML=assets(h);return d}

/* sample data for the dashboard tools */
function day(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function seed(){
 function rows(names,list){return list.map(function(r,i){var o={id:'s'+i+Math.random().toString(36).slice(2,7)};names.split(' ').forEach(function(n,j){o[n]=r[j]===undefined?'':r[j]});return o})}
 var D={
 'clients-v1':rows('client site address contact phone email escalation isp tier vendors notes',[
  ['Sample Clinic','Main office','Sample Street 10','Carla Prado','+1 555-0101','carla.prado@example.com','Call the duty manager after 6 pm','Example ISP','VIP','Printer vendor','Front desk opens at 7:30 am'],
  ['Example Group','Downtown office','Sample Avenue 22','Andrew Miller','+1 555-0102','andrew.miller@example.com','','Example ISP','Priority','Phone vendor',''],
  ['Colegio Ejemplo','Secretary office','Sample Road 5','Laura Quintero','+1 555-0105','laura.quintero@example.com','','','Standard','',''],
  ['Sample Logistics','Miami','Sample Blvd 300','Peter Collins','+1 555-0106','peter.collins@example.com','','Example ISP','Priority','Backup vendor','On-premise server']]),
 'assets-v1':rows('type model serial assignee department status purchased warranty notes',[
  ['Laptop','Sample laptop 14"','SAMPLE-0001','Demo User','Support','Active',day(-400),day(330),''],
  ['Other','Sample office scanner','SAMPLE-0002','Scanning room','Digitization','Active',day(-700),day(25),'Clean rollers every month'],
  ['Network gear','Sample 24-port switch','SAMPLE-0003','Server room','IT','Active',day(-900),day(-40),''],
  ['Printer','Sample office printer','SAMPLE-0004','Reception','Administration','In repair',day(-600),day(130),'']]),
 'licenses-v1':rows('name type client vendor expires qty notes',[
  ['Sample website certificate','SSL certificate','Sample Clinic','Example CA',day(9),'1',''],
  ['Microsoft 365 seats','SaaS seats','Example Group','Example vendor',day(38),'25',''],
  ['Firewall support contract','Warranty/support contract','Colegio Ejemplo','Example vendor',day(-6),'1','Ask for a new quote'],
  ['example.com','Domain','Sample Logistics','Example registrar',day(210),'1','']]),
 'ticket-queue-v1':rows('ref summary requester score date',[
  ['RC-DEM2A7','Nobody at reception can sign in','Carla Prado',70,day(0)],['RC-DEM4K9','Invoice email with a strange link','Andrew Miller',42,day(-1)],
  ['RC-DEM8X6','Backup report shows a warning','Peter Collins',36,day(-1)],['RC-DEM5R3','Teams shows an old channel list','Sophie Lane',18,day(-2)]]),
 'maintenance-v1':rows('client date time status desc notes',[
  ['Sample Clinic',day(3),'20:00 - 22:00','Scheduled','Server updates and restart',''],['Sample Logistics',day(6),'19:00','Scheduled','Free space on the backup disk',''],
  ['Colegio Ejemplo',day(-8),'18:00','Complete','Windows updates','No problems']]),
 'health-scorecard-v1':rows('client period tickets uptime csat security notes',[
  ['Sample Clinic','This month','6','99.9','9','8',''],['Example Group','This month','14','98.5','7','6','Review phishing reports'],['Sample Logistics','This month','22','95','5','3','Security review needed']]),
 'backup-log-v1':rows('job date status verifier notes',[
  ['Sample Logistics - file server',day(-1),'Success with warnings','Demo User','Low free space on the backup disk'],['Sample Clinic - nightly',day(-1),'Success','Demo User',''],
  ['Example Group - nightly',day(-2),'Failed','Demo User','Ran again by hand: OK'],['Colegio Ejemplo - weekly',day(-4),'Success','Demo User','Test file restored']]),
 'changelog-v1':rows('date category status system tech desc',[
  [day(0),'Change','In progress','Sample Clinic - sign-in','Demo User','Checking the user directory connection'],[day(-3),'Maintenance','Completed','Scanning room','Demo User','Cleaned rollers and updated the driver'],
  [day(-9),'Upgrade','Completed','Colegio Ejemplo - Office apps','Demo User','Updated Office on four computers']]),
 'cybersec-vulnlog-v1':rows('date severity status system finding notes',[
  [day(-5),'High','Open','Sample Logistics - server','Remote desktop is open to the internet','Close the port and use the VPN'],[day(-12),'Medium','Remediated','Example Group - email','Two accounts without two-step sign-in','Turned on']]),
 'quarantine-case-log-v1':rows('date sender subject verdict score notes',[
  [day(-1),'billing@invoice.example','Overdue invoice - open now','block','75','Look-alike sender'],[day(-3),'news@partner.example','Monthly newsletter','release','10','']]),
 'onboard-offboard-v1':[{id:'ob1',name:'New accounting colleague',type:'onboarding',dept:'Accounting',created:day(-1),items:['Create the user account','Set up two-step sign-in','Give read-only access to shared files','Prepare the laptop','Welcome call'].map(function(t,i){return{id:'i'+i,text:t,done:i<2}})}],
 'tech-log-v1':[{time:'08:05 AM',text:'Sample Clinic: reception cannot sign in. Started checking.'},{time:'08:40 AM',text:'Example Group: remote session booked for 3:00 pm.'}]};
 for(var k in D)put('msp-dashboard-'+k,JSON.stringify(D[k]));
 put('msp-dashboard-tech-notes-v1','Sample notes\n- Ask Peter about removing old backup copies\n- Send the training guide to Colegio Ejemplo');
 put(KEY,'1');
}
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function wipe(){try{Object.keys(localStorage).forEach(function(k){if(/^(msp-dashboard-|ircc_ralphcastillo|rc-eha-)/.test(k)||k===KEY)localStorage.removeItem(k)})}catch(e){}}
if(!get(KEY)){wipe();seed()}

/* live tickets and messages, kept in memory */
var T={},order=0,flash=[],lists=parse(P.tickets.b),msgs=parse(P.messages.b);
qa(lists,'.admin-table tbody tr').forEach(function(r){var a=q(r,'a'),id=+a.getAttribute('href').split('id=')[1],b=qa(r,'.badge');
 var d=parse(P['t'+id].b);qa(d,'time').forEach(function(t){t.dataset.at=Date.parse(t.getAttribute('datetime').replace(' ','T'))});
 T[id]={id:id,row:r,doc:d,number:q(r,'.num').textContent,subject:a.textContent,name:r.cells[2].firstChild.textContent,priority:b[0].className.match(/badge-(\w+)$/)[1],status:b[1].className.match(/badge-(\w+)$/)[1],updated:r.cells[5].textContent,u:-order++}});
function sync(t){var b=qa(t.row,'.badge').concat(qa(t.doc,'.ticket-head .badge'));b.forEach(function(e,i){var p=i%2===0;e.className='badge badge-'+(p?t.priority:t.status);e.textContent=p?cap(t.priority):PST[t.status]});
 t.row.cells[5].textContent=t.updated;[['status',t.status],['priority',t.priority]].forEach(function(x){qa(q(t.doc,'#f-'+x[0]),'option').forEach(function(o){if(o.value===x[1])o.setAttribute('selected','');else o.removeAttribute('selected')})})}
function touch(t){t.updated=fmt(new Date());t.u=Date.now();sync(t)}
function all(){return Object.keys(T).map(function(k){return T[k]}).sort(function(a,b){return PRI[a.priority]-PRI[b.priority]||b.u-a.u})}
function inF(t,f){return f==='all'||t.status===f||(f==='active'&&/new|open|waiting/.test(t.status))}
function unread(){return qa(msgs,'.msg-card:not(.handled)').length}
function counts(el){
 [['tickets',all().filter(function(t){return /new|open/.test(t.status)}).length],['messages',unread()]].forEach(function(x){var a=q(el,'.admin-nav a[href="/admin/'+x[0]+'.php"]');if(!a)return;var c=q(a,'.count');if(!x[1]){if(c)c.remove();return}if(!c){c=document.createElement('span');c.className='count';a.appendChild(c)}c.textContent=x[1]})}
function addMsg(t,type,name,body){var th=q(t.doc,'.thread'),old=q(th,'#latest'),n=new Date();if(old)old.removeAttribute('id');
 th.insertAdjacentHTML('beforeend','<article class="msg msg-'+type+'" id="latest"><header class="msg-head"><strong>'+esc(name)+' &middot; '+({note:'internal note',staff:'staff',customer:'customer'})[type]+'</strong><time>'+fmt(n)+'</time></header><p class="msg-body">'+esc(body)+'</p></article>')}
function toTicket(m){
 var id=Math.max.apply(null,Object.keys(T).map(Number))+1,name=q(m,'.msg-head strong').textContent.split(' · '),meta=q(m,'.msg-head span').textContent.split(' · '),mail=q(m,'a[href^="mailto:"]').textContent,tel=q(m,'a[href^="tel:"]'),subj=meta[0]+' from '+name[0],num='RC-NEW'+(100+id);
 var base=T[4]||T[Object.keys(T)[0]],t={id:id,number:num,subject:subj,name:name[0],priority:'normal',status:'new',row:base.row.cloneNode(true),doc:base.doc.cloneNode(true)};
 var a=q(t.row,'a');a.href='/admin/ticket.php?id='+id;a.setAttribute('href','/admin/ticket.php?id='+id);a.textContent=subj;q(t.row,'.num').textContent=num;q(t.row.cells[1],'.sub').textContent='Something else';
 t.row.cells[2].innerHTML=esc(name[0])+'<span class="sub">'+esc(name[1]||mail)+'</span>';
 q(t.doc,'.ticket-head .eyebrow').textContent=num+' · Something else';q(t.doc,'.ticket-head h1').textContent=subj;q(t.doc,'.thread').innerHTML='';addMsg(t,'customer',name[0],q(m,'.msg-body').textContent);
 qa(t.doc,'form').forEach(function(f){f.setAttribute('action','/admin/ticket.php?id='+id)});
 var kv=qa(t.doc,'.kv dd');[esc(name[0]),'<a href="mailto:'+esc(mail)+'">'+esc(mail)+'</a>',tel?tel.outerHTML:'-',esc(name[1]||'-'),'Email',esc(meta[1]),'Not given',fmt(new Date())].forEach(function(h,i){if(kv[i])kv[i].innerHTML=h});
 var l=q(t.doc,'#cust-link');l.setAttribute('value','https://ralphcastillo.com/helpdesk/ticket.php?t='+num+'&k=sample-link-only');
 q(t.doc,'[data-confirm]').setAttribute('data-confirm','Delete ticket '+num+' permanently?');
 T[id]=t;touch(t);return t}

/* pages */
var page=document.createElement('div'),dash=null;
var bar=document.createElement('div');bar.className='pv-bar';bar.innerHTML='<span>Preview with made-up data. Nothing is sent.</span><button type="button">Start over</button>';
document.body.appendChild(bar);document.body.appendChild(page);
q(bar,'button').onclick=function(){if(confirm('Put all the sample data back as it was?')){wipe();location.hash='';location.reload()}};
var tip;function toast(t){if(tip)tip.remove();tip=document.createElement('div');tip.className='pv-tip';tip.setAttribute('role','status');tip.textContent=t;document.body.appendChild(tip);var me=tip;setTimeout(function(){me.remove()},4200)}
function go(u){var h='#'+u;if(location.hash===h)show();else location.hash=h}
function openDash(){
 if(!dash){dash=document.createElement('div');dash.className='pv-dash';dash.innerHTML=assets(P.dashboard.b);document.body.appendChild(dash);
  q(dash,'#frame-ircc').srcdoc=assets(TOOLS.ircc);q(dash,'#frame-eha').srcdoc=assets(TOOLS.eha);
  q(dash,'#frame-ircc').addEventListener('load',function(){window.dispatchEvent(new Event('storage'))});
  window.dashJs(assets);}
 dash.hidden=false;
 var h=new Date().getHours(),g=q(dash,'.dash-hero h2');g.firstChild.textContent='Good '+(h<12?'morning':h<18?'afternoon':'evening')+', ';
 var L=all().filter(function(t){return inF(t,'active')}),n=function(s){return L.filter(function(t){return t.status===s}).length};
 [n('new'),n('open'),n('waiting'),L.filter(function(t){return /urgent|high/.test(t.priority)}).length,unread()].forEach(function(v,i){var a=qa(dash,'.hd-stat')[i];q(a,'.n').textContent=v;if(i>2)a.classList.toggle('flag',v>0)});
 var c=q(dash,'.hd-stats').nextElementSibling;qa(c,'.ov-row,.ov-empty').forEach(function(e){e.remove()});
 c.insertAdjacentHTML('beforeend',L.length?L.slice(0,5).map(function(t){return '<a class="ov-row ov-link" href="/admin/ticket.php?id='+t.id+'"><div><div class="ov-title">'+esc(t.subject)+'</div><div class="ov-sub">'+t.number+' &middot; '+esc(t.name)+' &middot; '+t.updated+'</div></div><span class="badge badge-'+t.priority+'">'+cap(t.priority)+'</span></a>'}).join(''):'<div class="ov-empty">No open tickets. Nice work.</div>');
 counts(dash)}
function lock(el){qa(el,'input[type=password]').forEach(function(i){i.type='text';i.value='';i.disabled=true;i.placeholder='Not needed in this preview'})}
function show(){
 var raw=location.hash.slice(1)||'/admin/',u=new URL(raw,'https://x.invalid'),f=u.pathname,sp=u.searchParams,el,k,body='admin';
 if(f==='/admin/dashboard.php'){page.innerHTML='';document.body.className='admin admin-dash';document.title=P.dashboard.t;openDash();window.scrollTo(0,0);return}
 if(dash)dash.hidden=true;
 if(f==='/admin/tickets.php'){k='tickets';el=lists.cloneNode(true);var fl=sp.get('status')||'active',s=(sp.get('q')||'').trim(),lo=s.toLowerCase(),L=all();
  if(!PST[fl]&&fl!=='all')fl='active';
  qa(el,'.chip').forEach(function(c){var x=c.getAttribute('href').split('status=')[1];q(c,'small').textContent=L.filter(function(t){return inF(t,x)}).length;if(x===fl)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current')});
  q(el,'.search-form [name=status]').setAttribute('value',fl);q(el,'#q').setAttribute('value',s);
  L=L.filter(function(t){return inF(t,fl)&&(!lo||(t.row.textContent+q(t.doc,'.kv').textContent).toLowerCase().indexOf(lo)>-1)});
  if(L.length){var tb=q(el,'tbody');tb.innerHTML='';L.forEach(function(t){tb.appendChild(t.row.cloneNode(true))})}
  else q(el,'.table-wrap').innerHTML='<p class="empty">No tickets here'+(s?' matching "'+esc(s)+'"':'')+'.</p>'}
 else if(f==='/admin/ticket.php'){var t=T[sp.get('id')];if(!t){flash.push(['error','Ticket not found.']);return go('/admin/tickets.php')}k='t1';el=t.doc.cloneNode(true)}
 else if(f==='/admin/messages.php'){k='messages';el=msgs.cloneNode(true);var al=sp.has('all');qa(el,'.chip').forEach(function(c,i){if((i===1)===al)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current')});
  if(!al)qa(el,'.msg-card.handled').forEach(function(m){m.remove()});
  if(!q(el,'.msg-card'))q(el,'.thread').innerHTML='<div class="card"><p class="empty">No messages '+(al?'yet':'waiting')+'.</p></div>'}
 else{k={'/admin/account.php':'account','/admin/health.php':'health','/admin/setup.php':'setup'}[f]||'login';el=parse(P[k].b)}
 if(k==='login'){lock(el);q(el,'#username').setAttribute('value','demo');q(el,'form').insertAdjacentHTML('beforeend','<p class="muted">Preview: just press Sign in. <a href="/admin/setup.php">See the first-time setup page</a></p>')}
 if(k==='account'||k==='setup')lock(el);
 if(k==='setup')q(el,'form').insertAdjacentHTML('beforeend','<p class="muted"><a href="/admin/">Back to sign in</a></p>');
 counts(el);
 if(flash.length)q(el,'main').insertAdjacentHTML('afterbegin',flash.map(function(x){return '<div class="alert alert-'+x[0]+'" role="status">'+esc(x[1])+'</div>'}).join(''));flash=[];
 document.body.className=body;document.title=k==='t1'?T[sp.get('id')].number+' | Ralph Castillo Admin':P[k].t;page.innerHTML=assets(el.innerHTML);siteJs();
 var a=u.hash&&document.getElementById(u.hash.slice(1));if(a)a.scrollIntoView({behavior:'instant',block:'center'});else window.scrollTo(0,0)}

document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');
 if(/^mailto:|^tel:/.test(h)){e.preventDefault();toast('Preview: this would open '+(h[0]==='m'?'your email program.':'a phone call.'));return}
 if(h[0]==='#'){e.preventDefault();var x=document.getElementById(h.slice(1));if(x)x.scrollIntoView();return}
 if(h[0]!=='/')return;e.preventDefault();
 if(h.indexOf('/admin')!==0){toast('This link opens the public website. Use the clickable website file to see it.');return}
 go(h)},true);
document.addEventListener('submit',function(e){e.preventDefault();e.stopImmediatePropagation();var f=e.target,act=(f.getAttribute('action')||'').replace(/^https?:\/\/[^/]+/,''),d=new FormData(f),b=q(f,'[data-confirm]'),what=d.get('action');
 if(b&&!confirm(b.getAttribute('data-confirm')))return;
 if(act==='/admin/tickets.php')return go('/admin/tickets.php?status='+d.get('status')+(d.get('q')?'&q='+encodeURIComponent(d.get('q')):''));
 if(act==='/admin/logout.php')return go('/admin/');
 if(act==='/admin/')return go('/admin/tickets.php');
 if(act.indexOf('/admin/ticket.php')===0){var id=act.split('id=')[1],t=T[id];
  if(what==='reply'){var x=(d.get('body')||'').trim();if(x.length<2){var ta=q(f,'textarea'),w=ta.closest('.field');w.classList.add('has-error');if(!q(w,'.field-error'))w.insertAdjacentHTML('beforeend','<p class="field-error">Write a reply or note first.</p>');ta.focus();return}
   if(d.get('kind')==='note'){addMsg(t,'note','Demo User',x);flash.push(['success','Internal note added (not visible to the customer).'])}
   else{addMsg(t,'staff','Demo User',x);t.status=d.get('reply_status');flash.push(['success','Reply saved. On the real site it is also emailed to the customer.'])}
   touch(t);return go('/admin/ticket.php?id='+id)}
  if(what==='update'){t.status=d.get('status');t.priority=d.get('priority');touch(t);flash.push(['success','Ticket updated.']);return go('/admin/ticket.php?id='+id)}
  if(what==='delete'){delete T[id];flash.push(['success','Ticket '+t.number+' deleted.']);return go('/admin/tickets.php')}}
 if(act.indexOf('/admin/messages.php')===0){var m=q(msgs,'#m'+d.get('id'));
  if(what==='toggle'){var on=m.classList.toggle('handled'),bt=q(m,'button');bt.lastChild.textContent=on?'Mark as not handled':'Mark handled'}
  if(what==='delete'){m.remove();flash.push(['success','Message deleted.'])}
  if(what==='to_ticket'){var n=toTicket(m);m.classList.add('handled');q(m,'button').lastChild.textContent='Mark as not handled';flash.push(['success','Ticket '+n.number+' created. Reply from the ticket to email the customer their link.']);return go('/admin/ticket.php?id='+n.id)}
  return show()}
 toast(act.indexOf('health')>-1?'Preview: no test email is sent.':'Preview: nothing is changed here.')},true);
window.addEventListener('hashchange',show);show();
})();
