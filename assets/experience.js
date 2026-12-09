'use strict';
(()=>{
const V2='zhivotvorenie-experience-v2';
const $=id=>document.getElementById(id),make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const svg=(tag,attrs={},text)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;};
const date=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
let data={intentions:[],book:[],map:[5,5,5,5,5,5,5,5]};
try{const parsed=JSON.parse(localStorage.getItem(V2)||'{}');if(Array.isArray(parsed.intentions))data.intentions=parsed.intentions;if(Array.isArray(parsed.book))data.book=parsed.book;if(Array.isArray(parsed.map)&&[6,8].includes(parsed.map.length)){data.map=parsed.map.map(n=>Math.max(1,Math.min(10,Number(n)||5)));while(data.map.length<8)data.map.push(5);}}catch{}
function save(){try{localStorage.setItem(V2,JSON.stringify(data));renderTree();return true;}catch{return false;}}
function status(id,ok,good){$(id).textContent=ok?good:'Не удалось сохранить в браузере. Уменьши размер изображения или освободи место.';}
function download(name,content,type='text/plain'){const a=make('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);}
const branchData=[
 ['Любовь','Отношения с собой и Миром','Начни с доброго поступка к себе или уважительного разговора.','Любовь','#f0afaa',[115,122]],
 ['Дух','Смыслы и ценности','Вспомни, что для тебя важно, и выбери действие согласно ценностям.','Познание','#d6c7ef',[205,57]],
 ['Душа','Чувства и благодарность','Заметь своё состояние без оценки и запиши осознание.','Гармония','#f3d29c',[310,38]],
 ['Тело','Забота и отдых','Прислушайся к потребностям тела.','Гармония','#a4c8ae',[415,57]],
 ['Познание','Внимание и новый опыт','Дай себе возможность учиться и пересматривать решения.','Внимание','#96cadb',[505,122]],
 ['Созидание','Намерения и действия','Выбери один маленький шаг в направлении значимого намерения.','Творение','#e7bb77',[540,234]]
];
let branch=0;
function counts(){
 const old=typeof state!=='undefined'?state:{completed:[],entries:[]};
 const ds=old.completed||[],es=old.entries||[],its=data.intentions.flatMap(x=>x.steps||[]).filter(x=>x.done).length;
 return [
 ds.filter(i=>[1,5,12,13,14,21].includes(i)).length,
 ds.filter(i=>[4,10,11,17,20].includes(i)).length,
 ds.filter(i=>[3,6,7,14].includes(i)).length+es.length,
 ds.filter(i=>[2,9,19,20].includes(i)).length,
 ds.filter(i=>[8,10,11,16,18].includes(i)).length,
 its+ds.filter(i=>[15,16,18,21].includes(i)).length
 ];
}
function renderTree(){
 const list=counts();const old=typeof state!=='undefined'?state:{completed:[],entries:[]};
 const total=(old.completed||[]).length+(old.entries||[]).length+data.intentions.flatMap(x=>x.steps||[]).filter(x=>x.done).length;
 $('treePoints').textContent=total+' '+(total===1?'шаг':total>=2&&total<=4?'шага':'шагов');
 const lines=$('treeBranches'),leaves=$('treeLeaves');lines.replaceChildren();leaves.replaceChildren();
 const root=$('branches');root.replaceChildren();
 branchData.forEach((b,i)=>{
  const [name,sub,description,cat,color,point]=b,[x,y]=point,midX=310+(x-310)*.36,midY=235-(230-y)*.22;
  lines.append(svg('path',{d:`M310 ${i===5?300:255} Q ${midX} ${midY} ${x} ${y}`,fill:'none',stroke:i===branch?color:'#a48c61','stroke-width':i===branch?6:4,'stroke-linecap':'round',opacity:i===branch?'.94':'.7'}));
  for(let j=0;j<9;j++){const a=(j/9)*Math.PI*2,rad=24+(j%3)*11,lit=j<Math.min(9,1+list[i]);leaves.append(svg('circle',{cx:x+Math.cos(a)*rad,cy:y+Math.sin(a)*rad,r:lit?6.2:3.5,fill:lit?color:'#edf2df',opacity:lit?'.95':'.2',class:'tree-leaf'}));}
  const btt=make('button');btt.setAttribute('aria-pressed',String(branch===i));btt.append(make('strong',name),make('span',list[i]+' · '+sub));btt.onclick=()=>{branch=i;renderTree();};root.append(btt);
 });
 $('branchTitle').textContent=branchData[branch][0]+' · '+branchData[branch][1];$('branchText').textContent=branchData[branch][2];
}
window.addEventListener('zhivo-progress',renderTree);renderTree();
const messages=CATALOG.days.map(x=>({quote:x.thought,question:x.question}));
let msgIndex=Math.floor(Date.UTC(...date().split('-').map((v,i)=>i===1?Number(v)-1:Number(v)))/86400000)%messages.length;
function daily(){let m=messages[msgIndex];$('dailyDate').textContent=new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'});$('dailyQuote').textContent=m.quote;$('dailyQuestion').textContent=m.question;}
$('dailyNext').onclick=()=>{msgIndex=(msgIndex+1)%messages.length;daily();};
$('dailyNote').onclick=()=>{$('reflection').value=$('reflection').value||messages[msgIndex].question+'\n';location.hash='diary';$('reflection').focus();};daily();
const routes=[
 ['Любовь',['любов','отнош','семь','партн','границ','самооцен','принят','себ'],['Принятие себя','Взаимность','Границы']],
 ['Внимание',['вниман','фокус','дум','концентрац','разброс','отвлек'],['Здесь и Сейчас','Фокус дня']],
 ['Сила',['страх','сомнен','уверен','опор','трудн','уста','поддерж'],['Маленький шаг','Поддержка','Добрая внутренняя речь']],
 ['Творение',['цель','желан','намер','мечт','план','деньг','работ'],['Ясное намерение','План воплощения','Новое решение']],
 ['Гармония',['тревог','стресс','отдых','сон','спокой','благодар','гармон'],['Пауза','Дневник благодарности','Завершение дня']],
 ['Познание',['дух','душ','смысл','путь','ценност','позн'],['Мои ценности','Дух, Душа и Тело','ЖивоТворение']]
];
const topics=$('mentorTopics');for(const [topic] of routes){const b=make('button',topic);b.type='button';b.onclick=()=>{$('mentorQuestion').value=topic;recommend();};topics.append(b);}
function recommend(){const q=$('mentorQuestion').value.toLowerCase().trim(),res=$('mentorResult');res.replaceChildren(make('p','ПОДБОРКА ИЗ БИБЛИОТЕКИ','eyebrow'));if(!q){res.append(make('p','Напиши вопрос или выбери тему.'));return;}
 if(/суицид|покончить с собой|убить себя|самоубий|убить человека|не хочу жить|сильная боль|передоз|кровотеч/.test(q)){res.append(make('h3','Сейчас важнее безопасность'),make('p','Если тебе или другому человеку грозит опасность, обратись за срочной помощью в местную экстренную службу, к врачу или к человеку, которому доверяешь. Этот навигатор не может оказывать кризисную помощь.'));return;}
 const ranked=routes.map(r=>({r,score:r[1].reduce((n,w)=>n+(q.includes(w)?1:0),q===r[0].toLowerCase()?4:0)})).sort((a,b)=>b.score-a.score);
 let best=ranked[0].score?ranked[0].r:routes[5];res.append(make('h3','Начни с направления «'+best[0]+'»'),make('p','Можно прочитать эти карточки и выбрать одно небольшое действие. Не обязательно выполнять всё сразу.'));
 if(/болезн|исцел|лечен|диагноз|врач|лекарств|боль/.test(q))res.append(make('p','Для вопросов здоровья обращайся к квалифицированному медицинскому специалисту. Эти материалы предназначены только для размышления и поддержки.'));
 for(const name of best[2]){const c=CATALOG.library.find(x=>x.title===name);if(c){const art=make('article');art.append(make('h3',c.title),make('p',c.text));res.append(art);}}
 const link=make('a','Все духовные инструменты','btn subtle');link.href='#library';res.append(link);
}
$('mentorForm').onsubmit=e=>{e.preventDefault();recommend();};
const spheres=['Здоровье и забота о себе','Любовь и партнёрские отношения','Духовность','Самореализация и карьера','Финансы','Радость и отдых','Семья, друзья и окружение','Личностное развитие'];
const short=['Здоровье','Любовь','Духовность','Реализация','Финансы','Радость','Окружение','Развитие'];
const point=(i,v)=>[220+125*v*Math.cos(-Math.PI/2+i*Math.PI/4),190+125*v*Math.sin(-Math.PI/2+i*Math.PI/4)];
function radar(){const r=$('radarSvg');r.replaceChildren();for(let level=1;level<=5;level++){r.append(svg('polygon',{points:spheres.map((_,i)=>point(i,level/5).join(',')).join(' '),fill:'none',stroke:'#b3c1b4','stroke-width':'1'}));}
 for(let i=0;i<spheres.length;i++){let [x,y]=point(i,1),[lx,ly]=point(i,1.25);r.append(svg('line',{x1:220,y1:190,x2:x,y2:y,stroke:'#a8b8aa'}),svg('text',{x:lx,y:ly,'text-anchor':'middle','font-size':'12',fill:'#365347'},short[i]));}
 r.append(svg('polygon',{points:data.map.map((v,i)=>point(i,v/10).join(',')).join(' '),fill:'#39866b55',stroke:'#2e6d54','stroke-width':'3'}));
 for(let i=0;i<spheres.length;i++){let [x,y]=point(i,data.map[i]/10);r.append(svg('circle',{cx:x,cy:y,r:5,fill:'#a77942',stroke:'#fff','stroke-width':1.5}));}
 $('mapSummary').textContent='Твоя самооценка: '+data.map.map((n,i)=>short[i]+' '+n).join(' · ');
}
for(let i=0;i<spheres.length;i++){const wrap=make('div',undefined,'map-control'),label=make('label',spheres[i]),out=make('output',String(data.map[i])+' / 10'),slider=make('input');slider.type='range';slider.id='sphere'+i;slider.min=1;slider.max=10;slider.value=data.map[i];label.htmlFor=slider.id;slider.oninput=()=>{data.map[i]=Number(slider.value);out.textContent=slider.value+' / 10';radar();save();};wrap.append(label,out,slider);$('mapControls').append(wrap);}
radar();
$('mapSave').onclick=()=>{data.book.push({id:uid(),date:date(),type:'Карта Жизни',title:'Карта Жизни · '+date(),text:spheres.map((s,i)=>s+': '+data.map[i]+'/10').join('\n')});status('mapStatus',save(),'Снимок добавлен в Книгу Жизни.');renderBook();};
function fileData(f){return new Promise((resolve,reject)=>{const r=new FileReader;r.onload=()=>resolve(String(r.result));r.onerror=reject;r.readAsDataURL(f);});}
$('intentForm').onsubmit=async e=>{e.preventDefault();const title=$('intentTitle').value.trim(),steps=$('intentSteps').value.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,30).map(text=>({text,done:false}));if(!title||!steps.length){$('intentStatus').textContent='Добавь название и хотя бы один конкретный шаг.';return;}const f=$('intentImage').files[0];let image='';if(f){if(f.size>1048576||!['image/png','image/jpeg','image/webp'].includes(f.type)){$('intentStatus').textContent='Выбери PNG, JPEG или WebP до 1 МБ.';return;}try{image=await fileData(f);}catch{$('intentStatus').textContent='Не удалось прочитать изображение.';return;}}const x={id:uid(),title,why:$('intentWhy').value.trim(),steps,image};data.intentions.unshift(x);if(!save()){data.intentions.shift();status('intentStatus',false,'');return;}$('intentForm').reset();status('intentStatus',true,'Намерение сохранено.');renderIntentions();};
function renderIntentions(){const root=$('intentList');root.replaceChildren();if(!data.intentions.length){root.append(make('p','Пока намерений нет. Создай первое — короткое и конкретное.'));return;}for(const x of data.intentions){const c=make('article',undefined,'intent-card');if(/^data:image\/(png|jpeg|webp);base64,/.test(x.image||'')){const img=make('img');img.src=x.image;img.alt='Образ намерения';c.append(img);}c.append(make('h3',x.title));if(x.why)c.append(make('p',x.why));const count=x.steps.filter(s=>s.done).length,progress=make('progress');progress.max=x.steps.length;progress.value=count;c.append(make('p',count+' из '+x.steps.length+' шагов','note'),progress);for(const s of x.steps){const lab=make('label',undefined,'step'),check=make('input');check.type='checkbox';check.checked=s.done;check.onchange=()=>{s.done=check.checked;if(!save()){s.done=!check.checked;check.checked=s.done;status('intentStatus',false,'');}renderIntentions();};lab.append(check,make('span',s.text));c.append(lab);}const del=make('button','Удалить намерение','text-btn');del.onclick=()=>{if(!confirm('Удалить это намерение?'))return;data.intentions=data.intentions.filter(y=>y.id!==x.id);save();renderIntentions();};c.append(del);root.append(c);}}
renderIntentions();
const sceneNames={light:'Свет',space:'Космос',breath:'Дыхание',water:'Вода',nature:'Природа'};
let deadline=0,timer=null,ctx=null,volume=null,oscillators=[];
function stopSound(){if(ctx){try{for(const o of oscillators)o.stop();ctx.close();}catch{}ctx=null;volume=null;oscillators=[];}}
function startSound(){try{const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)throw Error();ctx=new AudioContext();volume=ctx.createGain();volume.gain.value=.025;volume.connect(ctx.destination);for(const f of [110,164.81,220]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;g.gain.value=.16;o.connect(g);g.connect(volume);o.start();oscillators.push(o);}ctx.resume().catch(()=>{$('medStatus').textContent='Звук недоступен — пауза продолжается в тишине.';stopSound();});}catch{$('medStatus').textContent='Звук недоступен — пауза продолжается в тишине.';stopSound();}}
function showTime(n){$('medTimer').textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
function endMed(finished){clearInterval(timer);timer=null;stopSound();$('medStart').disabled=false;$('medStop').disabled=true;$('medDuration').disabled=false;$('medHint').textContent=finished?'Пауза завершена':'Найди удобное положение';$('medStatus').textContent=finished?'Готово. Возвращайся к своему дню в удобном темпе.':'Пауза остановлена.';showTime(finished?0:Number($('medDuration').value));}
$('medScene').onchange=()=>{$('medScreen').className='med-screen scene-'+$('medScene').value;$('medSceneTitle').textContent=sceneNames[$('medScene').value];};
$('medDuration').onchange=()=>{if(!timer)showTime(Number($('medDuration').value));};
$('medSound').onchange=()=>{if(timer){stopSound();if($('medSound').checked)startSound();}};
$('medStart').onclick=()=>{if(timer)return;deadline=Date.now()+Number($('medDuration').value)*1000;$('medStart').disabled=true;$('medStop').disabled=false;$('medDuration').disabled=true;$('medHint').textContent='Дыши так, как тебе удобно';$('medStatus').textContent='Пауза началась.';if($('medSound').checked)startSound();timer=setInterval(()=>{const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));showTime(left);if(left===0)endMed(true);},250);};
$('medStop').onclick=()=>endMed(false);
$('medFullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('medScreen').requestFullscreen();}catch{$('medStatus').textContent='Полноэкранный режим недоступен в этом браузере.';}};
window.addEventListener('pagehide',stopSound);
$('bookDate').value=date();let editing=null;
function resetBook(){$('bookForm').reset();$('bookDate').value=date();editing=null;$('bookSave').textContent='Добавить главу';$('bookCancel').hidden=true;}
function renderBook(){const root=$('bookList');root.replaceChildren();$('bookCount').textContent=data.book.length+' записей';if(!data.book.length){root.append(make('p','Твоя история начинается с первой записи.'));return;}for(const x of [...data.book].sort((a,b)=>b.date.localeCompare(a.date))){const a=make('article',undefined,'timeline-item');a.append(make('p',x.date+' · '+x.type,'note'),make('h3',x.title),make('p',x.text));const edit=make('button','Редактировать','text-btn'),del=make('button','Удалить','text-btn');edit.onclick=()=>{editing=x.id;$('bookDate').value=x.date;$('bookType').value=x.type;$('bookTitle').value=x.title;$('bookText').value=x.text;$('bookSave').textContent='Сохранить изменения';$('bookCancel').hidden=false;$('bookTitle').focus();};del.onclick=()=>{if(confirm('Удалить эту главу?')){data.book=data.book.filter(b=>b.id!==x.id);if(editing===x.id)resetBook();save();renderBook();}};a.append(edit,del);root.append(a);}}
$('bookForm').onsubmit=e=>{e.preventDefault();const x={id:editing||uid(),date:$('bookDate').value,type:$('bookType').value,title:$('bookTitle').value.trim(),text:$('bookText').value.trim()};if(!x.title||!x.text){$('bookStatus').textContent='Добавь название и историю.';return;}const prior=data.book.slice();data.book=data.book.filter(b=>b.id!==x.id);data.book.push(x);if(!save()){data.book=prior;status('bookStatus',false,'');return;}resetBook();renderBook();status('bookStatus',true,'Глава сохранена.');};
$('bookCancel').onclick=resetBook;
$('bookExport').onclick=()=>download('Моя-Книга-Жизни.md','# Моя Книга Жизни\n\n'+[...data.book].sort((a,b)=>a.date.localeCompare(b.date)).map(x=>'## '+x.date+' · '+x.title+'\n'+x.type+'\n\n'+x.text).join('\n\n'));
renderBook();
})();
