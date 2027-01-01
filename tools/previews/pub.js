(function(){
var url={},cur='',note={en:'This is a preview: nothing was sent. The form works on the real website.',es:'Esta es una vista previa: no se envió nada. El formulario funciona en el sitio web real.'};
function file(n){if(!url[n]){var a=A[n],b=atob(a[1]),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);url[n]=URL.createObjectURL(new Blob([u],{type:a[0]}))}return url[n]}
function jump(id){var el=id&&document.getElementById(id);if(el)el.scrollIntoView({behavior:'instant'});else window.scrollTo({top:0,behavior:'instant'})}
function show(){
 var m=location.hash.match(/^#\/(en|es)(\/[^?#]*)(?:\?topic=(\w+))?(?:#([\w-]+))?$/)||['','en','/'],k=m[1]+m[2];if(!P[k])k=m[1]+'/';
 if(k!==cur){var p=P[k],home=/^..\/$/.test(k);cur=k;document.documentElement.lang=p.l;document.title=p.t;document.getElementById('inner').disabled=home;
  document.body.className=home?'':'site';document.body.dataset.chars=p.c;document.body.dataset.copied='OK';
  document.body.innerHTML=p.b.replace(/src="\/(img\/[^"?]+)"/g,function(x,n){return 'src="'+file(n)+'"'});
  siteJs();if(home)homeJs();
  document.querySelectorAll('a[href^="http"]').forEach(function(a){a.target='_blank';a.rel='noopener'})}
 if(m[3]){var s=document.querySelector('option[value="'+m[3]+'"]');if(s)s.parentNode.value=m[3]}
 jump(m[4]);
}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');
 if(h[0]==='#'){e.preventDefault();jump(h.slice(1));return}
 if(h[0]!=='/')return;e.preventDefault();
 var f=h.slice(1);if(A[f]){var d=document.createElement('a');d.href=file(f);d.download=f;d.click();return}
 var l=(h.match(/[?&]lang=(\w\w)/)||[])[1]||(location.hash.match(/^#\/(en|es)/)||[])[1]||'en',t=(h.match(/[?&]topic=(\w+)/)||[])[1],id=h.split('#')[1],n='#/'+l+h.split(/[?#]/)[0]+(t?'?topic='+t:'')+(id?'#'+id:'');
 if(location.hash===n)show();else location.hash=n},true);
document.addEventListener('submit',function(e){var f=e.target,n;if(f.closest('.chat'))return;e.preventDefault();e.stopImmediatePropagation();n=f.querySelector('.pv')||f.appendChild(document.createElement('p'));n.className='pv alert alert-info';n.setAttribute('role','status');n.textContent=note[document.documentElement.lang]||note.en},true);
window.addEventListener('hashchange',show);show();
})();
