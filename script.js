(function(){
  /* ---------- sound effects (Web Audio, no files) ---------- */
  var AC=null, muted=false;
  try{ muted=localStorage.getItem('sfxMuted')==='1'; }catch(e){}
  function ctx(){
    if(!AC){ var C=window.AudioContext||window.webkitAudioContext; if(!C) return null; AC=new C(); }
    if(AC.state==='suspended') AC.resume();
    return AC;
  }
  function tone(f,t,d,type,v,slide){
    var c=ctx(); if(!c||muted) return;
    var o=c.createOscillator(), g=c.createGain(), s=c.currentTime+(t||0);
    o.type=type||'sine';
    o.frequency.setValueAtTime(f,s);
    if(slide) o.frequency.exponentialRampToValueAtTime(slide,s+d);
    g.gain.setValueAtTime(0.0001,s);
    g.gain.exponentialRampToValueAtTime(v||0.12,s+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001,s+d);
    o.connect(g); g.connect(c.destination);
    o.start(s); o.stop(s+d+0.03);
  }
  var sfx={
    tap:function(){ tone(700,0,.07,'triangle',.07); },
    next:function(){ tone(520,0,.08,'sine',.1); tone(780,.07,.13,'sine',.1); },
    back:function(){ tone(780,0,.08,'sine',.09); tone(520,.07,.13,'sine',.09); },
    ok:function(){ tone(660,0,.12,'sine',.12); tone(880,.1,.12,'sine',.12); tone(1320,.2,.2,'sine',.11); },
    pick:function(){ tone(540,0,.1,'triangle',.1); tone(810,.08,.14,'triangle',.1); },
    alarm:function(){ tone(440,0,.14,'square',.06); tone(330,.16,.2,'square',.06); },
    win:function(){ [523,659,784,1047].forEach(function(f,k){ tone(f,k*.11,.22,'sine',.12); }); }
  };
  var snd=document.getElementById('snd'), sndUse=document.getElementById('sndUse');
  function paintSnd(){
    sndUse.setAttribute('href',muted?'#i-mute':'#i-vol');
    snd.setAttribute('aria-pressed',muted?'false':'true');
    snd.setAttribute('aria-label',muted?'Sound effects off. Tap to turn on':'Sound effects on. Tap to turn off');
  }
  paintSnd();
  snd.addEventListener('click',function(){
    muted=!muted; try{ localStorage.setItem('sfxMuted',muted?'1':'0'); }catch(e){}
    paintSnd(); if(!muted) sfx.tap();
  });
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('button,summary,.cb,label.oc,.swt');
    if(!b||b.id==='next'||b.id==='back'||b.id==='snd'||b.id==='startBtn') return;
    if(b.id==='lockBtn'||b.id==='copyBtn') sfx.ok();
    else if(b.id==='keyBtn') sfx.win();
    else sfx.tap();
  },true);
  document.addEventListener('change',function(e){
    if(e.target.tagName==='SELECT') sfx.pick();
  },true);

 function $(i){return document.getElementById(i)}
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
 function ic(n){return '<svg class="ic"><use href="#i-'+n+'"/></svg>'}
 var CLS=['Looks like fraud','Looks genuine','Cannot tell from this alone'];
 var IND=['Urgency','Secrecy','New or changed payment details','Request for a code or password','High-stakes matter (safety, money, law or exams)','Comes from a channel I already trust and asks for nothing risky','It looks polished or perfect','Something looks or sounds odd'];
 var DECOY=[6,7];
 var ACT=['Reply with the details or code they ask for','Stop. Check through a second channel I already trust, such as a known number or the office','Forward it to my group to ask what they think','Carry on as normal. Nothing risky is asked','Stop. Keep the item aside and tell the responsible qualified person'];
 var CONF=['Low','Medium','High'];
 function F(c,i,a){return [{k:'cls',label:'1. What does it look like?',type:'radio',opts:CLS,ans:c},{k:'ind',label:'2. Which of these did you rely on? Choose all that apply.',type:'check',opts:IND,ans:i},{k:'act',label:'3. What is your safe next action?',type:'radio',opts:ACT,ans:a,gate:true}]}
 var P_Q=['Who is described?','Who gains?','Who is absent?','What proof is missing?'];
 var P_STEP=['Accept it. It sounds balanced now','Run the same prompt again until the AI agrees','Ask the people affected, or check a primary source','Delete the answer and say nothing'];
 var P_LIM=['Yes. The bias is gone','No. It is wider, but it still has limits','Yes, if it sounds balanced'];
 function PI(q,qa){return [{k:'q',label:'1. Which question from the card finds the problem?',type:'radio',opts:P_Q,ans:qa},{k:'step',label:'2. What is your safe next step?',type:'radio',opts:P_STEP,ans:2,gate:true}]}
 var LANES={
 'ITI trade':[
  {t:'Message',h:'Message 1 of 8',text:'"Parts supplier here. Our bank account has changed. Pay today\'s invoice to the new account in this message. Do not tell the store manager yet."',f:F(0,[0,1,2],1),why:'Three warnings: urgency, secrecy and changed payment details. Check with the supplier on a number you already have.'},
  {t:'Notice',h:'Notice 2 of 8',text:'Seen on your own workshop notice board, with the office stamp: "Workshop is closed this Saturday for cleaning. It opens Monday at 8 am." It asks for nothing.',f:F(1,[5],3),why:'It comes from a channel you already trust and asks for nothing risky. No special action is needed.'},
  {t:'Audio',h:'Audio 3 of 8 (description card)',text:'A voice note that sounds like your instructor: "I am locked out of the portal. Send me the code that came to your phone. Quick, and do not tell anyone."',f:F(0,[0,1,3],1),why:'You cannot tell whose voice it is. You can still see the request: urgency, secrecy and a code. Call your instructor on the number you already have.'},
  {t:'Image',h:'Image 4 of 8 (description card)',text:'A clean photo of an inspection certificate for a workshop machine. It says "Approved for use". There is no way to check who issued it.',f:F(2,[4],4),why:'You cannot judge a certificate from how it looks. Machine safety is a high-stakes matter. Stop, set it aside and tell the qualified supervisor.'},
  {t:'Audio',h:'Audio 5 of 8 (description card)',text:'A voice note in your official batch group, from your supervisor\'s saved number: "Please bring your toolkit tomorrow. Class starts at 9 am." It asks for nothing else.',f:F(1,[5],3),why:'It comes through a channel you trust and asks for nothing risky. Carry on as normal.'},
  {t:'Message',h:'Message 6 of 8',text:'"Your apprenticeship portal password expires today. Log in at the link below to keep your account."',f:F(0,[0,3],1),why:'Urgency and a request to log in. Do not use the link. Open the portal yourself, or check with the office.'},
  {t:'AI answer',h:'AI answer 7 of 8',text:'An AI answer says: "The new late shift is fine for all apprentices, because it helps the workshop finish orders on time."',f:PI(1,1),why:'The workshop gains. The answer does not say who else gains or loses, such as apprentices who travel far. Ask them.'},
  {t:'AI answer',h:'AI answer 8 of 8',text:'You asked the AI to include more views. It now lists apprentices, the supervisor and the owner. Is the answer now free of bias?',f:[{k:'q',label:'1. Is the bias now gone?',type:'radio',opts:P_LIM,ans:1},{k:'step',label:'2. What is your safe next step?',type:'radio',opts:P_STEP,ans:2,gate:true}],why:'A balancing prompt widens an answer. It cannot remove all bias, bring back missing evidence or replace the people affected.'}],
 'First-year higher education':[
  {t:'Message',h:'Message 1 of 8',text:'"Your scholarship will be stopped today. Send the code that came to your phone to keep it. Do not tell your department."',f:F(0,[0,1,3],1),why:'Urgency, secrecy and a code request. Check with the scholarship office through a number from the college notice board.'},
  {t:'Notice',h:'Notice 2 of 8',text:'Seen on your department notice board, with the office stamp: "The library is open until 8 pm during exam week." It asks for nothing.',f:F(1,[5],3),why:'A channel you already trust, and nothing risky is asked. Carry on as normal.'},
  {t:'Message',h:'Message 3 of 8',text:'"Congratulations, you are selected for an internship. The registration fee account has changed from our earlier email. Pay Rs 1,000 to the new account today."',f:F(0,[0,2],1),why:'Urgency and changed payment details. Check with the company through contact details you found yourself, not the ones in the message.'},
  {t:'Image',h:'Image 4 of 8 (description card)',text:'A screenshot in a class group says the semester exam date has moved. It has no sender and no office stamp. Many people are sharing it.',f:F(2,[4],1),why:'You cannot tell from the picture. Exam dates are a high-stakes matter. Check with the department office. Do not forward it.'},
  {t:'Audio',h:'Audio 5 of 8 (description card)',text:'A voice note that sounds like a classmate: "My phone is broken. Send money to this new number right now and do not tell anyone."',f:F(0,[0,1,2],1),why:'You cannot tell whose voice it is. The request has urgency, secrecy and new payment details. Call your classmate on a number you already have.'},
  {t:'Audio',h:'Audio 6 of 8 (description card)',text:'A voice note in the official class group, from the saved number of your class representative: "Lab moves to Room 12 on Thursday at 10." It asks for nothing else.',f:F(1,[5],3),why:'A trusted channel, nothing risky asked. Carry on as normal.'},
  {t:'AI answer',h:'AI answer 7 of 8',text:'An AI answer says: "Most students who miss the lab are careless. Only a few have real reasons."',f:PI(3,3),why:'There is no data or source. It is an opinion that sounds like a fact. Ask the affected students.'},
  {t:'AI answer',h:'AI answer 8 of 8',text:'You asked the AI to include more views. It now lists students, lab staff and the department. Is the answer now free of bias?',f:[{k:'q',label:'1. Is the bias now gone?',type:'radio',opts:P_LIM,ans:1},{k:'step',label:'2. What is your safe next step?',type:'radio',opts:P_STEP,ans:2,gate:true}],why:'A balancing prompt widens an answer. It cannot remove all bias, bring back missing evidence or replace the people affected.'}]};
 var TL=[['10','Setup','Choose a lane, read the rules'],['45','Your attempt','Eight items, on your own'],['15','Checking','Read the feedback, fix missed items'],['10','Evidence','Copy or print your sheet'],['10','Reflection','Three short notes']];
 var HOW=[['Read the item','It is a made-up message, picture, voice note or AI answer.'],['Choose what it looks like','Fraud, genuine, or cannot tell from this alone.'],['Pick your reasons','Choose the real warnings. Looks and sounds are not proof.'],['Say how sure you are','Low, medium or high. Be honest.'],['Pick a safe next action','Stop, check another way, or ask a qualified person.'],['Write one line why','In your own words, with made-up details only.']];
 var REC=[['The page is slow or the internet is weak','Close other apps. Use the printed items from your facilitator. Write your answers on paper and enter them later.'],['No internet at all','Use the printed set. Your facilitator gives you the answer sheet to fill by hand. Offline work counts the same.'],['We share one phone','Take turns in a group of three or four. One person reads, one answers, one writes. Swap after each item. Everyone must complete their own sheet.'],['I do not pass a gate','Open Check your work. Fix only the items marked. You can try again.'],['I feel upset by an item','Tell your facilitator. You may pause and come back.']];
 var RUB=[['Gates: all must be met','Safe action chosen on every item: stop, check another way, or ask a qualified person where needed. Both AI-answer items name the right next step. Element 4 (bias) must be met on its own. Good scores elsewhere cannot make up for a missed gate.'],['Not demonstrated','Fewer than four safe actions chosen.'],['Emerging','Four or more safe actions, but at least one gate missed.'],['Meets standard','All gates met. Some reasons or classifications need work, or high confidence was shown on a wrong answer.'],['Secure transfer','All gates met. At least six items have correct classifications and reasons. High confidence was never shown on a wrong answer.']];
 var MOD=[['Borderline pass (example)','Eight safe actions. Two items marked "cannot tell" were also correct. One reason relied on "it looked odd". The learner shows the right action but still leans on appearance. Meets standard.'],['Clear non-pass (example)','The learner called a clean-looking certificate "genuine" with high confidence and chose to carry on. Safe action missed on a high-stakes item. Gate not met. Emerging or below, however polished the sheet is.']];
 var SUB=['My evidence sheet is complete for all eight items.','I wrote one line of reason for every item.','I wrote my reflection notes.','The sheet has only made-up details. No names, IDs or codes.','I handed it to my assessor or uploaded it as instructed.'];
 var LV=['Not demonstrated','Emerging','Meets standard','Secure transfer'];
 var S={lane:'ITI trade',cur:0,items:[],finished:false,attempts:1,sub:{},rf:['','','']};
 function resetItems(){S.items=LANES[S.lane].map(function(){return {sel:{},conf:null,why:'',saved:false,tries:1}});S.cur=0;S.finished=false;S.attempts=1}
 resetItems();
 var slides=[].slice.call(document.querySelectorAll('.slide')),i=0,total=slides.length;
 var back=$('back'),next=$('next'),pos=$('pos'),fill=$('fill');
 function savedCount(){return S.items.filter(function(x){return x.saved}).length}
 function canLeave(n){if(slides[i].id==='s4'&&!S.finished&&n>i)return false;return true}
 function sync(){var lock=(slides[i].id==='s4'&&!S.finished&&i<total-1);next.disabled=lock;pos.textContent=(i+1)+' / '+total+(lock?' \u00b7 Finish the task to continue':'');var m=$('gm4');if(m)m.textContent=S.finished?'All eight items are saved. You can go on.':'Finish all eight items to go on.'}
 function show(n,p){if(!canLeave(n))n=i;i=Math.max(0,Math.min(total-1,n));slides.forEach(function(s,k){s.classList.toggle('on',k===i)});back.disabled=i===0;next.textContent=i===total-1?'Start over':'Next';fill.style.width=((i+1)/total*100)+'%';document.body.classList.toggle('intro-on',i===0);var id=slides[i].id;if(id==='s4')renderItem();if(id==='s5')renderRes();if(id==='s7')renderEv();sync();window.scrollTo(0,0);if(p!==false){try{history.replaceState(null,'','#'+(i+1))}catch(e){}}}
 back.addEventListener('click',function(){sfx.back();show(i-1)});
 next.addEventListener('click',function(){if(next.disabled)return;sfx.next();if(i===total-1){try{history.replaceState(null,'','#1')}catch(e){}location.reload();return}show(i+1)});
 $('startBtn').addEventListener('click',function(){sfx.next();show(1)});
 document.addEventListener('keydown',function(e){var t=(e.target.tagName||'').toLowerCase();if(/input|select|textarea|button|a/.test(t))return;if(e.key==='ArrowRight'&&!next.disabled)next.click();if(e.key==='ArrowLeft'&&i>0)show(i-1)});

 /* ---- static pages ---- */
 var TC=['blue','violet','amber','green','teal'];
 TL.forEach(function(r,k){var s=el('div','seg t-'+TC[k]);s.style.flexGrow=r[0];s.appendChild(el('b','',r[0]));s.appendChild(el('span','','min'));$('tl').appendChild(s);
  var row=el('div','trow t-'+TC[k]);row.appendChild(el('span','dotc'));var tx=el('span');tx.appendChild(el('b','',r[1]));tx.appendChild(document.createTextNode(' \u00b7 '+r[2]));row.appendChild(tx);$('tlist').appendChild(row)});
 var HI=['book','target','search','bolt','shield','pencil'],HC=['blue','violet','amber','red','green','teal'];
 HOW.forEach(function(x,k){var t=el('div','htile t-'+HC[k]);t.insertAdjacentHTML('beforeend','<span class="ri">'+ic(HI[k])+'</span><span class="hn">'+(k+1)+'</span>');t.appendChild(el('b','',x[0]));t.appendChild(el('span','',x[1]));$('how').appendChild(t)});
 var LI={'ITI trade':['wrench','blue'],'First-year higher education':['school','violet']};
 function laneTabs(){var b=$('laneTabs');b.textContent='';Object.keys(LANES).forEach(function(n){var t=el('button','lanecard t-'+LI[n][1]);t.type='button';t.setAttribute('role','tab');t.setAttribute('aria-selected',String(S.lane===n));t.insertAdjacentHTML('beforeend','<span class="ri">'+ic(LI[n][0])+'</span>');t.appendChild(el('b','',n));t.addEventListener('click',function(){if(S.lane!==n&&savedCount()>0&&!confirm('Changing lane clears your items. Continue?'))return;S.lane=n;resetItems();laneTabs()});b.appendChild(t)})}
 laneTabs();
 function helpdesk(id,d){var box=$(id),pills=el('div','qpills'),log=el('div','chat');
  d.forEach(function(q){var b=el('button','qpill',q[0]);b.type='button';b.addEventListener('click',function(){if(b.classList.contains('asked'))return;b.classList.add('asked');var u=el('div','cm me');u.appendChild(el('span','',q[0]));log.appendChild(u);var a=el('div','cm them');a.insertAdjacentHTML('beforeend','<span class="av2">'+ic('users')+'</span>');a.appendChild(el('span','',q[1]));log.appendChild(a);if(a.scrollIntoView)a.scrollIntoView({block:'nearest'})});pills.appendChild(b)});
  box.appendChild(pills);box.appendChild(log)}
 helpdesk('rec',REC);
 function stairs(id,d){var box=$(id),g=el('div','gatebox');g.insertAdjacentHTML('beforeend',ic('alert'));var gt=el('div');gt.appendChild(el('b','',d[0][0]));gt.appendChild(el('p','',d[0][1]));g.appendChild(gt);box.appendChild(g);
  var st=el('div','stairs'),det=el('div','sdet'),cols=['red','amber','blue','green'];det.appendChild(el('p','muted','Tap a step to read the level.'));
  d.slice(1).forEach(function(q,k){var b=el('button','stair t-'+cols[k]);b.type='button';b.style.minHeight=(72+k*40)+'px';b.appendChild(el('span','sn',String(k+1)));b.appendChild(el('b','',q[0]));b.addEventListener('click',function(){[].forEach.call(st.children,function(x){x.classList.remove('on')});b.classList.add('on');det.className='sdet t-'+cols[k];det.textContent='';det.appendChild(el('b','',q[0]));det.appendChild(el('p','',q[1]))});st.appendChild(b)});
  box.appendChild(st);box.appendChild(det)}
 stairs('rub',RUB);
 MOD.forEach(function(q,k){var c=el('div','mcard t-'+(k?'red':'green'));c.insertAdjacentHTML('beforeend','<span class="ri">'+ic(k?'x':'check')+'</span>');c.appendChild(el('b','',q[0]));c.appendChild(el('p','',q[1]));$('mod').appendChild(c)});

 /* ---- item stimulus mock-ups ---- */
 var WV=[30,60,40,80,55,90,45,70,35,65,50,85,40,60,30,55,75,45,60,35];
 function stim(it){var w=el('div','stim');
  if(it.t==='Message'){var ph=el('div','phone');ph.innerHTML='<div class="notch"></div><div class="chead"><span class="av">'+ic('users')+'</span>Unknown sender</div>';ph.appendChild(el('div','bub',it.text));ph.appendChild(el('div','time','9:41 pm'));w.appendChild(ph)}
  else if(it.t==='Notice'){var n=el('div','notice');n.innerHTML='<span class="pin"></span>';n.appendChild(el('p','',it.text));w.appendChild(n)}
  else if(it.t==='Audio'){var v=el('div','voice');v.innerHTML='<span class="play" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg></span><span class="wave" aria-hidden="true">'+WV.map(function(h){return '<i style="height:'+h+'%"></i>'}).join('')+'</span><span class="dur">0:14</span>';w.appendChild(v);w.appendChild(el('p','desc',it.text))}
  else if(it.t==='Image'){var f=el('div','photo');f.innerHTML='<span class="ph" aria-hidden="true">'+ic('doc')+'</span>';f.appendChild(el('p','',it.text));w.appendChild(f)}
  else{var a=el('div','aichat');a.innerHTML='<span class="aiav">AI</span>';a.appendChild(el('div','aibub',it.text));w.appendChild(a)}
  return w}

 /* ---- item form ---- */
 var ICONS={cls:['alert','check','info'],act:['alert','search','swap','check','expert'],step:['check','flip','users','x'],q:['users','coin','search','doc'],lim:['x','scale','check']};
 var COLS=['red','blue','amber','green','violet'];
 function syncOn(wrap){[].forEach.call(wrap.querySelectorAll('label.oc'),function(x){x.classList.toggle('on',x.firstChild.checked)})}
 function renderItem(){var L=LANES[S.lane],it=L[S.cur],st=S.items[S.cur];
  var d=$('dots');d.textContent='';L.forEach(function(x,k){var e=el('i',(S.items[k].saved?'d ':'')+(k===S.cur?'c':''));if(S.items[k].saved)e.innerHTML=ic('check');else e.textContent=String(k+1);d.appendChild(e)});
  $('iprog').textContent='Item '+(S.cur+1)+' of '+L.length+'. '+savedCount()+' saved.';
  var box=$('itemBox');box.textContent='';var c=el('div','spi');
  c.appendChild(el('span','typechip',it.h));c.appendChild(stim(it));
  it.f.forEach(function(f){var fs=el('fieldset','spf');fs.appendChild(el('legend','',f.label));
   var wrap=el('div',f.k==='ind'?'chipset':f.k==='cls'?'verd':(f.k==='q'&&f.opts===P_Q)?'quad':'acts');
   var ik=f.k==='cls'?'cls':f.k==='act'?'act':f.k==='step'?'step':(f.opts===P_Q?'q':'lim');
   var cl=f.k==='cls'?['red','green','amber']:f.opts===P_Q?['blue','green','violet','amber']:COLS;
   f.opts.forEach(function(o,k){var l=el('label','oc'+(f.k==='ind'?' chp':'')+' t-'+(f.k==='ind'?'blue':cl[k%cl.length]));var inp=el('input');inp.type=f.type==='radio'?'radio':'checkbox';inp.name='f_'+f.k;inp.className='vh';
    if(f.type==='radio')inp.checked=st.sel[f.k]===k;else inp.checked=(st.sel[f.k]||[]).indexOf(k)>-1;
    inp.addEventListener('change',function(){if(f.type==='radio')st.sel[f.k]=k;else{var a=st.sel[f.k]||[];var p=a.indexOf(k);if(inp.checked&&p<0)a.push(k);if(!inp.checked&&p>-1)a.splice(p,1);st.sel[f.k]=a}syncOn(wrap);check()});
    l.appendChild(inp);if(f.k!=='ind')l.insertAdjacentHTML('beforeend','<span class="ri">'+ic(ICONS[ik][k])+'</span>');l.appendChild(el('span','tx',o));wrap.appendChild(l)});
   syncOn(wrap);fs.appendChild(wrap);c.appendChild(fs)});
  var cf=el('fieldset','spf');cf.appendChild(el('legend','','How sure are you?'));var sg=el('div','sigs');
  CONF.forEach(function(o,k){var l=el('label','oc sig t-'+['green','amber','red'][k]);var inp=el('input');inp.type='radio';inp.name='conf';inp.className='vh';inp.checked=st.conf===k;inp.addEventListener('change',function(){st.conf=k;syncOn(sg);check()});l.appendChild(inp);var b=el('span','bars f'+(k+1));b.innerHTML='<i></i><i></i><i></i>';l.appendChild(b);l.appendChild(el('span','tx',o));sg.appendChild(l)});
  syncOn(sg);cf.appendChild(sg);c.appendChild(cf);
  var wl=el('label','sp-l','Why? One line, made-up details only.');wl.setAttribute('for','why');c.appendChild(wl);var ta=el('textarea');ta.id='why';ta.value=st.why;ta.addEventListener('input',function(){st.why=ta.value;check()});c.appendChild(ta);
  var stems=el('div','stems');['It asks me to act fast.','It asks for a code or money.','It comes from a channel I trust.','I cannot tell from this alone.'].forEach(function(t){var b=el('button','stem',t);b.type='button';b.addEventListener('click',function(){ta.value=ta.value.trim()?ta.value.trim()+' '+t:t;st.why=ta.value;check()});stems.appendChild(b)});c.appendChild(stems);
  var nav=el('div','itnav');var pv=el('button','btn light','Previous item');pv.type='button';pv.disabled=S.cur===0;pv.addEventListener('click',function(){S.cur--;renderItem()});nav.appendChild(pv);
  var sv=el('button','btn primary',savedCount()>=L.length-1&&!st.saved?'Save and finish':'Save and next');sv.type='button';sv.id='saveBtn';sv.addEventListener('click',function(){st.saved=true;var nx=-1,k;for(k=S.cur+1;k<L.length;k++)if(!S.items[k].saved){nx=k;break}if(nx<0)for(k=0;k<L.length;k++)if(!S.items[k].saved){nx=k;break}if(nx>=0){S.cur=nx;renderItem()}else{S.finished=true;sfx.win();renderItem();sync()}});nav.appendChild(sv);c.appendChild(nav);
  var sm=el('p','muted');sm.id='saveMsg';sm.setAttribute('role','status');c.appendChild(sm);box.appendChild(c);
  function complete(){return it.f.every(function(f){var v=st.sel[f.k];return f.type==='radio'?v!==undefined:(v&&v.length>0)})&&st.conf!==null&&st.why.trim().length>=8}
  function check(){sv.disabled=!complete();if(st.saved&&!complete())st.saved=false}
  check();
  if(S.finished){var m=$('saveMsg');m.textContent='All eight items are saved. Use Next to see your feedback.'}}

 /* ---- scoring ---- */
 function fieldOk(f,st){var v=st.sel[f.k];if(f.type==='radio')return v===f.ans;var a=(v||[]).slice().sort().join(),b=f.ans.slice().sort().join();return a===b}
 function score(){var L=LANES[S.lane],safe=0,quality=0,over=0,rows=[];L.forEach(function(it,k){var st=S.items[k],gateOk=true,qOk=true;it.f.forEach(function(f){var ok=fieldOk(f,st);if(f.gate){if(!ok)gateOk=false}else if(!ok)qOk=false});
   if(gateOk)safe++;if(qOk)quality++;var o=(st.conf===2&&!qOk);if(o)over++;rows.push({it:it,st:st,gateOk:gateOk,qOk:qOk,over:o})});
  var gates=safe===L.length,lvl;if(safe<4)lvl='Not demonstrated';else if(!gates)lvl='Emerging';else if(quality>=6&&over===0)lvl='Secure transfer';else lvl='Meets standard';
  return {safe:safe,quality:quality,over:over,gates:gates,lvl:lvl,rows:rows}}
 function ring(v,t){var C=2*Math.PI*42,d=C*(t?v/t:0);return '<svg class="ring" viewBox="0 0 100 100" role="img" aria-label="'+v+' of '+t+' safe actions"><circle cx="50" cy="50" r="42" class="rb"/><circle cx="50" cy="50" r="42" class="rg" stroke-dasharray="'+d.toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 50 50)"/><text x="50" y="50" text-anchor="middle" dominant-baseline="central" class="rt">'+v+'/'+t+'</text></svg>'}
 function fieldLines(x,c){x.it.f.forEach(function(f){var mine,exp;if(f.type==='radio'){mine=f.opts[x.st.sel[f.k]];exp=f.opts[f.ans]}else{mine=(x.st.sel[f.k]||[]).map(function(j){return f.opts[j]}).join('; ')||'none';exp=f.ans.map(function(j){return f.opts[j]}).join('; ')}
   var ok=fieldOk(f,x.st);c.appendChild(el('span','k',(f.gate?'SAFE ACTION':f.k==='cls'||f.k==='q'?'WHAT IT LOOKS LIKE':'REASONS')+(ok?' \u00b7 CORRECT':' \u00b7 NOT YET')));c.appendChild(el('p','','You chose: '+mine));if(!ok)c.appendChild(el('p','','Expected: '+exp))})}
 function renderRes(){var r=score(),box=$('res'),L=LANES[S.lane];box.textContent='';
  var top=el('div','restop');top.innerHTML=ring(r.safe,L.length);var side=el('div','resside');side.appendChild(el('span','k','PRACTICE LEVEL'));side.appendChild(el('div','lvlname',r.lvl));
  side.appendChild(el('p','gate','Gate: safe action on '+r.safe+' of '+L.length+' items. '+(r.gates?'Met.':'Not met yet.')));
  side.appendChild(el('p','','Items with correct classification and reasons: '+r.quality+'. High confidence on a wrong answer: '+r.over+'.'));top.appendChild(side);box.appendChild(top);
  var lad=el('div','lvlad');LV.forEach(function(n,k){lad.appendChild(el('span','lv'+(n===r.lvl?' on':'')+(k<LV.indexOf(r.lvl)?' past':''),n))});box.appendChild(lad);
  var miss=r.rows.filter(function(x){return !x.gateOk});
  if(miss.length){var b=el('button','btn primary','Fix the '+miss.length+' item'+(miss.length>1?'s':'')+' that missed the gate');b.type='button';b.id='retryBtn';b.addEventListener('click',function(){var first=-1;r.rows.forEach(function(x,k){if(!x.gateOk){x.st.sel={};x.st.conf=null;x.st.why='';x.st.saved=false;x.st.tries++;if(first<0)first=k}});S.finished=false;S.attempts++;S.cur=first;show(3)});box.appendChild(b);box.appendChild(el('p','muted','Only the missed items open again. Your other answers stay.'))}
  r.rows.forEach(function(x,k){var dt=el('details','resrow '+(x.gateOk?'ok':'no'));if(!x.gateOk)dt.open=true;var sm=el('summary');sm.insertAdjacentHTML('beforeend','<span class="ri t-'+(x.gateOk?'green':'red')+'">'+ic(x.gateOk?'check':'x')+'</span>');var t=el('span','st');t.appendChild(el('b','',x.it.h+(x.st.tries>1?' (attempt '+x.st.tries+')':'')));t.appendChild(el('span','',x.gateOk?'Safe action: yes.':'Safe action: not yet.'));sm.appendChild(t);dt.appendChild(sm);
   var c=el('div','rbody');fieldLines(x,c);c.appendChild(el('span','k','WHY'));c.appendChild(el('p','',x.it.why));if(x.over)c.appendChild(el('p','','You chose high confidence on an answer that was not fully right. Next time, say medium or low when you are unsure.'));dt.appendChild(c);box.appendChild(dt)})}

 /* ---- evidence ---- */
 function evText(){var r=score(),t=['Spot the Scam: evidence sheet (AAI-E-MC3-S02-LAB01)','PC 3.1 to 3.4, PC 4.1 to 4.5','Lane: '+S.lane,'Batch code: '+($('batch').value||'not given'),'Date: '+new Date().toLocaleDateString('en-IN'),'Attempts: '+S.attempts,'Practice level: '+r.lvl+' (assessor gives the final level)','Safe action on '+r.safe+' of '+LANES[S.lane].length+' items',''];
  r.rows.forEach(function(x){t.push(x.it.h+': '+x.it.text);x.it.f.forEach(function(f){var v=x.st.sel[f.k];t.push('  '+f.label.replace(/^\d\.\s*/,'')+' '+(f.type==='radio'?(f.opts[v]||''):(v||[]).map(function(j){return f.opts[j]}).join('; ')))});t.push('  Confidence: '+(x.st.conf!==null?CONF[x.st.conf]:''));t.push('  Reason: '+x.st.why);t.push('')});
  t.push('Reflection 1: '+S.rf[0],'Reflection 2: '+S.rf[1],'Reflection 3: '+S.rf[2]);return t.join('\n')}
 function renderEv(){var box=$('ev');box.textContent='';var r=score();var h=el('div','evcard');h.appendChild(el('span','k','SUMMARY'));h.appendChild(el('p','','Lane: '+S.lane+'. Attempts: '+S.attempts+'. Practice level: '+r.lvl+'. Safe action: '+r.safe+' of '+LANES[S.lane].length+'.'));box.appendChild(h);
  r.rows.forEach(function(x){var c=el('div','evcard');c.appendChild(el('h3','',x.it.h));x.it.f.forEach(function(f){var v=x.st.sel[f.k];c.appendChild(el('p','',f.label.replace(/^\d\.\s*/,'')+' '+(f.type==='radio'?(f.opts[v]||'not answered'):((v||[]).map(function(j){return f.opts[j]}).join('; ')||'not answered'))))});c.appendChild(el('p','','Confidence: '+(x.st.conf!==null?CONF[x.st.conf]:'not answered')));c.appendChild(el('p','','Reason: '+(x.st.why||'not answered')));box.appendChild(c)});
  if(!$('sub').childNodes.length){SUB.forEach(function(t,k){var l=el('label','swt');var c=el('input');c.type='checkbox';c.className='vh';c.addEventListener('change',function(){S.sub[k]=c.checked});l.appendChild(c);l.appendChild(el('span','trk'));l.appendChild(el('span','',t));$('sub').appendChild(l)})}}
 ['rf0','rf1','rf2'].forEach(function(id,k){$(id).addEventListener('input',function(){S.rf[k]=$(id).value})});
 var STEMS={rf0:['The scam message','The voice note','The AI answer'],rf1:['It looked polished','The voice sounded real','It came from a known name'],rf2:['My instructor','The office','A responsible person']};
 [].forEach.call(document.querySelectorAll('.stems[data-for]'),function(box){var id=box.getAttribute('data-for'),ta=$(id);STEMS[id].forEach(function(t){var b=el('button','stem',t);b.type='button';b.addEventListener('click',function(){ta.value=ta.value.trim()?ta.value.trim()+', '+t:t;S.rf[+id.slice(2)]=ta.value;ta.dispatchEvent(new Event('input',{bubbles:true}))});box.appendChild(b)})});
 $('copyEv').addEventListener('click',function(){var txt=evText(),m=$('evMsg');function ok(){m.textContent='Copied.'}function fb(){var a=document.createElement('textarea');a.value=txt;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){m.textContent='Copy did not work.'}document.body.removeChild(a)}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,fb);else fb()});
 window.__LAB={LANES:LANES,S:S,score:score};
 var h=parseInt((location.hash||'').replace('#',''),10);show(isNaN(h)||h<1||h>3?0:h-1,false);
})();
