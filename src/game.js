(() => {
'use strict';
const $=id=>document.getElementById(id);
const canvas=$('scene'),ctx=canvas.getContext('2d',{alpha:false});
Art.use(ctx);
const {round,sin,cos,abs,min,max}=Math;
const clamp=(n,a,b)=>min(b,max(a,n));
const num=n=>String(n).padStart(2,'0');
const snd=name=>Sounds.play(name);
const levels=[
 {name:'勇敢一跃',hint:'按住向右键，跑到草地边缘时跳起来，继续向右走进木门。星星可以选收。',gap:104,stars:[[194,-55],[240,-76],[286,-55]],sign:139},
 {name:'垫高一点',hint:'向右推木箱，让它紧靠高台。跳上木箱，再从箱顶往上跳。',cliff:274,door:364,box:161,stars:[[126,-34],[246,-56],[323,-104]]},
 {name:'借朵云吧',hint:'把带着六个点的小云拖到山谷中间，或者点它一下（E 键），再分两次跳过去。',gap:222,cloud:true,stars:[[143,-57],[240,-24],[337,-61]]},
 {name:'反其道行',hint:'右边太远了。跟着路牌，试试一直往左走出画面。',gap:176,sign:114,stars:[[26,-24],[456,-25],[352,-37]],start:72,door:393},
 {name:'再跳一次',hint:'这一关有二段跳！向右跳到最高点时，松开跳跃键，再按一次。',gap:224,double:true,stars:[[168,-67],[240,-114],[312,-85]],start:67},
 {name:'有点分量',hint:'踩上红色按钮，门就会打开。想让它一直开着，可以推个木箱来帮忙。',box:156,pad:292,stars:[[135,-59],[223,-20],[350,-57]]},
 {name:'别跑呀',hint:'门一靠近就会逃跑。点一下长了脚的木门（E 键），让它停下来。',feet:true,door:372,stars:[[146,-38],[248,-65],[304,-34]]},
 {name:'箭头的秘密',hint:'路牌上有东西在闪。点一下路牌（E 键）或从上面踩过去，找出藏起来的钥匙。',sign:135,secret:true,gap:103,stars:[[150,-38],[242,-72],[329,-29]]},
 {name:'脚踏实地',hint:'跳起来会惊走藏在脚下的石板。留在地面，一直按着向右就行。',gap:234,bridge:true,stars:[[170,-20],[240,-20],[310,-20]]},
 {name:'借我一横',hint:'把标题里的「一」拖到山谷中间，或直接点它（E 键）。站上去，跳起来拿钥匙！',gap:222,cloud:true,key:true,stars:[[126,-56],[240,-92],[360,-56]]}
];
Chapters[1]={name:'初入山谷',levels:levels.slice()};
// Lightweight index for the chapter selector. The hosted edition requests each
// new set of four chapters on first play. The downloadable file includes them all.
const packs=[
 ['coast','潮汐石滩','贝壳沙湾','螃蟹渡口','灯塔港湾'],
 ['music','琴键小径','鼓点峡谷','八音工坊','双人舞台'],
 ['forge','磁力工坊','宝石矿洞','星轨列车','齿轮钟楼'],
 ['forest','白兔菜园','蜜蜂花田','竹林小径','蘑菇乐园'],
 ['galaxy','星座织网','月球漫步','行星轨道','心愿星河']
];
const chapterNames=[null];
function installChapter(n){
 const part=Chapters[n];
 if(part?.levels.length!==10)throw Error('Missing chapter '+n);
 chapterNames[n]=part.name;
 levels.splice((n-1)*10,10,...part.levels)
}
for(let n=1;n<=10;n++)installChapter(n);
for(const pack of packs){
 for(const title of pack.slice(1)){
   const n=chapterNames.length;
   chapterNames.push(title);
   if(Chapters[n])installChapter(n);
   else for(let j=0;j<10;j++)levels.push({name:title})
 }
}
function requestChapter(i){
 const packIndex=Math.floor((i-100)/40);
 const pack=packs[packIndex];
 stopLoop();release();mode='loading';Sounds.rest();
 $('shade').hidden=false;$('close').hidden=true;
 $('dialogTitle').textContent='正在加载';
 const content=$('content');
 content.replaceChildren(chapterNames[Math.floor(i/10)+1]);
 fitDialog();
 const script=document.createElement('script');
 function failure(){
   script.remove();
   $('dialogTitle').textContent='加载失败';
   const actions=document.createElement('div');
   actions.className='actions';
   actions.append(action('返回选关',()=>popup('levels',Math.floor(i/10)+1)),action('再试一次',()=>requestChapter(i),true));
   content.replaceChildren(actions);fitDialog()
 }
 script.src=pack[0]+'.js';
 script.onload=()=>{
   try{
     for(let j=0;j<4;j++)installChapter(11+4*packIndex+j)
   }catch{failure();return}
   start(i)
 };
 script.onerror=failure;
 document.head.append(script)
}
const themes=[0,0,4,1,3,0,1,2,3,0,4];
let chapter,chapterNo;
function world(){return {stage,game,p,ctx,t,sx,F,index,burst,snd}}
function targets(){return chapter.targets?.(world())||[]}
const storage='sprout-quest-v1';
let save={level:0,best:[],sound:true};
try{
 const data=JSON.parse(localStorage.getItem(storage));
 if(data && levels[data.level] && Array.isArray(data.best))save=data;
}catch{}
function store(){try{localStorage.setItem(storage,JSON.stringify(save))}catch{}}
function volume(){
 Sounds.setEnabled(save.sound);
 $('sound').classList.toggle('off',!save.sound);
 $('sound').setAttribute('aria-pressed',String(save.sound));
}
volume();
let W,H,G,F,X,bg,land,stage,index,p,game,mode='',t=0,fx=[],drag=null,queued=0,dialogReturn;
let keys=new Set(),inputs=new Map(),tapTime=0,tapDirection=0;
function held(act){
 if(keys.has(act))return true;
 for(const input of inputs.values())if(input===act)return true;
 return false
}
function release(){
 if(drag&&!game.cloud.ready)game.cloud={x:169,y:-80,ready:false};
 keys.clear();inputs.clear();queued=0;tapTime=0;drag=null;
 for(let a of ['left','right','jump'])$(a).classList.remove('pressing')
}
function pressState(){
 for(let a of ['left','right','jump'])$(a).classList.toggle('pressing',held(a))
}
// Safari can magnify or pan the visual viewport without resizing the layout viewport.
// Keep one screen of game content in view, including its controls and dialogs.
const app=$('app'),viewport=window.visualViewport;
let viewWidth=0,viewHeight=0,pendingFit=0;
function fitDialog(){
 if(!mode)return;
 const panel=$('panel');
 const fit=min(1,(viewHeight-32)/panel.offsetHeight,(viewWidth-12)/panel.offsetWidth);
 panel.style.setProperty('--panel-fit',String(max(.1,fit)))
}
function fitViewport(){
 pendingFit=0;
 const scale=viewport?.scale||1;
 const width=round((viewport?.width||innerWidth)*scale);
 const height=round((viewport?.height||innerHeight)*scale);
 if(!width||!height)return;
 const x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0;
 app.style.transform=`translate(${x}px,${y}px) scale(${1/scale})`;
 if(width===viewWidth&&height===viewHeight)return;
 viewWidth=width;viewHeight=height;
 app.style.width=width+'px';app.style.height=height+'px';
 if(stage){setupScreen();draw()}
 fitDialog()
}
function queueFit(){
 if(!pendingFit)pendingFit=requestAnimationFrame(fitViewport)
}
function setupScreen(){
 const ratio=viewWidth/viewHeight;
 const minH=chapterNo>1?(stage.numberTap?378:stage.tall||stage.double?342:306):stage.double?304:stage.cliff?274:stage.key?256:224;
 W=round(clamp(320*ratio,332,480));H=max(minH,round(W/ratio));
 // Keep a wide view on ultrawide displays, extending the scenery at either side.
 if(W===480 && ratio>480/minH) W=round(ratio*minH);
 F=min(1,W/480);X=round((W-480*F)/2);
 G=round(H*(ratio<.8?.6:.655));
 if(stage.cliff&&chapterNo===1)G=round(H*(ratio<.8?.6:.71));
 if((stage.double||stage.tall)&&H<350)G=round(H*.705);
 canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;
 bg=Art.sky(W,H,G,index,game.phase);
 if(chapterNo>1)Scenery.paint(bg.getContext('2d'),W,H,G,chapterNo,index+1,game.phase);
 document.body.classList.toggle("night",game.phase===3);
 const dep=round(clamp((H-G)*.74,50,96));
 land=Art.layer(W,H,()=>{
   if(stage.cliff){
     Art.island(-10,sx(stage.cliff)+3,G,dep);
     Art.island(sx(stage.cliff),W+12,G-80,dep+80)
   } else if(stage.gap){
     Art.island(-10,sx(game.l),G,dep);
     Art.island(sx(game.r),W+10,G,dep)
   }else Art.island(-10,W+10,G,dep)
 });
}
const sx=x=>round(X+x*F);
function start(i){
 if(!Chapters[Math.floor(i/10)+1]){requestChapter(i);return}
 stopLoop();release();mode='';$('shade').hidden=true;
 chapterNo=Math.floor(i/10)+1;chapter=Chapters[levels[i].source||chapterNo];
 index=i;stage=levels[i];save.level=i;store();
 $('num').textContent='第 '+num(i+1)+' 关';
 $('name').textContent=stage.name;
 if(stage.titleTap){
   $('name').replaceChildren(...Array.from(stage.name,(ch,j)=>{
     let el=document.createElement('span');el.className='riddle';el.textContent=ch;
     el.onpointerdown=e=>{e.preventDefault();if(!mode&&!game.leaving&&!p.dead)chapter.title(world(),j)};
     return el
   }))
 }
 if(stage.key){
   $('name').innerHTML='借我<span id="stroke">一</span>横';
   $('stroke').onpointerdown=e=>{
     if(game.cloud.ready||mode||game.leaving||drag)return;
     const {x,y}=point(e);
     drag={id:e.pointerId,x,y};game.cloud={x,y,ready:false};
     canvas.setPointerCapture(e.pointerId)
   }
 }
 game={
   phase:stage.phase??[0,0,0,1,1,2,2,3,3,4][index]??themes[chapterNo]??[0,4,1,2,3][Math.floor(index/2)%5],
   platforms:(stage.platforms||[]).map(row=>row.slice()),
   l:240-(stage.gap||0)/2,r:240+(stage.gap||0)/2,
   cloud:{x:169,y:-80,ready:false},box:stage.box,stars:stage.stars.map(([x,y])=>({x,y,got:false})),
   door:stage.door||402,dy:stage.dy??(stage.cliff?-80:0),stopped:false,key:stage.key?{x:240,y:-68}:null,
   hasKey:false,locked:!!(stage.locked||stage.pad||stage.key||stage.secret),on:false,bridge:0,leaving:0,warp:0
 };
 fx=[];resetHero();chapter.init?.(world());setupScreen();draw();
 app.classList.remove('asleep');Sounds.resume();wake()
}
function resetHero(){
 p={x:stage.start||78,y:0,vx:0,vy:0,face:1,ground:true,coyote:.1,second:false,dead:0};
 queued=0; game.bridge=0
}
function burst(x,y,n,palette=['#fff5ae','#ffcb31','#fff']){
 for(let i=0;i<n;i++){
   let a=Math.random()*Math.PI*2,v=18+Math.random()*65;
   fx.push({x,y,vx:cos(a)*v,vy:sin(a)*v-16,life:.22+Math.random()*.35,color:palette[i%palette.length]});
 }
}
function dust(){burst(p.x,p.y-2,5,['#f8f3bd','#cdf67f','#fff9cc'])}
function victory(){
 let count=game.stars.filter(s=>s.got).length;
 save.best[index]=max(count,save.best[index]||0);store();
 popup('win')
}
function hop(){
 let extra=!p.ground&&p.coyote<=0;
 if(extra&&(!stage.double||!p.second))return;
 if(!extra){dust();p.second=true}else{burst(p.x,p.y,11);p.second=false}
 p.vy=-302;p.ground=false;p.coyote=0;queued=0;snd(extra?'bounce':'jump')
}
function floorAt(x){
 if(stage.cliff)return x>=stage.cliff-8?-80:0;
 if(!stage.gap||x<=game.l+6||x>=game.r-6)return 0;
 if(stage.bridge&&game.bridge>0&&x<game.l+game.bridge+16)return 0;
 return null
}
function platformTop(x,feet=p.y){
 let top=null;
 for(const [cx,y,w] of game.platforms){
   if(abs(x-cx)<=w/2+5 && feet<=y+.1 && (top===null||y<top))top=y
 }
 if(top!==null)return top;
 if(stage.box&&abs(x-game.box)<24)return -35;
 if(stage.cloud&&game.cloud.ready&&abs(x-game.cloud.x)<30)return game.cloud.y-8;
 return floorAt(x)
}
function findKey(){
 if(!game.hasKey&&!game.key){
   game.key={x:stage.sign,y:-33};
   burst(stage.sign,-31,11);snd('switch')
 }
}
function interact(id){
 if(mode||p.dead||game.leaving)return;
 if(chapter.tap){
   const target=id===undefined?targets()[0]?.id:id;
   if(target!==undefined)chapter.tap(world(),target);
   return
 }
 if(stage.cloud){
   if(!game.cloud.ready){
     game.cloud={x:240,y:0,ready:true};burst(240,0,14,['#fff','#cef3ff']);snd('switch')
   }
 }else if(stage.feet&&!game.stopped){
   game.stopped=true;burst(game.door,-6,12);snd('switch')
 }else if(stage.secret)findKey()
}
function update(dt){
 t+=dt;
 for(let i=fx.length-1;i>=0;i--){
   let a=fx[i];a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=175*dt;
   if(a.life<=0)fx.splice(i,1)
 }
 if(game.leaving){
   game.leaving+=dt;p.x+=(game.door-p.x)*dt*12;
   if(game.leaving>.68)victory();
   return
 }
 if(p.dead){
   p.dead+=dt;
   if(p.dead>.46){resetHero();chapter.reset?.(world())}
   return
 }
 game.warp-=dt;
 let move=(held('right')?1:0)-(held('left')?1:0);
 if(!move&&tapTime>0)move=tapDirection;
 tapTime-=dt;
 if(move)p.face=move;
 p.vx=move*174;
 if(queued>0){hop();queued-=dt}
 if(stage.bridge){
   if(p.y===0&&p.ground&&p.x>game.l-32)game.bridge=clamp(p.x-game.l+31,0,stage.gap);
   else game.bridge=0
 }
 let next=p.x+p.vx*dt;
 if(stage.box&&p.y>-34.9){
   if(p.x<game.box&&next>game.box-29){
     if(p.ground)game.box=min(stage.cliff?stage.cliff-18:456,next+29);
     next=game.box-29
   }else if(p.x>game.box&&next<game.box+29){
     if(p.ground)game.box=max(22,next-29);next=game.box+29
   }
 }
 if(stage.cliff&&p.y>-80)next=min(stage.cliff-10,next);
 if(index===3){
   if(next<-5||next>485){
     next=next<0?484:-4;game.warp=.4;snd('warp');burst(next, -10,10)
   }
 }else next=clamp(next,14,466);
 p.x=next;
 let old=p.y;p.vy+=720*dt;p.y+=p.vy*dt;
 let surface=platformTop(p.x,old);
 if(stage.box&&surface===-35&&old>-34.9)surface=floorAt(p.x);
 if(stage.cloud&&surface===-8&&old>-7.9)surface=floorAt(p.x);
 if(surface!==null && p.vy>=0 && old<=surface+.1 && p.y>=surface){
   if(!p.ground&&p.vy>100){dust();snd('land')}
   p.y=surface;p.ground=true;p.vy=0;p.coyote=.105;p.second=false
 }else{p.ground=false;p.coyote-=dt}
 if(p.y>min(H-G+28,138)){
   p.dead=.001;snd('fall');return
 }
 chapter.tick?.(world(),dt);
 if(stage.pad){
   const down=abs(game.box-stage.pad)<=26||(abs(p.x-stage.pad)<20&&p.ground&&p.y===0);
   if(down!==game.on){
     game.locked=!down;game.on=down;snd('switch');burst(stage.pad,-3,7)
   }
 }
 if(stage.feet&&!game.stopped){
   if(abs(game.door-p.x)<85){
     game.door+=Math.sign(game.door-p.x)*216*dt;
     if(game.door>449||game.door<31){
       burst(game.door,-16,9);game.door=game.door>449?42:438;snd('warp')
     }
   }
 }
 if(stage.secret&&abs(p.x-stage.sign)<19&&p.vy>0&&p.y<0&&p.y>-31)findKey();
 if(game.key&&abs(p.x-game.key.x)<24&&abs(p.y-16-game.key.y)<27){
   burst(game.key.x,game.key.y,14);game.key=null;game.locked=false;game.hasKey=true;snd('unlock')
 }
 for(let s of game.stars){
   if(!s.got&&abs(p.x-s.x)<20&&abs(p.y-16-s.y)<24){
     s.got=true;burst(s.x,s.y,10);snd('coin')
   }
 }
 if(!game.locked&&(!stage.feet||game.stopped)&&abs(p.x-game.door)<14&&p.ground&&abs(p.y-game.dy)<3){
   game.leaving=.001;release();burst(game.door,game.dy-22,24);snd('win')
 }
}
function draw(){
 const nearTitle=p.y+G-40<H*.22&&abs(p.x-240)<100;
 $('name').parentNode.classList.toggle('faded',nearTitle&&!drag);
 ctx.drawImage(bg,0,0);
 if(game.phase!==3)for(let i=0;i<4;i++){
   const x=round(((t*3+W*.62+40)%(W+80))-40);
   Art.bird(x+[0,12,24,16][i],round(G*.36)+[3,-3,0,6][i],t*4+i*.53)
 }
 for(let i=0;i<23;i++){
   let x=round((W+i*199+sin(i+t*.77)*8)%W), y=round((i*77+t*4)%(H+16))-8;
   if(sin(t*2+i)>.44)Art.rect(x,y,2,1,'#fffce693')
 }
 if(game.phase===3)for(let i=0;i<18;i++){
   let v=sin(i*8.6+t);if(v>.63)Art.sparkle((131*i)%W,round((53*i)%(G*.7)),1)
 }
 if(chapterNo>1)Scenery.animate(ctx,W,H,G,chapterNo,index+1,game.phase,t);
 ctx.drawImage(land,0,0);
 ctx.save();ctx.translate(0,G);
 let px=sx(p.x),py=round(p.y),door=sx(game.door),dy=game.dy;
 for(const [center,y,w,custom] of game.platforms){
   if(custom)continue;
   const x=sx(center-w/2),width=sx(center+w/2)-x;
   Art.box(x,y-1,width,14,2,'#392639');
   Art.box(x+2,y+1,width-4,11,1,'#935043');
   Art.rect(x+3,y+2,width-6,7,'#c77441');
   for(let f=6;f<width-5;f+=10){
     Art.rect(x+f,y+5,4,2,'#ffb360');Art.rect(x+f-3,y+8,2,2,'#85403a')
   }
   Art.rect(x+1,y,width-2,4,'#6da729');Art.rect(x+2,y,width-4,2,'#c9ef49');
 }
 if(chapter.draw){ctx.save();chapter.draw(world());ctx.restore()}
 if(chapterNo===1&&!stage.cliff&&!stage.feet){
   const x=sx(322+sin(t*1.4)*10), y=round(-17+cos(t*2)*4+sin(t*4)*2);
   let b=round(2+sin(t*15));
   if(game.phase===3)Art.sparkle(x,y,b);
   else{
     Art.rect(x,y-1,1,3,'#624156');
     for(let side of [1,-1]){
       Art.rect(x+side*b,y-2,1,3,'#ac4763');
       Art.rect(x+(side>0?1:-b),y-2,b,2,'#ff7c84');
       Art.rect(x+side,y,1,1,'#ffcb58');
     }
   }
 }
 if(stage.bridge){
   for(let i=0;i<game.bridge;i+=21){
     const a=sx(game.l+i),w=sx(game.l+i+21)-a;
     Art.box(a,-1,w,10,1,'#35415a');Art.box(a+1,0,w-2,7,1,'#878a9e');Art.rect(a+1,0,w-2,2,'#d8e0e6')
   }
 }
 if(stage.sign){
   Art.sign(sx(stage.sign),0,index===3?-1:1);
   if(stage.secret&&!game.key&&!game.hasKey)Art.sparkle(sx(stage.sign)+10,-22,round(2+1.4*sin(t*4)))
 }
 if(stage.cloud){
   let a=game.cloud;
   if(!a.ready){
     for(let j=-25;j<26;j+=7)Art.rect(sx(240)+j,-9,4,2,'#fffdeaab')
   }
   if(stage.key){
     $('stroke').classList.toggle('used',!!drag||a.ready);
     if(a.ready||drag){
       const bx=sx(a.x)-28,by=round(a.y)-8;
       Art.box(bx,by,57,10,1,'#2c2638');
       Art.rect(bx+2,by+2,53,6,'#ee8e22');
       Art.rect(bx+2,by+2,53,4,'#ffdf46');
       Art.rect(bx+3,by+2,51,1,'#fffdda');
       Art.sparkle(bx+8,by-1,round(1.6+sin(t*5)));
     }
   }else Art.raft(sx(a.x),a.y+(a.ready||drag?0:sin(t*2)*2),a.ready)
 }
 if(stage.pad)Art.pad(sx(stage.pad),0,game.on);
 if(stage.box){
   ctx.save();ctx.translate(sx(game.box),0);ctx.scale(F,1);Art.crate(0,0);ctx.restore()
 }
 let opened=game.leaving>0;
 Art.door(door,dy,t,opened,game.locked,stage.feet&&!game.stopped);
 if(!opened&&!game.locked&&(!stage.cliff||G>178)&&!(stage.numberTap&&dy<-50)){
   let y=dy-69+round(sin(t*3)*2)-(stage.feet&&!game.stopped?5:0);
   for(let i=-6;i<=6;i++){
     Art.rect(door+i,y-floorAbs(i),1,6,'#462838');
     if(abs(i)<5)Art.rect(door+i,y-floorAbs(i)+1,1,3,'#ffda34')
   }
 }
 if(game.key)Art.key(sx(game.key.x),game.key.y+round(sin(t*3)*2));
 for(let i=0;i<3;i++){
   let s=game.stars[i];if(s.got)continue;
   let x=sx(s.x),y=s.y+round(sin(t*2.6+i)*2);
   Art.star(x,y);
   let r=round(1.45+1.3*sin(t*3+i*3));
   Art.sparkle(x+10,y-8,r);
   if(r<2)Art.sparkle(x-10,y+6,2-r)
 }
 let fy=platformTop(p.x);
 if(fy!==null&&p.y<=fy+.01)Art.oval(px,fy+1,max(4,round(13+(p.y-fy)/10)),2,'#44382f60');
 if(game.leaving<.5){
   ctx.save();
   if(game.leaving){
     let k=max(0,1-game.leaving*2);
     ctx.translate(px,py-14);ctx.scale(k,k);ctx.translate(-px,-py+14)
   }
   Art.hero(px,py,p.face,t,abs(p.vx)>0,!p.ground,!!p.dead);ctx.restore()
 }
 for(let a of fx)Art.rect(sx(a.x),a.y,a.life<.15?1:2,a.life<.15?1:2,a.color);
 ctx.restore()
}
function floorAbs(i){return Math.floor(abs(i)*.8)}
function starRow(n,large=false){
 let row=Art.layer(large?72:60,large?26:18,()=>{
   for(let i=0;i<3;i++)Art.star((large?12:10)*(1+2*i),large?(i===1?9:17):8,i>=n)
 });
 return row
}
function action(txt,fn,primary=false){
 const a=document.createElement('button');a.textContent=txt;
 if(primary)a.className='primary';
 a.onclick=()=>{snd('click');fn()};return a
}
function dismiss(){
 if(mode==='win'||mode==='loading')return;
 if(!stage){start(0);return}
 if(game.leaving){popup('win');return}
 mode='';$('shade').hidden=true;release();Sounds.resume();wake();dialogReturn?.focus({preventScroll:true})
}
let page=1;
const totalStars=()=>save.best.slice(0,levels.length).reduce((s,x)=>s+(x||0),0);
function drawPicker(n){
 page=clamp(n,1,Math.ceil(levels.length/10));
 const first=(page-1)*10;
 const part=levels.slice(first,first+10);
 const content=$('content');content.replaceChildren();
 $('dialogTitle').textContent=chapterNames[page];
 const nav=document.createElement('div');nav.id='chapters';
 const prev=action('上一章',()=>drawPicker(page-1)),next=action('下一章',()=>drawPicker(page+1));
 prev.disabled=page===1;next.disabled=first+10>=levels.length;
 const picker=document.createElement('label');
 picker.className='chapter-picker';
 picker.textContent='第 '+num(page)+' 章';
 const position=document.createElement('select');
 position.setAttribute('aria-label','跳转章节');position.id='chapterChoice';
 for(let j=1;j<chapterNames.length;j++){
   position.add(new Option('第 '+num(j)+' 章 · '+chapterNames[j],j,false,j===page))
 }
 position.onchange=()=>{snd('click');drawPicker(+position.value);$('chapterChoice').focus({preventScroll:true})};
 picker.append(position);
 nav.append(prev,picker,next);
 const grid=document.createElement('div');grid.id='levels';
 part.forEach((level,j)=>{
   const i=first+j;
   const unlocked=i===0||save.best[i-1]!=null;
   const b=action(num(i+1),()=>start(i),i===index);
   b.title='第 '+(i+1)+' 关 · '+level.name;
   b.setAttribute('aria-label',b.title+(unlocked?'':'，尚未解锁'));
   b.disabled=!unlocked;
   if(!unlocked)b.insertAdjacentHTML('beforeend','<svg viewBox="0 0 16 18"><path fill-rule="evenodd" d="M2 7V3H4V1H12V3H14V7H16V17H0V7ZM5 7H11V4H5ZM7 10V14H9V10Z"/></svg>');
   else b.append(starRow(save.best[i]||0));
   grid.append(b)
 });
 const footer=document.createElement('div');footer.className='progress';
 const total=document.createElement('div');total.className='total';
 total.append(Art.layer(17,17,()=>Art.star(8,8)),totalStars()+' / '+levels.length*3);
 const nextLevel=levels.findIndex((level,j)=>save.best[j]==null);
 const i=nextLevel<0?levels.findIndex((level,j)=>save.best[j]<3):nextLevel;
 const label=i<0?'满星通关':(nextLevel<0?'补星第 ':'继续第 ')+num(i+1)+' 关';
 const jump=action(label,()=>start(i),true);
 jump.disabled=i<0;
 footer.append(total,jump);
 content.append(nav,grid,footer);
 fitDialog()
}
function popup(kind,initialPage=chapterNo||1){
 stopLoop();release();mode=kind;Sounds.rest(1000);
 dialogReturn=document.activeElement;
 $('shade').hidden=false;$('close').hidden=kind==='win';
 let content=$('content');content.replaceChildren();
 let title=$('dialogTitle'),actions=document.createElement('div');actions.className='actions';
 if(kind==='levels'){
   drawPicker(initialPage);
 }else if(kind==='hint'){
   title.textContent='过关提示';
   let p=document.createElement('p');p.textContent=stage.hint;
   actions.append(action('知道啦',dismiss,true));content.append(p,actions)
 }else{
   let last=index===levels.length-1;
   const finale=(index+1)%10===0;
   title.textContent=last?(totalStars()===levels.length*3?'满星通关！':'三百关达成！'):finale?'本章通关！':'过关啦！';
   const row=starRow(game.stars.filter(s=>s.got).length,true);row.id='results';
   actions.append(action('重玩',()=>start(index)),action(last?'选关':finale?'下一章':'下一关',()=>last?popup('levels'):start(index+1),true));
   if(finale){
     let txt=document.createElement('p');
     txt.textContent=last?'芽芽收集了 '+totalStars()+' / '+levels.length*3+' 颗星星':'下一章 · '+chapterNames[chapterNo+1];
     content.append(txt)
   }
   if(last){
     const award=Art.layer(100,50,()=>{
       Art.hero(50,46,1,0,false,false,false);
       for(const x of [22,78]){
         Art.star(x,24);Art.sparkle(x-7,9,2,'#ec8f21');Art.sparkle(x+7,38,3,'#ed9933')
       }
     });
     award.id='award';content.prepend(award)
   }
   content.append(row,actions)
 }
 fitDialog();
 $('panel').querySelector('.primary')?.focus({preventScroll:true})
}
$('select').onclick=()=>{if(!mode&&!game.leaving){snd('click');popup('levels')}};
$('hint').onclick=()=>{if(!mode&&!game.leaving){snd('hint');popup('hint')}};
$('retry').onclick=()=>{if(!mode&&!game.leaving){snd('click');start(index)}};
$('sound').onclick=()=>{save.sound=!save.sound;volume();snd('click');store()};
$('close').onclick=dismiss;
$('shade').onclick=e=>{if(e.target===$('shade'))dismiss()};
function inputActivity(){
 Sounds.unlock();
 if(mode)Sounds.rest(1200);else wake()
}
window.addEventListener('pointerdown',inputActivity,true);
window.addEventListener('blur',release);
for(const event of ['resize','orientationchange','pageshow'])window.addEventListener(event,queueFit);
viewport?.addEventListener('resize',queueFit);
viewport?.addEventListener('scroll',queueFit);
document.fonts?.ready.then(fitDialog);
// Mobile Safari can ignore the viewport zoom limits. Cancel native magnification
// without cancelling the pointer events used for simultaneous movement and jumping.
const captureGesture={capture:true,passive:false};
function blockZoom(e){if(e.cancelable)e.preventDefault()}
for(const type of ['gesturestart','gesturechange','gestureend','dblclick']){
 document.addEventListener(type,blockZoom,captureGesture)
}
document.addEventListener('touchstart',e=>{
 // These surfaces use Pointer Events, so they never need a synthesized click.
 if(e.touches.length>1 || e.target.closest('#scene,#pad,#stroke,.riddle'))blockZoom(e)
},captureGesture);
document.addEventListener('touchmove',e=>{
 if(e.touches.length>1 || (e.scale!=null && e.scale!==1))blockZoom(e)
},captureGesture);
let previousTap=null;
document.addEventListener('touchend',e=>{
 if(e.touches.length || e.changedTouches.length!==1){previousTap=null;return}
 const {clientX:x,clientY:y}=e.changedTouches[0];
 const time=e.timeStamp;
 // Leave ordinary menu taps alone while suppressing a native double tap.
 if(previousTap && previousTap.target===e.target && time-previousTap.time<350 &&
    Math.hypot(x-previousTap.x,y-previousTap.y)<32)blockZoom(e);
 previousTap={x,y,time,target:e.target}
},captureGesture);
document.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)blockZoom(e)
},captureGesture);
window.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&['+','=','Add'].includes(e.key))blockZoom(e)
},captureGesture);
window.addEventListener('contextmenu',e=>e.preventDefault());
function tap(name){
 if(name==='jump')queued=.15;
 else{tapTime=.04;tapDirection=name==='right'?1:-1}
}
const controls={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump'};
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return;
 if(!e.repeat)inputActivity();
 if(mode==='loading')return;
 if(mode){
   if(e.target===$('chapterChoice')&&e.code!=='Escape'&&e.code!=='Tab')return;
   if(e.code==='Escape')dismiss();
   if(mode==='levels'&&['ArrowLeft','ArrowRight'].includes(e.code)){
     e.preventDefault();drawPicker(page+(e.code==='ArrowLeft'?-1:1));return
   }
   if(e.code==='Tab'){
     const buttons=Array.from($('panel').querySelectorAll('button:not([disabled]):not([hidden]),select'));
     let i=buttons.indexOf(document.activeElement);
     buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();e.preventDefault()
   }
   if(mode==='win'&&e.code==='Space'){
     e.preventDefault();if(!e.repeat)$('panel').querySelector('.primary').click()
   }
   return
 }
 const a=controls[e.code];
 if(a){
   e.preventDefault();keys.add(a);pressState();if(!e.repeat)tap(a)
 }else if(!e.repeat){
   if(e.code==='KeyR')$('retry').click();
   if(e.code==='KeyH')$('hint').click();
   if(e.code==='Escape')$('select').click();
   if(e.code==='KeyE'&&!drag)interact()
   if(stage.numberTap&&!game.leaving&&!p.dead&&/^[1-5]$/.test(e.key))interact(Number(e.key)-1);
   if(stage.titleTap&&!game.leaving&&!p.dead&&/^[1-9]$/.test(e.key)&&Number(e.key)<=Array.from(stage.name).length)chapter.title(world(),Number(e.key)-1)
 }
});
window.addEventListener('keyup',e=>{keys.delete(controls[e.code]);pressState()});
for(let name of ['left','right','jump']){
 const btn=$(name);
 btn.onpointerdown=e=>{
   if(e.button!==0||mode||game.leaving)return;
   e.preventDefault();btn.setPointerCapture(e.pointerId);
   inputs.set(e.pointerId,name);pressState();tap(name)
 };
 btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=e=>{inputs.delete(e.pointerId);pressState()}
}
function point(e){
 const rect=canvas.getBoundingClientRect();
 return {x:((e.clientX-rect.left)*W/rect.width-X)/F,y:(e.clientY-rect.top)*H/rect.height-G}
}
function hit({x,y}){
 if(!stage||mode)return;
 for(const target of targets()){
   if(abs(x-target.x)<=(target.r||22)&&abs(y-target.y)<=(target.r||22))return target
 }
 if(stage.cloud&&!stage.key&&!game.cloud.ready&&abs(x-game.cloud.x)<38&&abs(y-game.cloud.y)<25)return 'cloud';
 if(stage.feet&&!game.stopped&&abs(x-game.door)<38&&abs(y+32)<42)return 'door';
 if(stage.secret&&!game.key&&!game.hasKey&&abs(x-stage.sign)<28&&abs(y+15)<30)return 'sign'
}
canvas.onpointerdown=e=>{
 let a=point(e),what=hit(a);
 if(what==='cloud'&&!drag){
   drag={id:e.pointerId,x:a.x,y:a.y};canvas.setPointerCapture(e.pointerId)
 }else if(what)interact(what.id)
};
canvas.onpointermove=e=>{
 let a=point(e);
 if(drag&&drag.id===e.pointerId){
   game.cloud.x=clamp(a.x,40,440);game.cloud.y=clamp(a.y,20-G,H-G-32)
 }
 canvas.style.cursor=drag?'grabbing':hit(a)?'pointer':'default'
};
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 const a=point(e);
 if(Math.hypot(a.x-drag.x,a.y-drag.y)<10||(abs(a.x-240)<65&&abs(a.y)<50))interact();
 else game.cloud={x:169,y:-80,ready:false};
 drag=null;canvas.style.cursor='default'
};
canvas.onpointercancel=()=>{if(drag)game.cloud={x:169,y:-80,ready:false};drag=null};
// The simulation always uses the same fixed step. Limit presentation separately,
// and let the browser sleep when the player is thinking or looking at a dialog.
const step=1/120;
const frameInterval=1000/(navigator.maxTouchPoints>0?30:60);
let prev=0,acc=0,lastPaint=0,resting=false,animation=0,idleTimer=0,lastActive=0;
function stopLoop(){
 if(animation)cancelAnimationFrame(animation);
 clearTimeout(idleTimer);
 idleTimer=animation=0;prev=lastPaint=acc=0;
 resting=false
}
function scheduleFrame(){
 if(!animation&&!mode&&!document.hidden)animation=requestAnimationFrame(frame)
}
function wake(){
 if(mode||document.hidden)return;
 lastActive=performance.now();
 if(resting){
   resting=false;clearTimeout(idleTimer);idleTimer=0;
   prev=lastActive;lastPaint=acc=0;
   app.classList.remove('asleep')
 }
 scheduleFrame()
}
function frame(now){
 animation=0;
 if(mode||document.hidden)return;
 if(!prev)prev=now;
 const delta=Math.max(0,now-prev);
 prev=now;
 if(resting){
   // Only the decorative clock advances. No catch-up physics on the next touch.
   if(now-lastActive>=20000){
     app.classList.add('asleep');Sounds.rest();return
   }
   t+=Math.min(.25,delta/1000);draw();
   idleTimer=setTimeout(scheduleFrame,150);
   return
 }
 acc+=Math.min(.08,delta/1000);
 while(acc>=step&&!mode){acc-=step;update(step)}
 if(mode){draw();return}
 if(!lastPaint||now-lastPaint>=frameInterval-1){
   lastPaint=lastPaint&&now-lastPaint<frameInterval*1.8?lastPaint+frameInterval:now;
   draw()
 }
 if(!p.ground||p.dead||game.leaving||drag||fx.length||keys.size||inputs.size||queued>0||tapTime>0)lastActive=now;
 if(now-lastActive>900){
   resting=true;idleTimer=setTimeout(scheduleFrame,150)
 }else scheduleFrame()
}
function pauseGame(){
 release();stopLoop();Sounds.rest()
}
function restoreGame(){
 if(!document.hidden&&!mode){Sounds.resume();wake()}
}
document.addEventListener('visibilitychange',()=>document.hidden?pauseGame():restoreGame());
window.addEventListener('pagehide',pauseGame);
window.addEventListener('pageshow',restoreGame);
fitViewport();
start(save.level);
})();
