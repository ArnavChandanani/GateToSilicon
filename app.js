// The small simulations inside the pages.
{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const HOT='#f0604f',LOW='#6a3232';
const wire=(d,on)=>`<path d="${d}" fill="none" stroke-width="5" stroke="${on?HOT:LOW}"/>`;
const hex=(n,w)=>n.toString(16).toUpperCase().padStart(w,'0');
const bin=n=>n.toString(2).padStart(8,'0');

/* ---- 1.2: five gates, each drawn as the NANDs inside it ---- */
// n: NAND boxes [name, x, centre y, top input, bottom input]; w: wires [from, x, y, elbow x, box, top or bottom]
const GATES=[
 {k:'NAND',say:'Off only when both inputs are on.',f:(a,b)=>1-(a&b),n:[['o',125,60,'A','B']],e:{A:70,B:70}},
 {k:'NOT',one:1,say:'Gives back the opposite.',f:a=>1-a,n:[['o',125,60,'A','A']],e:{A:90}},
 {k:'AND',say:'On only when both inputs are on.',f:(a,b)=>a&b,n:[['m',75,60,'A','B'],['o',170,60,'m','m']],e:{A:45,B:45,m:146}},
 {k:'OR',say:'On when at least one input is on.',f:(a,b)=>a|b,n:[['s',75,30,'A','A'],['t',75,90,'B','B'],['o',170,60,'s','t']],e:{A:52,B:52,s:146,t:146}},
 {k:'XOR',say:'On when the inputs are different.',f:(a,b)=>a^b,n:[['m',70,60,'A','B'],['s',138,30,'A','m'],['t',138,90,'m','B'],['o',206,60,'s','t']],e:{A:46,B:46,m:126,s:194,t:194}}];
const box=$('#gateset');
if(box){
  const st=GATES.map((g,i)=>({A:1,B:i>2?0:1}));
  box.innerHTML=GATES.map((g,i)=>`<section class="gate" aria-label="${g.k} gate"><h3>${g.k}</h3><p>${g.say}</p>
   <div class="ins">${(g.one?['A']:['A','B']).map(p=>`<button type="button" class="bit" id="g${i}${p}" data-g="${i}" data-p="${p}"></button>`).join('')}<output id="o${i}"></output></div>
   <svg viewBox="0 0 300 120" aria-hidden="true"></svg>
   <table><thead><tr>${g.one?'':'<th>A</th>'}<th>${g.one?'A':'B'}</th><th>Out</th></tr></thead><tbody></tbody></table></section>`).join('');
  const draw=i=>{
    const g=GATES[i],v={...st[i]},at={A:[14,g.one?60:30],B:[14,90]},el=$$('.gate',box)[i];let ws='',bs='';
    for(const [name,x,y,a,b] of g.n){
      [[a,y-8],[b,y+8]].forEach(([s,ty])=>{const [sx,sy]=at[s];ws+=wire(`M${sx} ${sy}H${g.e[s]}V${ty}H${x}`,v[s])});
      v[name]=1-(v[a]&v[b]);at[name]=[x+52,y];
      bs+=`<rect x="${x}" y="${y-17}" width="52" height="34" fill="#a8483f"/><text x="${x+26}" y="${y+5}" text-anchor="middle">NAND</text>`;
    }
    ws+=wire(`M${at.o[0]} 60H282`,v.o);
    const pin=(p,x,y,on)=>`<circle cx="${x}" cy="${y}" r="12" fill="${on?HOT:'#4a2424'}"/><text x="${x}" y="${y+5}" text-anchor="middle">${p}</text>`;
    $('svg',el).innerHTML=ws+bs+pin('A',...at.A,v.A)+(g.one?'':pin('B',...at.B,v.B))+`<circle cx="284" cy="60" r="14" fill="${v.o?HOT:'#4a2424'}"/>`;
    $$('.bit',el).forEach(b=>{const p=b.dataset.p,on=st[i][p];b.textContent=`${p} is ${on?'on':'off'}`;b.setAttribute('aria-pressed',!!on)});
    $('output',el).textContent=`Output ${v.o?'on':'off'}`;$('output',el).className=v.o?'lit':'';
    $('tbody',el).innerHTML=(g.one?[[0],[1]]:[[0,0],[0,1],[1,0],[1,1]]).map(r=>`<tr class="${r[0]===st[i].A&&(g.one||r[1]===st[i].B)?'now':''}">${r.map(x=>`<td>${x}</td>`).join('')}<td>${g.f(...r)}</td></tr>`).join('');
  };
  box.addEventListener('click',e=>{const b=e.target.closest('.bit');if(!b)return;const i=+b.dataset.g;st[i][b.dataset.p]^=1;draw(i)});
  GATES.forEach((_,i)=>draw(i));
}

/* ---- rows of clickable bits, used by the adder and the decoder ---- */
const bits=(el,n,get,set)=>{
  el.innerHTML=Array.from({length:n},(_,i)=>`<button type="button" class="b" data-b="${n-1-i}"></button>`).join('');
  el.addEventListener('click',e=>{const b=e.target.closest('.b');if(b)set(get()^(1<<b.dataset.b))});
  return ()=>$$('.b',el).forEach(b=>{const on=get()>>b.dataset.b&1;b.textContent=on;b.setAttribute('aria-pressed',!!on);b.setAttribute('aria-label',`Bit ${b.dataset.b}`)});
};

/* ---- 1.3: adding and subtracting ---- */
if($('#adder')){
  let a=200,b=100,sub=0;
  const da=bits($('#addA'),8,()=>a,v=>{a=v;go()}),db=bits($('#addB'),8,()=>b,v=>{b=v;go()});
  const go=()=>{
    const full=sub?a-b:a+b,r=full&255,c=sub?+(a<b):+(full>255);
    da();db();$('#addAn').textContent=a;$('#addBn').textContent=b;
    $$('#addOp button').forEach((x,i)=>x.setAttribute('aria-pressed',i===sub));
    $('#addR').innerHTML=[...bin(r)].map(x=>`<i class="${x==='1'?'on':''}">${x}</i>`).join('');$('#addRn').textContent=r;
    $('#addF').innerHTML=[['Z',+(r===0),'the result is zero','the result isn’t zero'],['N',r>>7,'the top bit is on','the top bit is off'],['C',c,sub?'A is smaller than B':'the sum went past 255',sub?'A is not smaller than B':'the sum fits in 8 bits']].map(([f,v,y,n])=>`<span class="${v?'lit':''}"><b>${f} = ${v}</b> ${v?y:n}</span>`).join('');
  };
  $('#addOp').addEventListener('click',e=>{const x=e.target.closest('button');if(x){sub=+x.dataset.v;go()}});go();
}

/* ---- 1.4: a latch beside a flip-flop ---- */
if($('#mem')){
  let d=1,clk=0,lat=0,ff=0;const log=[];
  const go=()=>{
    if(clk)lat=d;
    log.push([d,clk,lat,ff]);if(log.length>14)log.shift();
    $('#memD').textContent=`Data is ${d?'on':'off'}`;$('#memD').setAttribute('aria-pressed',!!d);
    $('#memC').textContent=`Clock is ${clk?'on':'off'}`;$('#memC').setAttribute('aria-pressed',!!clk);
    $('#memV').innerHTML=['Data','Clock','Latch','Flip-flop'].map((n,r)=>{
      const y=26+r*50,s=440/14;let p='';
      log.forEach((l,i)=>{const h=y+(l[r]?-13:13);p+=`${i?'L':'M'}${150+i*s} ${h}L${150+(i+1)*s} ${h}`});
      return `<text x="0" y="${y+6}">${n}</text><path d="${p}" fill="none" stroke-width="5" stroke="${r>1?HOT:'#cfcfd4'}"/>`}).join('');
    $('#memS').textContent=clk?`The clock is on, so the latch copies the data every time it changes. The flip-flop took its copy when the clock turned on (${ff}) and won’t look again until next time.`:`The clock is off, so both are holding what they last saved: latch ${lat}, flip-flop ${ff}.`;
  };
  $('#memD').onclick=()=>{d^=1;go()};
  $('#memC').onclick=()=>{clk^=1;if(clk)ff=d;go()};
  // a short example already on the chart
  go();$('#memC').click();for(let i=0;i<3;i++)$('#memD').click();$('#memC').click();$('#memD').click();
}

/* ---- the computer itself, instruction by instruction ---- */
const PROG={"red": "DF00 0100 E000 1101 A202 E400 F000", "maze": "095A E800 E400 01F0 0D00 2102 8F00 A205 0D01 8E0F 8E00 0D10 8E1F 0DFF 8E2F 0DF0 8E3F DF80 E000 E400 B05A 0C02 5D30 4D0F 8E5F 0D04 8E4F 065F 0701 0C00 1C01 7DF0 A634 5D0F 7D0F A134 0C00 1C01 1C01 C800 0900 7B03 C900 A234 8703 DF80 1001 E000 1001 E000 E400 A014 0E5F 1D10 5D3F 8E5F 0DFF 9E4F 0E4F 7D00 A21B 7100 A142 D04A B053 A014 01EE 0D00 8E6F 0D01 9E6F 0E6F 6C03 B05E B053 7100 A245 E000 E400 0DFF 2D01 A250 A001 0700 E000 2001 E000 2001 E400 C200 6802 A65D 39B8 C200 6C03 A56E 6C03 A568 6C03 A566 DF00 C200 D0ED C200 6C03 A56C DEE0 C200 D73F C200 6C03 A576 6C03 A574 DF70 C200 D07F C200 6C03 A57A D0E0 C200 DF0B C200", "snake": "E800 E400 D03A 0100 0503 0D00 8700 E000 1101 8F00 1101 8F00 1101 8F00 1101 8F00 1101 8F00 1101 8F00 1101 8F00 1101 8F00 1101 8F00 1101 8F00 1101 8F00 1101 8F00 1101 8F00 1101 8F00 1101 8700 E000 E400 1101 A206 09F1 0101 8700 E000 8702 E002 E400 1101 1901 710F A22C 0D01 8E00 0501 8673 8674 8675 0973 0175 D0F0 E173 E174 E175 A075 6C03 A54A 6C03 A54C 6C03 A54E 0D01 A04F 0D10 A04F 0DF0 A04F 0DFF 1C01 A157 2C01 0403 A057 0EFF 7D00 A242 8700 1001 0F00 7D00 A268 D000 E002 0F02 CC00 0D00 8F02 CD00 1803 D0F0 E000 E400 A054 7D02 A28B 8700 D0F0 E000 0E00 7D21 A175 1DEF DFF0 E003 2DEE 8E00 0E0F 6C03 A679 3DB8 8E0F 1C00 7DFF A175 C400 0703 7500 C500 A275 8EF0 C400 0502 8703 C500 DF00 E003 E400 A054 2001 DF00 E000 E400 D000 0702 0D00 8F02 E002 E400 7800 A199 1801 A090 0EFF 7D00 A199 02F0 E000 0D00 8F00 D03A 0E00 7D01 A1A8 1DEE E003 2DEF A0A2 8E00 A037"};
class CPU{
  constructor(p){this.rom=p.split(' ').map(x=>parseInt(x,16));this.keys=0;this.reset()}
  reset(){this.r=[0,0,0,0];this.ram=new Uint8Array(256);this.pc=0;this.sp=254;this.z=this.n=this.c=0;this.col=0;this.draw=new Uint16Array(256);this.scr=new Uint16Array(256);this.halt=false;this.count=0;this.frames=0}
  rd(a){return a===255?this.keys:this.ram[a]}
  step(){
    if(this.halt)return;this.count++;
    const i=this.rom[this.pc]||0,op=i>>12,d=i>>10&3,m=i>>8&3,x=i&255,r=this.r,A=r[d],p1=this.pc+1&255,at=m===3?r[x&3]:x;
    const src=m===0?r[x&3]:m===1?x:this.rd(at);let nx=p1;
    if(op<8||op===9){
      const o=op&7;let R,C=0;
      if(o===0)R=src;else if(o===1){R=A+src;C=R>>8;R&=255}else if(o===2||o===7){C=+(A<src);R=A-src&255}
      else if(o===3)R=A^src;else if(o===4)R=A|src;else if(o===5)R=A&src;else{R=src>>1;C=src&1}
      if(op<7)r[d]=R;
      if(op>0&&op<8){this.z=+(R===0);this.n=R>>7;this.c=C}
      if(op===9)this.ram[at]=R;
    }else if(op===8)this.ram[at]=A;
    else if(op===10){if([1,this.z,1-this.z,this.n,1-this.n,this.c,1-this.c][i>>8&15])nx=x}
    else if(op===11){this.ram[this.sp]=p1;this.sp=this.sp-1&255;nx=x}
    else if(op===12){
      if(m>1){this.sp=this.sp+1&255;nx=this.rd(this.sp)}
      else if(m){this.sp=this.sp+1&255;r[d]=this.rd(this.sp)}
      else{this.ram[this.sp]=A;this.sp=this.sp-1&255}
    }else if(op===13)this.col=i&4095;
    else if(op===14){if(d===0)this.draw[src]=this.col;else if(d===1){this.scr=this.draw.slice();this.frames++}else if(d===2)this.draw.fill(0)}
    else{this.halt=true;nx=this.pc}
    this.pc=nx;
  }
}
const paint=(cv,s)=>{const g=cv.getContext('2d');for(let i=0;i<256;i++){const c=s[i];g.fillStyle=`rgb(${(c>>8)*17},${(c>>4&15)*17},${(c&15)*17})`;g.fillRect(i%16,15-(i>>4),1,1)}};
const say=i=>{
  const op=i>>12,d='R'+(i>>10&3),m=i>>8&3,x=i&255,s=[`R${x&3}`,`the number ${x}`,x===255?'the keys':`RAM[${x}]`,`RAM at the address in R${x&3}`][m];
  const addr=m===3?`RAM at the address in R${x&3}`:`RAM[${x}]`;
  switch(op){
    case 0:return `Copy ${s} into ${d}.`;case 1:return `Add ${s} to ${d}.`;case 2:return `Subtract ${s} from ${d}.`;
    case 3:return `XOR ${d} with ${s}.`;case 4:return `OR ${d} with ${s}.`;case 5:return `AND ${d} with ${s}.`;
    case 6:return `Shift ${s} right by one place and put it in ${d}.`;case 7:return `Compare ${d} with ${s}. Only the flags change.`;
    case 8:return m<2?'STO needs mode 10 or 11, so this isn’t a valid store.':`Store ${d} in ${addr}.`;
    case 9:return m<2?'ADM needs mode 10 or 11, so this isn’t a valid instruction.':`Add ${d} to ${addr}.`;
    case 10:{const c=['always','if the result was zero','if the result was not zero','if the result was negative','if the result was not negative','if the carry is on','if the carry is off'][i>>8&15];return c?`Jump to line ${x} ${c}.`:'No condition has this number, so it never jumps.'}
    case 11:return `Save the way back, then jump to line ${x}.`;
    case 12:return m===0?`Push ${d} onto the stack.`:m===1?`Pop the top of the stack into ${d}.`:'Return to where the last CALL came from.';
    case 13:return `Set the colour: red ${i>>8&15}, green ${i>>4&15}, blue ${i&15}.`;
    case 14:return [`Draw a pixel at the position in ${m===1?'the instruction, '+x:s}.`,'Show everything drawn so far.','Clear the drawing.',`Send ${s} to the buzzer.`][i>>10&3];
    default:return 'Stop.';
  }
};
const NAME=['MOV','ADD','SUB','XOR','OR','AND','SHR','CMP','STO','ADM','JMP','CALL','STACK','COL','SCREEN','HLT'];

/* ---- 1.6: build an instruction bit by bit ---- */
if($('#dec')){
  let v=0x1105;
  const d=bits($('#decB'),16,()=>v,n=>{v=n;go()});
  const go=()=>{d();$('#decH').textContent=hex(v,4);$('#decN').textContent=NAME[v>>12];$('#decS').textContent=say(v);
    $$('#decE button').forEach(b=>b.setAttribute('aria-pressed',parseInt(b.dataset.v,16)===v))};
  $('#decE').innerHTML=['0105','1105','1001','A202','DF00','E000','F000'].map(h=>`<button type="button" data-v="${h}">${h}</button>`).join('');
  $('#decE').addEventListener('click',e=>{const b=e.target.closest('button');if(b){v=parseInt(b.dataset.v,16);go()}});go();
}

/* ---- 1.7: follow the red screen program one line at a time ---- */
if($('#trace')){
  const c=new CPU(PROG.red);
  const lit=i=>{const op=i>>12,s=[];if(op<7)s.push('save to a register');if(op>0&&op<8)s.push('save the flags');if(op===10)s.push('check the jump');if(op===13)s.push('load the colour');if(op===14)s.push(['draw','refresh','clear','sound'][i>>10&3]);if(op===15)s.push('stop the counter');return s};
  const go=()=>{
    const i=c.rom[c.pc];
    $('#trP').innerHTML=c.rom.map((w,n)=>`<li class="${n===c.pc?'now':''}"><b>${n}</b> <code>${hex(w,4)}</code> ${say(w)}</li>`).join('');
    $('#trS').innerHTML=c.halt?'<b>Finished.</b> The whole screen is red.':`<b>Next: line ${c.pc}.</b> The control unit will turn on: ${lit(i).join(', ')}.`;
    $('#trR').textContent=`R0 = ${c.r[0]}   Z = ${c.z}   Instructions so far: ${c.count}`;
    paint($('#trC'),c.halt||c.frames?c.scr:c.draw);
  };
  $('#tr1').onclick=()=>{c.step();go()};
  $('#tr9').onclick=()=>{const p=c.pc;let n=0;do c.step();while(!c.halt&&c.pc!==p&&++n<9);go()};
  $('#trE').onclick=()=>{while(!c.halt)c.step();go()};
  $('#tr0').onclick=()=>{c.reset();go()};
  for(let i=0;i<20;i++)c.step();go();
}

/* ---- 1.8: the maze and Snake, running for real ---- */
if($('#play')){
  let c,run=false,sp=20,name='maze',left=0,last=0,id=0;const cv=$('#plC');
  const show=()=>{paint(cv,c.scr);$('#plN').textContent=`${c.count.toLocaleString('en')} instructions, about ${c.count<6000?Math.round(c.count/100)+' seconds':Math.round(c.count/6000)+' minutes'} on the simulated CPU`;$('#plG').textContent=run?'Pause':'Run'};
  const tick=t=>{if(!run)return;const dt=Math.min(100,t-last||16);last=t;left+=dt/1000*100*sp;while(left>=1){c.step();left--}show();id=requestAnimationFrame(tick)};
  const set=on=>{run=on;cancelAnimationFrame(id);last=0;if(on)id=requestAnimationFrame(tick);show()};
  const load=n=>{name=n;c=new CPU(PROG[n]);const upto=n==='maze'?12700:760;for(let i=0;i<upto;i++)c.step();fresh=true;$$('#plP button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===n));$('#plK').hidden=n!=='snake';sp=n==='snake'?1:20;$$('#plV button').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.v===sp));$('#plT').textContent=n==='maze'?'It digs a random-looking maze, then backs up along its own path and draws the way through.':'Turn with the buttons or W, A, S and D. Red is food, and yellow wall squares are your score. After a crash, press any direction to play again.';set(false)};
  let fresh=true;
  $('#plP').addEventListener('click',e=>{const b=e.target.closest('button');if(b)load(b.dataset.v)});
  $('#plV').addEventListener('click',e=>{const b=e.target.closest('button');if(b){sp=+b.dataset.v;$$('#plV button').forEach(x=>x.setAttribute('aria-pressed',x===b))}});
  $('#plG').onclick=()=>{if(fresh&&name==='maze')c.reset();fresh=false;set(!run)};
  $('#pl0').onclick=()=>{c.reset();fresh=false;set(true)};
  const K={w:1,s:2,a:4,d:8,W:1,S:2,A:4,D:8};
  // a tap is held long enough for the program to notice it
  let off=0;const down=k=>{clearTimeout(off);c.keys=k},up=()=>{clearTimeout(off);off=setTimeout(()=>c.keys=0,350)};
  $$('#plK button').forEach(b=>{b.addEventListener('pointerdown',()=>down(+b.dataset.k));for(const t of['pointerup','pointerleave','pointercancel'])b.addEventListener(t,up);
    b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')down(+b.dataset.k)});b.addEventListener('keyup',up)});
  addEventListener('keydown',e=>{if(run&&K[e.key]&&!e.metaKey&&!e.ctrlKey)down(K[e.key])});addEventListener('keyup',e=>{if(K[e.key])up()});
  load('maze');
  addEventListener('hashchange',()=>{if(run&&location.hash!=='#first-pictures')set(false)});
}

/* ---- the three balls drawing themselves, from a recording of every screen refresh ---- */
const REC={"end":249234,"palette":["#b68","#c78","#d87","#e97","#fa7","#fb8","#fd9","#768","#edb","#eed","#236","#543","#ed9","#337","#cbc","#112","#666","#711","#411","#811","#511","#a21","#611","#921","#b21","#c21","#d21","#e21","#f21","#f32","#f43","#f54","#fff","#ccd","#235","#a68","#959","#759","#549","#448","#338","#237","#226","#851","#421","#641","#531","#961","#c81","#a71","#d91","#ea2","#fb2","#fb3","#fc4"],"frames":[[2954,0,"ABABABABABABABABABABABABABABABABABABABABABABABABABABABABABABABAB"],[4971,64,"BABABABABABABABABABABABABABABABABABABABABABABABABABABABABABABABA"],[6983,128,"BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB"],[8995,192,"BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB"],[11013,256,"BCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBC"],[13030,320,"CBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCBCB"],[15042,384,"CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC"],[17054,448,"CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC"],[19072,512,"CDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCD"],[21089,576,"DCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDCDC"],[23101,640,"DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD"],[25113,704,"DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD"],[27131,768,"DEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDE"],[29148,832,"EDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDED"],[31160,896,"EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE"],[33172,960,"EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE"],[35190,1024,"EFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEF"],[37207,1088,"FEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFEFE"],[39219,1152,"FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF"],[41231,1216,"FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF"],[43249,1280,"FGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFG"],[45266,1344,"GFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGFGF"],[47278,1408,"GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG"],[49290,1472,"GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG"],[50169,1536,"GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG"],[51048,1600,"GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG"],[51927,1664,"GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG"],[53833,1728,"HHIHIIHIHHIHIIHIHHIHIIHIHHIHIIHIHHIHIIHIHHIHIIHIHHIHIIHIHHIHIIHI"],[55545,1792,"HIHHIIHIIHHIHHIIHIIHHIHHIIHIIHHIHHIIHIIHHIHHIIHIIHHIHHIIHIIHHIHH"],[57095,1856,"HHIIHHIIHHIIHHIIHHIIHHIIHHIIHHIIHHIIHHIIHHIIHHIIHHIIHHIIHHIIHHII"],[58560,1920,"HHIIHHHIIHHIIIHHIIHHHIIHHIIIHHIIHHHIIHHIIIHHIIHHHIIHHIIIHHIIHHHI"],[59932,1984,"HHHIIIHHIIIHHHIIHHHIIIHHIIIHHHIIHHHIIIHHIIIHHHIIHHHIIIHHIIIHHHII"],[61270,2048,"JJKKKJJJKKKJJJKKKJJJKKKJJJKKKJJJKKKJJJKKKJJJKKKJJJKKKJJJKKKJJJKK"],[62558,2112,"KKJJJJKKKJJJKKKKJJJKKKJJJJKKKJJJKKKKJJJKKKJJJJKKKJJJKKKKJJJKKKJJ"],[63807,2176,"KKKJJJJKKKJJJJKKKKJJJKKKKJJJJKKKJJJJKKKKJJJKKKKJJJJKKKJJJJKKKKJJ"],[65002,2240,"KKKKJJJJKKKKJJJJKKKKJJJJKKKKJJJJKKKKJJJJKKKKJJJJKKKKJJJJKKKKJJJJ"],[66205,2304,"KKJJJJKKKKKJJJJKKKKJJJJJKKKKJJJJKKKKKJJJJKKKKJJJJJKKKKJJJJKKKKKJ"],[67368,2368,"KKKKJJJJJKKKKKJJJJKKKKKJJJJJKKKKJJJJJKKKKKJJJJKKKKKJJJJJKKKKJJJJ"],[68528,2432,"JJKKKKKJJJJJKKKKKJJJJJKKKKKJJJJJKKKKKJJJJJKKKKKJJJJJKKKKKJJJJJKK"],[69634,2496,"JJJJJJKKKKKJJJJJKKKKKKJJJJJKKKKKJJJJJJKKKKKJJJJJKKKKKKJJJJJKKKKK"],[70751,2560,"KKKKJJJJJJKKKKKJJJJJJKKKKKKJJJJJKKKKKKJJJJJJKKKKKJJJJJJKKKKKKJJJ"],[71865,2624,"JJKKKKKKJJJJJJKKKKKKJJJJJJKKKKKKJJJJJJKKKKKKJJJJJJKKKKKKJJJJJJKK"],[72959,2688,"KJJJJJJKKKKKKJJJJJJJKKKKKKJJJJJJKKKKKKKJJJJJJKKKKKKJJJJJJJKKKKKK"],[74033,2752,"JJJJJJKKKKKKJJJJJJJKKKKKKKJJJJJJKKKKKKKJJJJJJJKKKKKKJJJJJJJKKKKK"],[75104,2816,"KKKKJJJJJJJKKKKKKKJJJJJJJKKKKKKKJJJJJJJKKKKKKKJJJJJJJKKKKKKKJJJJ"],[76172,2880,"JJJKKKKKKKJJJJJJJJKKKKKKKJJJJJJJKKKKKKKKJJJJJJJKKKKKKKJJJJJJJJKK"],[77233,2944,"JJKKKKKKKJJJJJJJJKKKKKKKKJJJJJJJKKKKKKKKJJJJJJJJKKKKKKKJJJJJJJJK"],[78250,3008,"KKKKKKKKJJJJJJJJKKKKKKKKJJJJJJJJKKKKKKKKJJJJJJJJKKKKKKKKJJJJJJJJ"],[79271,3072,"JJJJJJJKKKKKKKKKJJJJJJJJKKKKKKKKJJJJJJJJJKKKKKKKKJJJJJJJJKKKKKKK"],[80299,3136,"JJJJJJKKKKKKKKKJJJJJJJJJKKKKKKKKJJJJJJJJJKKKKKKKKKJJJJJJJJKKKKKK"],[81324,3200,"KKKKKJJJJJJJJJKKKKKKKKKJJJJJJJJJKKKKKKKKKJJJJJJJJJKKKKKKKKKJJJJJ"],[82349,3264,"KKKKJJJJJJJJJJKKKKKKKKKJJJJJJJJJKKKKKKKKKKJJJJJJJJJKKKKKKKKKJJJJ"],[83374,3328,"KKKJJJJJJJJJJKKKKKKKKKKJJJJJJJJJKKKKKKKKKKJJJJJJJJJJKKKKKKKKKJJJ"],[84399,3392,"KKJJJJJJJJJJKKKKKKKKKKJJJJJJJJJJKKKKKKKKKKJJJJJJJJJJKKKKKKKKKKJJ"],[85421,3456,"JKKKKKKKKKKKJJJJJJJJJJKKKKKKKKKKJJJJJJJJJJJKKKKKKKKKKJJJJJJJJJJK"],[86406,3520,"KKKKKKKKKKKJJJJJJJJJJJKKKKKKKKKKJJJJJJJJJJJKKKKKKKKKKKJJJJJJJJJJ"],[87391,3584,"KKKKKKKKKKJJJJJJJJJJJKKKKKKKKKKKJJJJJJJJJJJKKKKKKKKKKKJJJJJJJJJJ"],[88376,3648,"KKKKKKKKKKJJJJJJJJJJJKKKKKKKKKKKJJJJJJJJJJJJKKKKKKKKKKKJJJJJJJJJ"],[89358,3712,"JJJJJJJJJKKKKKKKKKKKKJJJJJJJJJJJKKKKKKKKKKKKJJJJJJJJJJJJKKKKKKKK"],[90340,3776,"JJJJJJJJKKKKKKKKKKKKJJJJJJJJJJJJKKKKKKKKKKKKJJJJJJJJJJJJKKKKKKKK"],[91322,3840,"JJJJJJJJKKKKKKKKKKKKJJJJJJJJJJJJKKKKKKKKKKKKKJJJJJJJJJJJJKKKKKKK"],[92304,3904,"JJJJJJJKKKKKKKKKKKKKJJJJJJJJJJJJKKKKKKKKKKKKKJJJJJJJJJJJJJKKKKKK"],[93286,3968,"JJJJJJKKKKKKKKKKKKKJJJJJJJJJJJJJKKKKKKKKKKKKKJJJJJJJJJJJJJKKKKKK"],[94268,4032,"JJJJJJKKKKKKKKKKKKKJJJJJJJJJJJJJKKKKKKKKKKKKKKJJJJJJJJJJJJJKKKKK"],[94982,4069,"LLLLLLLLLMMMMMMMMMMM"],[95403,4005,"LLLLLLLLMMMMMMMMMMMM"],[95824,3941,"LLLLLLLLMMMMMMMMMMMM"],[96226,3878,"LLLLLLLMMMMMMMMMMM"],[96628,3814,"LLLLLLMMMMMMMMMMMM"],[97011,3751,"LLLLLMMMMMMMMMMM"],[97397,3687,"MMMMMLLLLLLLLLLL"],[97764,3624,"MMMLLLLLLLLLLL"],[98093,3562,"MLLLLLLLLL"],[98372,3500,"LLLLLL"],[99524,4038,"NNNNNNNNNNNNNOOOOOOOOOOOOONNNNNNNN"],[100117,3974,"NNNNNNNNNNNNNOOOOOOOOOOOOONNNNNNNN"],[100691,3911,"NNNNNNNNNNNNNOOOOOOOOOOOONNNNNNN"],[101285,3847,"ONNNNNNNNNNNNOOOOOOOOOOOONNNNNNN"],[101840,3784,"NNNNNNNNNNNNOOOOOOOOOOOONNNNNN"],[102415,3720,"ONNNNNNNNNNNNOOOOOOOOOOONNNNNN"],[102974,3657,"NOOOOOOOOOOONNNNNNNNNNNOOOOO"],[103533,3593,"NOOOOOOOOOOONNNNNNNNNNNOOOOO"],[104073,3530,"NOOOOOOOOOOONNNNNNNNNNOOOO"],[104594,3467,"NOOOOOOOOOONNNNNNNNNNOOO"],[105079,3404,"NNNNNNNNNNOOOOOOOOOONN"],[105493,3342,"NNNNNNNNNOOOOOOOOO"],[105862,3280,"NNNNNNNOOOOOOO"],[106177,3218,"NNNNNOOOOO"],[106718,2799,"PPPPPQQQQQQQ"],[107197,2732,"QPPPPPPQQQQQQQPPPPPP"],[107681,2668,"QQQQQQPPPPPPQQQQQQPP"],[108157,2605,"PPPPQQQQQQPPPPPPQQQ"],[108590,2544,"PPPPPPQQQQQPPPPP"],[108924,2486,"PPPQQQQQ"],[109332,3484,"PPPPQQQQQQQQ"],[109891,3413,"PQQQQQQQQQQPPPPPPPPPPQQQQQQQ"],[110543,3346,"PPPPPQQQQQQQQQPPPPPPPPPPQQQQQQQQQQPP"],[111233,3281,"PPPPPPQQQQQQQQQPPPPPPPPPPQQQQQQQQQPPPPPP"],[111994,3216,"PPPPPPPQQQQQQQQQPPPPPPPPPQQQQQQQQQPPPPPPPPPQ"],[112742,3153,"QQQQQQQPPPPPPPPQQQQQQQQQPPPPPPPPPQQQQQQQQPPP"],[113490,3090,"QQQQQQPPPPPPPPQQQQQQQQQPPPPPPPPQQQQQQQQPPPPP"],[114215,3028,"PPPPQQQQQQQQPPPPPPPPQQQQQQQQPPPPPPPPQQQQQQ"],[114921,2966,"PPPQQQQQQQPPPPPPPPQQQQQQQQPPPPPPPQQQQQQQ"],[115557,2906,"QQQQQQPPPPPPPPQQQQQQQPPPPPPPQQQQQQ"],[116081,2848,"QQQQQQQPPPPPPPQQQQQQQPPP"],[116453,3568,"PPPPPPQQ"],[116931,3498,"QPPPPPPPPPPQQQQQQQQQQP"],[117417,3441,"QQQPPPPPPPPPPQQ"],[117900,3382,"PPPPPPPQQQ"],[118360,3321,"PPPQQQQ"],[118801,3260,"QQQQ"],[119203,3197,"PPP"],[120142,2668,"RSRRRSSSRS"],[121075,2602,"SRRRRRRSSSSSRR"],[122124,2537,"SRSRRRRRSSSSSRSR"],[123299,2472,"RRRSSRSSSRRRSSRSSS"],[124611,2407,"RRRSSSRSSSRRRSRRRSSS"],[126058,2342,"STUSSSRRSSSRRRRSRRRRSS"],[127538,2278,"VRWXTTRRSSSRRRSSSSSRRS"],[129243,2213,"VTTYRRWTRRSRSRRSSRRSSRRS"],[131007,2149,"ZaXZTYRWTURRSSRSRRSRSRSS"],[132920,2085,"YbYaVZTRVWURSSRSSRSSSRRR"],[134331,2021,"ZZZYYVXTTRWUSSSSSSSSSSSS"],[135774,1957,"aaaZZYVVXTRWUSSSSSSSSSSS"],[137217,1893,"bbbaaZYYVXTRWUSSSSSSSSSS"],[138626,1829,"cccbbaZYYVXTRWUSSSSSSSSS"],[139983,1765,"dddccbaZZYVXTRWUSSSSSSSS"],[141316,1701,"deddccbaZZYVXTRUSSSSSSSS"],[142641,1637,"deeeddcbaZYYVTRWUSSSSSSS"],[143853,1574,"ffeeddcbaZYVXTRWUSSSSS"],[145068,1510,"effeeddcbaZYVXTRUSSSSS"],[146178,1447,"fffeedccbaZYVTRWSSSS"],[147184,1384,"fffeedcbaZYVXTWUSS"],[148099,1321,"fffeddcbaZYXTRUS"],[148929,1258,"efeedcbaZYVTRS"],[149566,1196,"dddcbaZYXR"],[150292,1708,"gg"],[150496,1643,"gggg"],[150700,1579,"gggg"],[150885,1516,"gg"],[151998,3218,"hiiiihhhhP"],[152990,3151,"hhiiiiiihhhhhQ"],[154217,3085,"hiiiiiiiiihhhhhhhQQP"],[155583,3020,"hihhiiiihhhiiihhhhhPQ"],[157061,2955,"hihhhiiihhhhiiiihhhiiiQ"],[158660,2890,"hihhhhihhhhhhiiiiiiiiiiiQ"],[160395,2825,"ihhhhhiihhhhhhiiiiiihhiiiiP"],[162260,2760,"hihihhiiiihhhhhiiiiiihhhiihiQP"],[164283,2695,"hihiiiiiiiihhhhihiiiihhhhhhhhiQP"],[166328,2631,"ihiiihhiiiiiiiiihhhhihhhhiihhiPQ"],[168531,2566,"hihhhihhhhhhhiiiihhhhiiiiiiihiiiQP"],[170759,2502,"ihhihiihiihhhihhhiiiiiiihhiihihiiQ"],[173060,2438,"hihiiiihiiihiihhhiiihhihhhihhhhihP"],[175661,2373,"iiiiihhihhihhiiiiihhihhiiiiihihhhhhP"],[178364,2309,"iiihihhhhihhiiiihhiihhhhiihiiiihihhh"],[181328,2245,"hiihhhhihiihiiihhihhihihiihiiiihihii"],[183361,2181,"GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG"],[185448,2117,"GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG"],[187663,2053,"GGFFFFFFFFEEEEEEEEEEEEEEEEFFFFFFFFGG"],[189824,1989,"FFEEEDDDDDCCCCCCCCCCCCCCCCDDDDDEEEFF"],[191910,1925,"FEDDCCBBBBBAAAAAAAAAAAAAABBBBBCCDDEF"],[193961,1861,"FDCCBAAAjjjkkkkkkkkkkkkkkjjjAAABCCDF"],[196006,1797,"GDCBAjjkkkkkllllllllllllkkkkkjjABCDG"],[197926,1734,"DBjjkkllllllmmmmmmmmmmllllllkkjjBD"],[199840,1670,"DBjkllllmmmmmnnnnnnnnmmmmmllllkjBD"],[201762,1606,"FBjkllmmmnnnnnnoooonnnnnnmmmllkjBF"],[203568,1543,"DjkllmnnnoooooooooooooonnnmllkjD"],[205385,1480,"AkllmnnooppppppppppppoonnmllkAG"],[207084,1416,"DjllnnnooppppppppppppoonnnlljD"],[208683,1353,"BklmnnopppqqqqqqqqppponnmlkB"],[210170,1290,"BlmmnopppqqqqqqqqppponmmlB"],[211558,1227,"AkmnooppqqqqqqqqppoonmkA"],[212852,1164,"ClmnnoooppppppooonnmlC"],[214053,1101,"Fjlmnnoooppooonnmlj"],[215024,1039,"DjklmmnnnnmmlkjD"],[215682,978,"DjjlllljjD"],[216309,1678,"gg"],[216539,1613,"gggg"],[216769,1549,"gggg"],[216957,1486,"gg"],[217985,2915,"rsrs"],[218620,2849,"ssrsrssr"],[219415,2784,"rrsrsrsrss"],[220275,2720,"rrssrssrsr"],[221075,2655,"ssssssssssss"],[221888,2591,"ttusssssssss"],[222701,2527,"rrtuusssssss"],[223498,2463,"rrrtuussssss"],[224167,2400,"vvrtusssss"],[224833,2336,"vvvrtussss"],[225379,2273,"vvrrtsss"],[225730,2211,"rrts"],[226826,3435,"srrrsssr"],[227656,3369,"rrrrrrssssrs"],[228605,3304,"srsrrrrssssrsr"],[229689,3239,"srrssrrrssssrssr"],[230907,3174,"rrsssssssrrrrrrrss"],[232206,3110,"ttuvsrrssrrrsrsrsr"],[233666,3045,"rwwxxvsrssrrsrsssssr"],[235257,2981,"xxyvrttvrsrrsrsrrrrr"],[236461,2917,"wwxxvrrtusssssssssss"],[237694,2853,"yywwxvvrtussssssssss"],[238927,2789,"zzyywxxvrtusssssssss"],[240129,2725,"00zzywwxvrtussssssss"],[241291,2661,"1100zyywxvrtusssssss"],[242430,2597,"11100zyywxvrtsssssss"],[243461,2534,"22110zywxvrtusssss"],[244482,2470,"222110zywxvrtussss"],[245411,2407,"222100zywxvtusss"],[246236,2344,"22210zywxvrtss"],[246970,2281,"22110zywxrts"],[247511,2219,"110zywxr"],[248271,2666,"gg"],[248475,2601,"gggg"],[248679,2537,"gggg"],[248864,2474,"gg"]]},LONG=30; // seconds for the whole picture
if(REC.frames)$$('.player').forEach(p=>{
  const cv=$('canvas',p),g=cv.getContext('2d'),b=$('button',p),o=$('output',p),view=p.closest('main'),L='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let t=REC.end,k=0,run=false,last=0,id=0,wait=0;
  const upto=n=>{for(;k<REC.frames.length&&REC.frames[k][0]<=n;k++){const [,s,c]=REC.frames[k];[...c].forEach((ch,i)=>{g.fillStyle=REC.palette[L.indexOf(ch)];g.fillRect((s+i)%64,(s+i)>>6,1,1)})}};
  const label=()=>{
    b.textContent=run?'Pause':t>=REC.end?'Watch it draw this':'Carry on';
    o.textContent=t>=REC.end?'Simulated: 42 minutes of drawing, sped up to 30 seconds.':`Simulated and sped up: minute ${Math.floor(t/6000)} of 42.`;
  };
  const tick=now=>{
    if(!run)return;
    if(view.hidden)return set(false);
    const dt=Math.min(250,last?now-last:16);last=now;
    t=Math.min(REC.end,t+dt/1000*REC.end/LONG);upto(t);
    if(t>=REC.end)return set(false);
    label();id=requestAnimationFrame(tick);
  };
  const set=on=>{
    clearTimeout(wait);cancelAnimationFrame(id);run=on;last=0;
    if(on){if(t>=REC.end){t=0;k=0;g.fillStyle='#000';g.fillRect(0,0,64,64)}id=requestAnimationFrame(tick)}
    label();
  };
  b.onclick=()=>set(!run);
  g.fillRect(0,0,64,64);upto(REC.end);label();
  // on the home page: show the finished picture, then draw it once
  if(p.classList.contains('hero')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)wait=setTimeout(()=>{if(!view.hidden)set(true)},3000);
});

/* ---- 1.9: the sound wire, before and after ---- */
if($('#wire')){
  const INS=[['Sound off',0xED00,'the sound instruction'],['Put 224 in register 3',0x0DE0,'a register 3 instruction'],['Put 4 in register 2',0x0904,'a register 2 instruction']];
  let pick=1,fix=0;
  const go=()=>{
    const [,w,what]=INS[pick],a=w>>11&1,b=w>>10&1,e=+(w>>12===14),out=a&b&(fix?e:1);
    const pin=(y,t,on)=>`<text x="0" y="${y+6}">${t}</text><circle cx="172" cy="${y}" r="13" fill="${on?HOT:'#4a2424'}"/><text x="172" y="${y+6}" text-anchor="middle">${on}</text>`;
    $('#wire').innerHTML=wire('M185 60H300V105H330',a)+wire('M185 125H330',b)+(fix?wire('M185 190H300V145H330',e):'')+wire('M400 125H480',out)
     +pin(60,'Bit 11',a)+pin(125,'Bit 10',b)+(fix?pin(190,'Opcode is E',e):'<text x="0" y="196" style="fill:#c9c9ce">Opcode: not connected</text>')
     +`<rect x="330" y="85" width="72" height="80" fill="#9a6a2c"/><text x="366" y="131" text-anchor="middle">AND</text><rect x="480" y="85" width="124" height="80" fill="${out?'#d01800':'#1d1d1f'}"/><text x="542" y="131" text-anchor="middle">Buzzer</text>`;
    $('#wireS').textContent=`${hex(w,4)} is ${what}. ${out?(e?'The buzzer listens and loads 0, which is silence.':'The buzzer listens too, and plays it as a note. That is the bug.'):'The buzzer ignores it.'}`;
    $$('#wireI button').forEach((x,i)=>x.setAttribute('aria-pressed',i===pick));$$('#wireF button').forEach((x,i)=>x.setAttribute('aria-pressed',i===fix));
  };
  $('#wireI').innerHTML=INS.map((x,i)=>`<button type="button" data-i="${i}">${x[0]}</button>`).join('');
  $('#wireI').addEventListener('click',e=>{const b=e.target.closest('button');if(b){pick=+b.dataset.i;go()}});
  $('#wireF').addEventListener('click',e=>{const b=e.target.closest('button');if(b){fix=+b.dataset.i;go()}});go();
}
}
