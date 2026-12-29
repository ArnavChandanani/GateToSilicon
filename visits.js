// Google Analytics, loaded only after the reader says yes. The answer is kept in this browser.
{
const ID='G-T3F93SM80G',KEY='gate-to-silicon-analytics',$=s=>document.querySelector(s);
const get=()=>{try{return localStorage.getItem(KEY)}catch{return null}};
const put=v=>{try{localStorage.setItem(KEY,v)}catch{}};
const start=()=>{
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){dataLayer.push(arguments)};
  gtag('js',new Date());
  gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
  const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.append(s);
};
const forget=()=>{
  window['ga-disable-'+ID]=true;
  for(const c of document.cookie.split('; ')){const n=c.split('=')[0];if(/^_ga/.test(n))for(const d of['','; domain='+location.hostname,'; domain=.'+location.hostname])document.cookie=n+'=; max-age=0; path=/'+d}
};
const ask=()=>{
  if($('.ask'))return;
  const el=document.createElement('section');el.className='ask';el.setAttribute('aria-label','Visitor counting');
  el.innerHTML='<p>Can this blog use Google Analytics cookies to count visits? Everything works either way.</p><div><button type="button" data-v="yes">Accept</button><button type="button" data-v="no">Decline</button></div>';
  el.addEventListener('click',e=>{
    const v=e.target.dataset.v;if(!v)return;
    const was=get();put(v);el.remove();
    if(v==='yes'){if(!window.gtag)start()}
    else{forget();if(was==='yes')location.reload()}
  });
  document.body.append(el);return el;
};
if(get()==='yes')start();else if(get()!=='no')ask();
const again=$('#askAgain');if(again)again.onclick=()=>{ask();$('.ask button').focus()};
}
