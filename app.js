const $ = id => document.getElementById(id);
const sky = $('sky'), land = $('land'), flight = $('flight'), plane = $('plane'), drops = $('drops');
function polygon(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.closePath();
  ctx.fill();
}
function scenery() {
  let seed = 789;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const w = land.width = Math.ceil(sky.clientWidth / 2.5);
  const h = land.height = Math.ceil(sky.clientHeight / 2.5);
  const c = land.getContext('2d');
  const gradient = c.createLinearGradient(0,0,0,h*.61);
  gradient.addColorStop(0,'#141525'); gradient.addColorStop(.58,'#353871'); gradient.addColorStop(1,'#704b91');
  c.fillStyle=gradient; c.fillRect(0,0,w,h);
  for(let i=0;i<Math.max(75,w/4);i++){
    const x=Math.floor(random()*w), y=Math.floor(random()*h*.57);
    c.fillStyle=['#958dc2','#e5deff','#f8e5b7'][i%3];
    c.fillRect(x,y,1,1);
    if(i%12===0){c.fillRect(x-2,y,5,1);c.fillRect(x,y-2,1,5);c.fillStyle='#fff7d9';c.fillRect(x,y,1,1);}
  }
  const palettes=[['#233854','#334965','#2b415b'],['#214b5d','#376f73','#2e606b'],['#1c535e','#4b8c77','#327770'],['#164853','#589372','#286e67']];
  palettes.forEach(([base,light,mid], layer)=>{
    const baseline=h*(.65+layer*.095);
    const mountains=[];
    const spacing=Math.max(w/7,41);
    for(let x=-spacing;x<w+spacing;x+=spacing){
      const middle=Math.round(x+spacing*(.35+random()*.35));
      mountains.push([[Math.round(x),Math.round(baseline+random()*h*.025)],[middle,Math.round(baseline-h*(.04+random()*.095))]]);
    }
    polygon(c,base,[...mountains.flat(),[w,h],[0,h]]);
    mountains.forEach(([valley,peak],i)=>{
      const next=mountains[i+1]?.[0] || [w,h];
      const [x,y]=peak;
      const low=Math.min(h+8,y+h*(.125+layer*.027));
      polygon(c,mid,[valley,[x-9,y+8],peak,[x+8,y+7],next,[x+20,low],[x+10,low-9]]);
      polygon(c,light,[peak,[x-8,y+10],[x-12,y+22],[x-22,low-8],[x-13,low-12],[x-4,y+20],[x+3,y+18],[x+13,low-16],[x+9,y+19]]);
    });
  });
  for(let i=0;i<w*2.2;i++){
    const x=Math.floor(random()*w), y=Math.floor(h*(.865+random()*.14)+Math.sin(x*.04)*h*.045);
    c.fillStyle=['#143b48','#205858','#2c6d62','#407b68'][i%4];
    c.fillRect(x,y,2,4);c.fillRect(x-1,y+2,4,2);
  }
}
function drawPlane(t) {
  const c=plane.getContext('2d');
  c.clearRect(0,0,100,51);
  polygon(c,'#252039',[[8,5],[17,5],[23,11],[25,23],[87,23],[93,28],[93,37],[87,41],[51,41],[16,31],[7,31],[5,28],[5,10]]);
  polygon(c,'#865cb6',[[8,8],[16,8],[20,13],[22,25],[85,25],[90,29],[90,35],[85,38],[51,38],[17,28],[8,28]]);
  polygon(c,'#af8bd4',[[8,10],[16,10],[19,15],[20,24],[85,27],[88,30],[47,31],[17,26],[8,26]]);
  c.fillStyle='#ebc480';c.fillRect(11,15,7,2);c.fillRect(13,13,2,6);
  c.fillStyle='#2d2537';c.fillRect(34,20,18,7);c.fillRect(37,12,12,10);
  c.fillStyle='#d5a177';c.fillRect(41,14,8,9);c.fillRect(48,17,3,3);
  c.fillStyle='#222a40';c.fillRect(33,12,19,3);c.fillRect(37,7,10,5);c.fillRect(47,16,2,2);
  c.fillStyle='#66809d';c.fillRect(38,8,8,2);
  c.fillStyle='#f0be71';c.fillRect(39,23,10,3);c.fillRect(32,22,8,2);
  c.fillStyle='#2d2440';c.fillRect(57,9,29,7);c.fillRect(57,36,29,6);c.fillRect(60,13,4,27);c.fillRect(78,13,4,27);c.fillRect(83,38,3,8);
  c.fillStyle='#ac80cc';c.fillRect(59,10,25,3);c.fillRect(59,37,25,2);
  c.fillStyle='#d9b49a';c.fillRect(61,15,2,21);c.fillRect(79,15,2,21);
  c.fillStyle='#211c32';c.fillRect(80,43,9,7);c.fillStyle='#a291b0';c.fillRect(83,45,3,3);
  const blade=[8,16,24,13][Math.floor(t/45)%4];
  c.fillStyle='#d5c2e5';c.fillRect(94,32-Math.floor(blade/2),2,blade);
  c.fillStyle='#e1bd86';c.fillRect(91,30,6,4);
}
const active = [];
const colors=[['#267b83','#73ddd0'],['#765781','#d2a5e2'],['#95634d','#ffcd84']];
function parcel(x,y,age=0) {
  const b=document.createElement('button');
  b.className='drop';b.type='button';b.setAttribute('aria-label','打开感恩盲盒');
  const art=document.createElement('canvas');art.width=30;art.height=48;
  b.append(art);drops.append(b);
  const item={b, art, x, y, age, hue:colors[Math.floor(Math.random()*colors.length)], open:null};
  active.push(item);
  b.onclick=()=>{if(!$('note').open) openNote();};
}
function drawParcel(item) {
  const open=item.age>.55;
  if(item.open===open)return;
  item.open=open;
  const c=item.art.getContext('2d');c.clearRect(0,0,30,48);
  const [face, lid]=item.hue;
  if(open){
    polygon(c,'#574775',[[1,16],[1,10],[4,5],[9,2],[21,2],[26,5],[29,10],[29,16]]);
    polygon(c,'#bcafe8',[[3,14],[3,10],[8,5],[11,4],[21,4],[26,8],[27,14]]);
    polygon(c,'#fff0ff',[[10,14],[10,9],[13,4],[17,4],[20,9],[20,14]]);
    c.strokeStyle='#c0b9e3';c.beginPath();c.moveTo(4,16);c.lineTo(9,28);c.moveTo(25,16);c.lineTo(21,28);c.moveTo(14,16);c.lineTo(15,28);c.stroke();
  }
  polygon(c,'#192c41',[[4,31],[8,27],[23,27],[27,31],[27,43],[23,47],[7,47],[3,43],[3,32]]);
  polygon(c,face,[[5,33],[24,33],[24,43],[22,45],[7,45],[5,43]]);
  polygon(c,lid,[[7,29],[23,29],[25,32],[5,32]]);
  c.fillStyle='#fce4a0'; c.fillRect(11,35,7,2);c.fillRect(17,36,2,3);c.fillRect(14,39,4,2);c.fillRect(14,43,2,1);
}
scenery();window.addEventListener('resize',scenery);
for(let i=0;i<6;i++)parcel(sky.clientWidth*(.09+i*.155),sky.clientHeight*(.53+(.07*(i%3))),2+i*.3);
let elapsed=0,last=0,nextDrop=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function animate(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;elapsed+=dt;
  const w=sky.clientWidth,h=sky.clientHeight,pw=plane.clientWidth;
  const x=(w*.49+elapsed*(w+pw*2)/13)%(w+pw*2)-pw;
  const y=flight.offsetTop+Math.sin(elapsed*1.8)*7;
  flight.style.transform='translate('+Math.round(x)+'px,'+Math.round(y-flight.offsetTop)+'px)';
  drawPlane(now);
  const cargo=x+pw*.45;
  if(!reduced.matches && elapsed>=nextDrop && cargo>26 && cargo<w-26){
    parcel(cargo,y+pw*.38-53);nextDrop=elapsed+(w<600?.95:1.12);
  }
  for(let i=active.length-1;i>=0;i--){
    const item=active[i];
    if(!reduced.matches&&document.activeElement!==item.b){
      item.age+=dt;
      item.y+=dt*h*(item.age<.55?.22:.10);
    }
    drawParcel(item);
    item.b.style.transform='translate('+Math.round(item.x-29+Math.sin(item.age*2)*9)+'px,'+Math.round(item.y)+'px)';
    if(item.y>h+30){item.b.remove();active.splice(i,1);}
  }
  if(!reduced.matches)requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
reduced.addEventListener('change',()=>{if(!reduced.matches){last=performance.now();requestAnimationFrame(animate);}});
const note=$('note'), answer=$('answer'), save=$('save'), notice=$('notice'), history=$('history');
const dateFormat=new Intl.DateTimeFormat('zh-CN',{dateStyle:'long'});
let record, screenshot=false, busy=false, drawing=false;
const skyNote=document.querySelector('.sky-note');
const invitation=skyNote.textContent;
let usedLocally=[];
const drawKey='gratitude-valley-drawn-questions-v1';

function drawLocal(){
  try {
    const saved=JSON.parse(localStorage.getItem(drawKey) || '[]');
    if(Array.isArray(saved)) usedLocally=[...new Set([...usedLocally,...saved])];
  } catch { /* Maintain this page's draw history when browser storage is unavailable. */ }
  const remaining=prompts.filter(question=>!usedLocally.includes(question));
  if(!remaining.length) return null;
  const question=remaining[Math.floor(Math.random()*remaining.length)];
  usedLocally.push(question);
  try { localStorage.setItem(drawKey,JSON.stringify(usedLocally)); } catch { /* In-memory history remains available. */ }
  return question;
}

async function drawQuestion(){
  if(location.protocol==='file:') return drawLocal();
  const response=await fetch('/api/draw',{method:'POST'});
  if(response.status===401) return drawLocal();
  if(!response.ok) throw new Error('Draw failed');
  return (await response.json()).question;
}

async function openNote(){
  if(drawing || note.open) return;
  drawing=true;
  let question;
  try {
    question=await drawQuestion();
  } catch {
    skyNote.textContent='暂时抽不了，请再点一次盲盒。';
    return;
  } finally {
    drawing=false;
  }
  if(!question){
    skyNote.textContent='24 张纸条都抽完啦！';
    return;
  }
  skyNote.textContent=invitation;
  if(history.open) history.close();
  record={id:globalThis.crypto?.randomUUID?.() || String(Date.now())+'-'+Math.random(),question};
  screenshot=false;
  $('download').hidden=true; notice.replaceChildren(); answer.value='';
  $('prompt').textContent=record.question;
  ['answer','counter','written','date'].forEach(id=>$(id).hidden=['written','date'].includes(id));
  save.textContent='保存';syncAnswer();
  note.showModal();
}
function syncAnswer(){
  const chars=Array.from(answer.value);
  if(chars.length>200)answer.value=chars.slice(0,200).join('');
  $('counter').textContent=Array.from(answer.value).length+' / 200';
  save.disabled=!answer.value.trim();
}
answer.addEventListener('input',e=>{if(!e.isComposing)syncAnswer();});
answer.addEventListener('compositionend',syncAnswer);
$('again').onclick=()=>{if(!busy)note.close();};
note.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
function signIn(target){
  const link=document.createElement('a');link.href='/signin-with-chatgpt?return_to=%2F';link.target='_top';link.textContent='使用 ChatGPT 登录';
  if(location.protocol!=='file:')target.append(' ',link);
}
const localRecordsKey='gratitude-valley-saved-records-v1';
function readLocalRecords(){
  const rows=JSON.parse(localStorage.getItem(localRecordsKey) || '[]');
  if(!Array.isArray(rows)) throw new Error('Invalid local records');
  return rows;
}
function saveLocalRecord(entry){
  const rows=readLocalRecords().filter(row=>row.id!==entry.id);
  localStorage.setItem(localRecordsKey,JSON.stringify([entry,...rows]));
}
save.onclick=async()=>{
  if(busy)return;
  if(screenshot){
    screenshot=false;
    $('download').hidden=true;
    ['answer','counter'].forEach(id=>$(id).hidden=false);
    $('written').hidden=$('date').hidden=true;
    notice.textContent='';save.textContent='保存';syncAnswer();return;
  }
  syncAnswer();
  if(save.disabled)return;
  record.answer=answer.value.trim();
  record.created=new Date().toISOString();
  busy=true;save.disabled=$('again').disabled=true;
  let status='已保存至我的记录。';
  let login=false;
  try{
    if(location.protocol==='file:'){
      saveLocalRecord(record);
      status='已保存到此浏览器的「我的记录」。';
    }else{
      const response=await fetch('/api/records',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(record)});
      if(response.status===401)login=true;
      if(!response.ok)throw new Error('save');
    }
  }catch{
    status=login?'登录后可保存到账号。':(location.protocol==='file:'?'浏览器存储不可用，请下载截图留存。':'记录暂未保存到账号，可返回编辑后重试。');
  }finally{
    busy=false;save.disabled=$('again').disabled=false;
  }
  screenshot=true;
  $('download').hidden=false;
  ['answer','counter'].forEach(id=>$(id).hidden=true);
  $('written').textContent=record.answer;$('written').hidden=false;
  $('date').textContent=dateFormat.format(new Date(record.created));$('date').hidden=false;
  note.scrollTop=0;save.textContent='返回编辑';
  notice.textContent=status+' 现在可以用手机或电脑截图。';
  if(login) signIn(notice);
};
$('journal').onclick=async()=>{
  history.showModal();const list=$('records');list.textContent='正在读取记录…';
  try{
    let records;
    if(location.protocol==='file:'){
      records=readLocalRecords();
    }else{
      const response=await fetch('/api/records');
      if(response.status===401){list.textContent='登录后可以查看自己的记录。';signIn(list);return;}
      if(!response.ok)throw new Error('load');
      records=await response.json();
    }
    list.replaceChildren();
    for(const row of records){
      const card=document.createElement('article'), question=document.createElement('strong'), body=document.createElement('p'), time=document.createElement('time');
      question.textContent=row.question;body.textContent=row.answer;time.textContent=dateFormat.format(new Date(row.created));
      card.append(question,body,time);list.append(card);
    }
    if(!records.length)list.textContent='还没有保存的纸条。';
  }catch{list.textContent='暂时无法读取记录，请稍后重试。';}
};
$('closeHistory').onclick=()=>history.close();

$('download').onclick=async()=>{
  if(!screenshot || !note.open) return;
  const entry={...record};
  const button=$('download');
  button.disabled=true;
  try {
    await document.fonts?.ready;
    const canvas=document.createElement('canvas');
    const width=760, scale=2, paperX=86, paperWidth=width-paperX*2;
    canvas.width=width*scale;
    const ctx=canvas.getContext('2d');
    const family=getComputedStyle(answer).fontFamily;
    const wrap=(text,font)=>{
      ctx.font=font;
      return text.split('\n').flatMap(paragraph=>{
        const output=[];
        let line='';
        for(const character of paragraph){
          if(line && ctx.measureText(line+character).width>paperWidth-82){
            output.push(line);
            line='';
          }
          line+=character;
        }
        return [...output,line];
      });
    };
    const promptFont='700 23px '+family, answerFont='24px '+family;
    const question=wrap(entry.question,promptFont), lines=wrap(entry.answer,answerFont);
    const paperHeight=182+question.length*36+lines.length*37;
    const height=paperHeight+142;
    canvas.height=height*scale;
    ctx.scale(scale,scale);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(land,0,0,width,height);
    ctx.fillStyle='#110e25a0';
    ctx.fillRect(0,0,width,height);
    ctx.fillStyle='#47291e';
    ctx.fillRect(44,45,width-88,height-90);
    ctx.fillStyle='#a66b46';
    ctx.fillRect(50,51,width-100,height-102);
    ctx.fillStyle='#895334';
    for(let y=55;y<height-55;y+=32)ctx.fillRect(54,y,width-108,26);
    const top=69, edge=top+paperHeight, right=paperX+paperWidth;
    const outline=[[paperX,top+2],[190,top],[265,top+3],[390,top],[520,top+2],[right,top],[right,edge-12],[right-31,edge-3],[right-95,edge-8],[right-136,edge],[right-252,edge-8],[paperX+180,edge-1],[paperX+128,edge-7],[paperX+44,edge],[paperX,edge-7]];
    polygon(ctx,'#4b2b20',outline.map(([x,y])=>[x+4,y+6]));
    polygon(ctx,'#fff3c4',outline);
    for(const x of [paperX+50,right-68]){
      ctx.fillStyle='#344e5b';ctx.fillRect(x,top-6,18,18);
      ctx.fillStyle='#96b1b7';ctx.fillRect(x+4,top-3,10,10);
    }
    ctx.fillStyle='#432d27';
    ctx.textAlign='center';ctx.font='900 33px '+family;
    ctx.fillText($('noteTitle').textContent,width/2,top+65);
    ctx.textAlign='left';ctx.font=promptFont;
    let y=top+111;
    for(const line of question){ctx.fillText(line,paperX+41,y);y+=36;}
    ctx.strokeStyle='#a28355';ctx.setLineDash([4,4]);
    ctx.beginPath();ctx.moveTo(paperX+41,y-9);ctx.lineTo(right-41,y-9);ctx.stroke();
    ctx.font=answerFont;
    y+=24;
    for(const line of lines){ctx.fillText(line,paperX+41,y);y+=37;}
    ctx.font='17px '+family;ctx.fillStyle='#785641';
    ctx.fillText(dateFormat.format(new Date(entry.created)),paperX+41,y+2);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob) throw new Error('PNG unavailable');
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;link.download='gratitude-'+entry.created.slice(0,10)+'.png';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  } catch {
    if(note.open && screenshot && record.id===entry.id) {
      notice.append(' 图片生成失败，请再试一次。');
    }
  } finally {
    button.disabled=false;
  }
};
