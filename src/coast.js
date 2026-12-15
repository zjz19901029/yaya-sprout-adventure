// Four seaside chapters. Puzzle state changes only on contact or a deliberate tap.
(() => {
'use strict';
const {box,rect,oval,sparkle}=Art;
const {abs,round}=Math;
const ink='#28243f',cream='#fff7d5',sun='#ffcc43',mint='#62eda0';
const coast=(name,hint,gap,stars,extra)=>({name,hint,gap,stars,locked:true,tall:true,phase:0,start:53,door:428,...extra});
const aboard=(p,x,y,w)=>p.ground&&abs(p.x-x)<=w/2+4&&abs(p.y-y)<1;
function deck(x,y,w,mid,light){
 box(x-round(w/2),y-1,w,13,2,ink);
 rect(x-round(w/2)+2,y+1,w-4,9,mid);
 rect(x-round(w/2)+2,y+1,w-4,3,light);
 rect(x-round(w/2)+5,y+6,3,2,ink);
 rect(x+round(w/2)-8,y+6,3,2,ink)
}
function mark(x,y,on){
 box(x-6,y-6,13,10,2,ink);rect(x-4,y-4,9,6,on?mint:'#ffc449');
 rect(x-3,y-4,6,1,cream);
 if(on){rect(x-2,y-1,4,2,ink);rect(x+1,y-3,2,3,ink)}
 else rect(x-1,y-3,2,4,ink)
}
// A spring tide exchanges the heights of blue and gold pontoons.
// Marked tiles must be ridden to the requested position; jumping past is not enough.
const tide=(name,hint,gap,pontoons,stars,extra)=>coast(name,hint,gap,stars,{pontoons,...extra});
const moons=[{id:0,x:240,y:-143,r:30}];
function moveTide({stage,game,p,burst,snd}){
 const next=1-game.high;
 stage.pontoons.forEach(([x,low,high,w],i)=>{
   const row=game.platforms[game.offset+i],y=next?high:low;
   if(aboard(p,x,row[1],w))p.y=y;
   row[1]=y;
   burst(x,y+1,6,['#59eeff','#c8fffe',cream])
 });
 game.high=next;snd('switch')
}
Chapters[11]={
 name:'潮汐石滩',
 levels:[
  tide('月亮拉绳','跳上中间的蓝船，在船上点月亮或按 E。升到黄色标记处，再往右跳。',220,[[229,-9,-66,87,1]],[[119,-47],[201,-60],[347,-97]]),
  tide('退潮靠岸','先点月亮把高船降下来，降到黄标处再跳过去。站稳后再升到高处。',248,[[243,-80,-7,95,1]],[[126,-66],[240,-107],[391,-92]],{phase:4}),
  tide('一升一降','站在第一艘船上点月亮，跳到低处的第二艘。再点一次，乘它上升。',275,[[173,-16,-70,69,1],[307,-75,-5,72,0]],[[122,-57],[204,-109],[326,-106]]),
  tide('逆潮而上','从右到左，先跳到右船，点月亮降到黄标处。向左跳上另一艘，再变一次潮。',262,[[181,-68,-13,64,0],[304,-34,18,72,1]],[[142,-111],[235,-42],[363,-69]],{start:422,door:56,phase:1}),
  tide('低处见底','先走到低船上，点月亮把它升高，再跳向右边。降下第二艘船，点亮低处的标记。',264,[[148,22,-49,84,1],[298,7,-67,80,0]],[[95,-20],[214,-100],[367,-64]],{phase:2}),
  tide('海上楼梯','乘左船升高，跳上最高的中船。降下中船再跳到右船，最后升上去。',303,[[146,-18,-65,69,1],[239,-30,-85,64,0],[335,-16,-65,67,1]],[[107,-63],[290,-102],[380,-109]],{phase:3}),
  tide('高门在左','门和芽芽都在左岸。先向右点亮两艘船的标记，再回到左船升高，往左跳进门。',249,[[181,-9,-63,76,1],[302,-76,-15,75,0]],[[124,-61],[215,-104],[285,-95]],{start:94,door:47,dy:-80,platforms:[[53,-80,86]],phase:1}),
  tide('船底拾光','点月亮降下右船。跳上去再升高，往左跳到低船，再点一次月亮。',240,[[183,-26,-81,68,1],[302,-81,-26,68,1]],[[155,-85],[275,-109],[388,-31]],{start:435,door:45,phase:3}),
  tide('层层换船','向右跳，每到一艘船都点一次月亮，第三艘船升起来后就能跳到门前。',308,[[138,-15,-54,62,1],[237,-34,-72,75,0],[339,-8,-74,68,1]],[[95,-55],[186,-94],[349,-106]],{door:427,dy:-84,platforms:[[424,-84,93]],phase:2}),
  tide('星月同航','先从右往左，坐船时看准黄色标记再点月亮。到最左边后，借二段跳回到高门。',308,[[135,-74,-16,64,0],[229,-23,-73,74,1],[344,-27,-81,68,0]],[[140,-106],[282,-104],[392,-56]],{start:430,door:432,dy:-83,platforms:[[428,-83,79]],phase:3,double:true})
 ],
 init({stage,game}){
   game.high=0;game.offset=game.platforms.length;game.stamps=stage.pontoons.map(()=>false);
   for(const [x,y,,w] of stage.pontoons)game.platforms.push([x,y,w,true])
 },
 targets:()=>moons,tap:moveTide,
 tick({game,p,stage,snd,burst}){
   if(!game.locked||!p.ground)return;
   for(let i=0;i<stage.pontoons.length;i++){
     if(game.stamps[i])continue;
     const [x,y0,y1,w,goal]=stage.pontoons[i];
     const y=goal?y1:y0;
     if(game.high===goal&&aboard(p,x,y,w)){
       game.stamps[i]=true;game.locked=game.stamps.includes(false);
       burst(x,y-4,10);snd(game.locked?'coin':'unlock')
     }
   }
 },
 draw({game,stage,sx,F}){
   const mx=sx(240),my=-143;
   oval(mx,my,18,18,ink);oval(mx,my,16,16,'#404681');
   oval(mx,my,10,10,sun);
   if(!game.high)oval(mx+4,my-4,9,9,'#404681');
   sparkle(mx+9,my-8,2,cream);
   for(const s of [-1,1])for(let i=0;i<3;i++)
     rect(mx+s*23-3+i,my+(game.high?-i:i)*2,7-i*2,2,ink);
   for(let i=0;i<stage.pontoons.length;i++){
     const [x,a,b,w,wanted]=stage.pontoons[i],y=game.high?b:a,cx=sx(x);
     const up=b<a;
     rect(cx-1,Math.min(a,b),3,abs(a-b),'#414d7ea6');
     if(!game.stamps[i])mark(cx,wanted?b:a,false);
     deck(cx,y,round(w*F),up?'#1581b4':'#c35438',up?'#7fe9fc':'#ffbc51');
     if(game.stamps[i]||(game.high===wanted))mark(cx,y+6,game.stamps[i])
   }
 }
};
// Shells stay face up after a miss until the next pick. No timed memory test.
// Each correct set rebuilds one section of the broken walkway.
const memory=(name,hint,tiles,gap,stairs,stars,extra)=>coast(name,hint,gap,stars,{tiles,stairs,setSize:2,...extra});
const colors=['#fc6e66','#719fff','#77db62','#d48af2'];
const glyphs=[
 ['11011','11111','11111','01110','00100'],
 ['00100','01110','11111','01110','00100'],
 ['00100','00100','11111','00100','00100'],
 ['01110','10001','10001','10001','01110']
];
const shellX=(stage,i)=>240+(stage.dy?(stage.door<240?32:-32):0)+(i-(stage.tiles.length-1)/2)*(stage.tiles.length===8?50:57);
function shell(x,y,id,revealed){
 const edge=revealed?colors[id]:'#f69c52';
 box(x-15,y-13,31,23,4,ink);
 box(x-12,y-16,25,27,3,ink);
 box(x-13,y-11,27,20,3,edge);
 box(x-10,y-14,21,23,2,edge);
 rect(x-8,y-14,16,2,cream);
 box(x-9,y+8,19,8,2,ink);rect(x-7,y+9,15,4,edge);
 if(revealed){
   const g=glyphs[id];
   for(let row=0;row<5;row++){
     for(let col=0;col<5;col++)if(g[row][col]==='1')rect(x-7+3*col,y-9+row*3,3,3,ink)
   }
 }else{
   for(let i=-1;i<=1;i++){
     rect(x+8*i-1,y-9,3,8,cream);
     rect(x+5*i-1,y-1,3,6,'#ffd678')
   }
 }
}
function choose({stage,game,burst,snd},id){
 const {tiles,setSize,stairs}=stage;
 const {gone,shown}=game;
 if(!game.locked||gone[id]||tiles[id]==null)return;
 if(shown.length===setSize)shown.length=0;
 if(shown.includes(id))return;
 shown.push(id);snd('click');
 if(shown.length<setSize)return;
 if(shown.some(i=>tiles[i]!==tiles[id])){snd('fall');return}
 for(const i of shown){
   burst(shellX(stage,i),-133,6,[cream,colors[tiles[i]]]);gone[i]=true
 }
 shown.length=0;
 if(stairs[game.pairs])game.platforms.push(stairs[game.pairs]);
 game.pairs++;
 game.locked=gone.includes(false);snd(game.locked?'coin':'unlock')
}
Chapters[12]={
 name:'贝壳沙湾',
 levels:[
  memory('翻出一对','点开两只藏着同样图案的贝壳，它们就会变成踏板。第一对在左起第一、第三只。','0101',244,[[179,-27,78],[302,-30,72]],[[111,-56],[223,-95],[365,-95]],{show:true}),
  memory('藏起来了','翻开贝壳，记住里面的图案。第一、第四只是一对，第二、第三只是一对。','1221',222,[[290,-42,72],[178,-14,74]],[[132,-70],[242,-78],[328,-67]],{start:411,door:52,phase:4}),
  memory('先近后远','贝壳两两配对。左起第一、第二只的图案相同。走出岸边落到下层，再往上跳。','3300',192,[[192,20,81],[294,-23,85]],[[98,-20],[261,-56],[373,-75]],{phase:1}),
  memory('三叶同心','这次每组三只。先找绿色的十字图案，在左起第一、第三、第五只里。','202020',232,[[238,-34,94],[415,-75,101]],[[119,-42],[235,-66],[314,-94]],{setSize:3,door:422,dy:-75,show:true}),
  memory('贝壳拼桥','从左数，第一只配第四只，第二只配第六只。最后一对会托起中间的踏板。','102120',308,[[153,-23,70],[335,-39,73],[238,-76,78]],[[91,-61],[198,-91],[370,-71]],{phase:2}),
  memory('半岛回音','从右往左走。三对贝壳的位置分别是一和五、二和四、三和六。试着从第二块踏板跳进门。','301031',272,[[333,-15,88],[221,-54,71],[120,-32,69]],[[391,-51],[313,-73],[194,-94]],{start:429,door:62,phase:1}),
  memory('三颗一串','每三只算一串。菱形在左起第二、第三和第五只。楼上的门要从左边绕上去。','011010',0,[[166,-41,88],[302,-81,141]],[[91,-23],[221,-24],[204,-95]],{start:414,door:317,dy:-81,setSize:3,phase:2}),
  memory('潮水带路','一和八、二和五、三和七、四和六，各是一对。从右边出发，落到低处再跳上来。','32012103',314,[[343,21,81],[239,-11,76],[148,-44,65],[43,-78,70]],[[388,-32],[295,-49],[181,-79]],{start:420,door:44,dy:-78,phase:3}),
  memory('环岛寻宝','从左数，一和四、二和七、三和八、五和六。门在高处，记得利用二段跳。','10312203',272,[[150,-19,76],[244,-79,71],[331,-21,80],[419,-80,96]],[[119,-73],[202,-106],[348,-81]],{door:419,dy:-80,double:true,phase:3}),
  memory('贝海拾珍','四对图案分别是一和六、二和八、三和五、四和七。先走到左边，沿着台阶往右上方跳。','23010213',0,[[81,-27,83],[192,-56,79],[302,-77,76],[411,-84,88]],[[109,-21],[279,-28],[235,-104]],{start:360,door:419,dy:-84,phase:4})
 ],
 init({stage,game}){
   game.shown=[];game.gone=Array(stage.tiles.length).fill(false);game.pairs=0
 },
 targets({stage,game}){
  const open=game.shown.length===stage.setSize?[]:game.shown;
  const match=open.length?stage.tiles[open[0]]:null;
  const a=[];
  for(let id=0;id<stage.tiles.length;id++){
    if(game.gone[id]||open.includes(id))continue;
    const obj={x:shellX(stage,id),y:-133,id,r:24};
    if(stage.tiles[id]===match)a.unshift(obj);else a.push(obj)
  }
  return a
 },
 tap:choose,
 draw({stage,game,sx}){
   if(!game.locked)return;
   for(let id=0;id<stage.tiles.length;id++){
     const x=sx(shellX(stage,id)),y=-133;
     if(game.gone[id]){sparkle(x,y,3,mint);continue}
     const selected=game.shown.includes(id);
     shell(x,y,stage.tiles[id],stage.show||selected);
     if(selected)rect(x-8,y+19,16,3,game.shown.length===stage.setSize?'#ff7033':mint)
   }
   for(let i=game.pairs;i<stage.stairs.length;i++){
     const [x,y,w]=stage.stairs[i];
     for(let j=-2;j<=2;j++)rect(sx(x+w*j/5)-2,y,4,2,'#fffce7b9')
   }
 }
};
// Crab ferries move only on request. A passenger must visit each ferry's
// gold buoy at least once. Empty boats can always be called back.
const trip=(name,hint,gap,routes,stars,extra)=>coast(name,hint,gap,stars,{routes,...extra});
const ferries=['#ff6249','#42c9de','#f7b531'];
function crab(x,y,w,id,done){
 const c=ferries[id];
 deck(x,y,w,'#a4462e','#ffd785');
 for(const side of [-1,1]){
   const a=x+side*14;
   box(a-5,y+9,10,11,2,ink);rect(a-3,y+10,6,8,c);
   rect(a-1,y+9,2,5,ink);
   rect(x+side*7-3,y+20,6,4,ink)
 }
 box(x-11,y+7,23,16,3,ink);
 box(x-9,y+9,19,12,2,c);
 for(const side of [-1,1]){
   const ex=x+side*5;
   rect(ex-2,y+10,5,5,cream);rect(ex-1,y+11,2,3,ink)
 }
 rect(x-3,y+17,7,1,ink);
 if(done)rect(x-5,y+4,11,3,mint)
}
function ferryTargets({game,stage,p}){
 const a=[];
 for(let i=0;i<stage.routes.length;i++){
   const [x,y,w]=game.platforms[i];
   const item={x,y:y+12,id:i,r:31};
   if(aboard(p,x,y,w))a.unshift(item);
   else a.push(item)
 }
 if(stage.summon!=null&&!game.arrived[stage.summon]&&game.harbors[stage.summon]===0) return a.sort((u,v)=>Number(v.id===stage.summon)-Number(u.id===stage.summon));
 if(a.length>1&&!a.some(({id})=>aboard(p,...game.platforms[id]))){
   a.sort((u,v)=>abs(p.x-u.x)-abs(p.x-v.x))
 }
 return a
}
Chapters[13]={
 name:'螃蟹渡口',
 levels:[
  trip('招手上船','跳到小螃蟹背上。点它或按 E，坐船到金色浮标，再往右跳。',266,[[[164,-20],[312,-20]]],[[110,-61],[311,-53],[366,-85]]),
  trip('把船叫来','先点一次螃蟹把小船叫到左边。上船后再点一次，送芽芽去浮标。',280,[[[321,-41],[147,-8]]],[[96,-54],[152,-36],[354,-93]],{phase:4,summon:0}),
  trip('中途停靠','搭上右边的船。点它两次，船会先停在低处，再升到高处。最后往左跳。',286,[[[339,-37],[243,14],[154,-72]]],[[389,-53],[241,-14],[115,-111]],{start:436,door:48,phase:1}),
  trip('换乘蓝船','乘红船到金色浮标，再跳上蓝船。到第二个浮标后跳向右岸。',308,[[[128,-12],[198,-30]],[[286,-51],[357,-10]]],[[90,-59],[231,-90],[388,-53]],{phase:0}),
  trip('低港高塔','从岸边走到船上，让螃蟹送芽芽到高处。跳到草台，再往左跳到高塔。',241,[[[158,27],[279,-51]]],[[104,-30],[286,-89],[163,-103]],{phase:2,door:65,dy:-82,platforms:[[164,-74,79],[59,-82,92]]}),
  trip('落潮接客','先把右边的蓝船叫过来。坐红船到浮标，跳到蓝船上，去右岸登门。',312,[[[143,-29],[215,-64]],[[362,-40],[283,-16]]],[[99,-67],[271,-97],[408,-94]],{phase:1,summon:1,door:433,dy:-80,platforms:[[430,-80,77]]}),
  trip('航线交错','红船升到浮标后，向左跳上蓝船。搭蓝船向右下方折返，再跳到木门。',271,[[[352,-33],[254,-75]],[[165,-33],[328,10]]],[[394,-66],[166,-94],[350,-21]],{phase:2,start:438,door:449}),
  trip('三次靠岸','依次乘红、蓝、黄三艘船抵达浮标。黄船较低，落稳后再点它。',333,[[[110,-19],[166,-48]],[[229,-28],[266,-54]],[[320,2],[376,-33]]],[[73,-55],[237,-85],[422,-93]],{phase:3,start:38,door:441}),
  trip('折返航班','红船先停两次。到浮标后往左跳上蓝船，乘它回到左岸上方，往左跳进门。',268,[[[140,-17],[227,-12],[346,-70]],[[217,-57],[129,-77]]],[[86,-38],[224,-34],[337,-104]],{start:77,door:48,dy:-81,platforms:[[52,-81,77]],phase:3}),
  trip('远航归来','从右向左。红船靠岸两次，换蓝船。蓝船也要点两次，最后搭黄船去左岸的高门。',320,[[[369,-31],[332,-65],[308,-14]],[[248,-38],[224,-4],[197,-60]],[[139,-32],[111,-76]]],[[397,-47],[255,-79],[218,-23]],{start:433,door:43,dy:-76,platforms:[[45,-76,74]],phase:4})
 ],
 init({stage,game}){
   game.harbors=stage.routes.map(()=>0);
   game.arrived=stage.routes.map(()=>false);
   game.platforms=stage.routes.map(stops=>[...stops[0],60,true]).concat(game.platforms)
 },
 targets:ferryTargets,
 tap({game,stage,p,snd,burst},i){
   const route=stage.routes[i];
   const [x,y,w]=game.platforms[i],riding=aboard(p,x,y,w);
   const next=(game.harbors[i]+1)%route.length;
   const [tx,ty]=route[next];
   game.harbors[i]=next;game.platforms[i]=[tx,ty,w,true];
   burst(x,y+14,6,[cream,'#6dcfff']);burst(tx,ty+14,7,[cream,'#6dcfff']);
   if(riding){
     p.x=tx;p.y=ty;p.vy=0;
     if(next===(i===stage.summon?0:route.length-1))game.arrived[i]=true
   }
   game.locked=game.arrived.includes(false);
   snd(game.locked?'warp':'unlock')
 },
 draw({stage,game,sx,F}){
   for(let i=0;i<stage.routes.length;i++){
     const stops=stage.routes[i];
     const [x,y,w]=game.platforms[i];
     if(!game.arrived[i]){
       const [bx,by]=stops[i===stage.summon?0:stops.length-1];
       const u=sx(bx);
       rect(u-1,by-11,3,14,ink);
       box(u-8,by-3,17,7,2,ink);rect(u-6,by-2,13,4,ferries[i]);
       oval(u,by-11,6,6,ink);oval(u,by-11,4,4,sun);sparkle(u-1,by-12,2,cream)
     }
     crab(sx(x),y,round(w*F),i,game.arrived[i])
   }
 }
};
// Two lanes of coastal mirrors. A ray is traced only when a mirror turns.
// Each marked column joins the two lanes; the source can face either way.
const lane=[-147,-98];
const glass=(x,line)=>({x,y:lane[line]});
function beam(name,hint,entry,cols,flips,gap,platforms,stars,extra={}){
 const east=(extra.start||53)<240;
 let line=entry;
 const mirrors=[];
 cols.forEach(x=>{
   const slash=east?line===1:line===0;
   mirrors.push({...glass(x,line),slash},{...glass(x,1-line),slash});line=1-line
 });
 const lamp=glass(east?49:431,entry),lens=glass(east?431:49,line);
 return coast(name,hint,gap,stars,{phase:3,entry,mirrors,lamp,lens,flips,east,platforms,...extra})
}
function trace({stage,game}){
 const {east,lamp,lens,mirrors}=stage;
 let x=lamp.x,y=lamp.y,dx=east?1:-1,dy=0;
 const rays=[];
 let fault=null;
 for(let step=0;step<mirrors.length*4+1;step++){
   const hit=i=>(i.x-x)*dx+(i.y-y)*dy;
   const onLine=i=>dx?i.y===y:i.x===x;
   let dest=null;
   for(let j=0;j<mirrors.length;j++){
     const m=mirrors[j];
     if(onLine(m)&&hit(m)>0&&(dest===null||hit(m)<hit(mirrors[dest])))dest=j
   }
   if(dest===null){
     const reached=onLine(lens)&&hit(lens)>0;
     const finishX=reached?lens.x:dx?dx>0?449:31:x;
     const finishY=reached?lens.y:dy?dy>0?-66:-162:y;
     rays.push([x,y,finishX,finishY]);
     game.locked=!reached;
     break
   }
   const m=mirrors[dest];
   rays.push([x,y,m.x,m.y]);x=m.x;y=m.y;
   if(game.orient[dest]!==m.slash&&fault===null)fault=dest;
   const sign=game.orient[dest]?-1:1;
   [dx,dy]=[sign*dy,sign*dx]
 }
 game.rays=rays;game.fault=fault
}
function tower(x,y){
 rect(x-10,y+7,21,31,ink);rect(x-8,y+9,17,27,cream);
 rect(x-8,y+16,17,8,'#ec5751');rect(x-8,y+31,17,5,'#ec5751');
 rect(x-2,y+12,4,6,ink);rect(x-2,y+27,4,6,ink);
 box(x-15,y+35,31,6,1,ink);rect(x-13,y+36,27,3,'#7763a8');
 box(x-13,y-9,27,21,2,ink);rect(x-10,y-7,21,14,sun);
 rect(x-8,y-6,16,11,cream);rect(x-13,y+7,26,2,'#b497c6');
 for(let k=0;k<5;k++){
   rect(x-15+3*k,y-10-2*k,31-6*k,3,ink);
   rect(x-13+3*k,y-10-2*k,27-6*k,2,'#f36452')
 }
}
function mirror(x,y,slash,active){
 box(x-14,y-14,29,29,3,ink);box(x-12,y-12,25,25,2,active?sun:'#78bff5');
 box(x-10,y-10,21,21,2,'#334a82');
 for(let k=-4;k<=4;k++){
   const col=x+2*k,row=y+(slash?-2*k:2*k);
   rect(col-1,row-2,3,5,'#46bfe5');
   rect(col-1,row-1,3,3,'#f2ffff')
 }
 if(active)sparkle(x+11,y-11,3,cream)
}
Chapters[14]={
 name:'灯塔港湾',
 levels:[
  beam('点亮海湾','点亮对岸的圆灯，星星才会出现。点一下上面那块镜子或按 E，让光向下折，再跳过海湾。',0,[212],[0],109,[],[[116,-26],[238,-76],[323,-34]]),
  beam('仰望星河','光从左下方来。把上下两块镜子都转成从左下到右上的斜线。再经过浮岛上岸。',1,[272],[0,1],214,[[237,-25,92]],[[166,-62],[236,-54],[329,-84]],{phase:2}),
  beam('灯向西去','光从右边来。转动右上、左下两块镜子。点亮圆灯后，走到浮岛上再往左跳。',0,[322,154],[0,2],238,[[255,-34,90]],[[352,-72],[234,-81],[172,-94]],{start:416,door:54}),
  beam('两道折光','点亮黄框的镜子会帮你转弯。让灯光先向上，再经右边的一对镜子回到下层。',1,[151,328],[1,2,3],294,[[153,-31,78],[288,-49,80]],[[98,-50],[203,-90],[341,-91]],{phase:1}),
  beam('珊瑚阶梯','让光从左到右先下、再上、再下。开门后，沿草台跳到高处。',0,[114,241,365],[0,3,4],0,[[162,-33,84],[286,-76,94],[404,-77,84]],[[103,-63],[218,-96],[330,-108]],{door:382,dy:-77,phase:2}),
  beam('海底星光','先转动右下、右上两面镜子，再转正中上方和最左上方的镜子。往左走，落在低处的岛上。',1,[364,238,114],[0,1,2,5],230,[[300,15,92],[185,-24,81]],[[369,-26],[241,-49],[115,-92]],{start:435,door:42}),
  beam('光的足迹','每两面竖直相对的镜子应当平行。把光引向右岸，借二段跳一口气过海。',0,[137,235,350],[0,1,3,5],210,[],[[124,-53],[235,-110],[325,-80]],{double:true,phase:2}),
  beam('星港迷阵','光从右上方出发。由右到左，依次让它下、上、下、上。三座草台都可以站。',0,[361,277,195,115],[0,1,3,4,7],308,[[337,-26,75],[245,-73,76],[145,-29,65]],[[381,-51],[291,-93],[127,-73]],{start:434,door:44}),
  beam('月下航标','从左到右，依次让光上、下、上、下。点亮圆灯，往右跳上浮岛，再跳入木门。',1,[110,194,277,366],[1,2,4,5,6,7],262,[[171,-34,72],[295,-63,86],[416,-73,88]],[[126,-75],[217,-99],[345,-104]],{door:383,dy:-73,phase:2}),
  beam('一路光明','左右两边各有一座灯。跟着黄框，从右边开始让光上、下、上、下、上。借二段跳跳上最高的浮岛。',1,[366,303,240,177,114],[0,1,2,4,6,7,9],289,[[241,-80,106],[61,-74,86]],[[393,-64],[297,-106],[203,-101]],{door:55,dy:-74,start:430,double:true})
 ],
 init(a){
   // Douse the stars until the beam reaches the lens, leaving the mirrors clear.
   for(const star of a.game.stars)star.y=-1000;
   a.game.orient=a.stage.mirrors.map((m,i)=>a.stage.flips.includes(i)?!m.slash:m.slash);
   trace(a)
 },
 targets({game,stage}){
   if(!game.locked)return [];
   const out=[];
   stage.mirrors.forEach(({x,y},id)=>{
     const obj={id,x,y,r:23};
     if(game.fault===id)out.unshift(obj);else out.push(obj)
   });
   return out
 },
 tap(a,id){
   const {game,stage,burst,snd}=a;
   if(!game.locked||!stage.mirrors[id])return;
   game.orient[id]=!game.orient[id];trace(a);
   if(!game.locked){
     game.stars.forEach((star,i)=>{star.y=stage.stars[i][1];burst(star.x,star.y,4,[sun,cream])});
     burst(stage.lens.x,stage.lens.y,12,[sun,mint,cream])
   }
   snd(game.locked?'click':'unlock')
 },
 draw({stage,game,sx}){
   if(!game.locked)return;
   for(const [x0,y0,x1,y1] of game.rays){
     const x=Math.min(sx(x0),sx(x1)),y=Math.min(y0,y1);
     const w=abs(sx(x0)-sx(x1)),h=abs(y0-y1);
     rect(x-3,y-3,w+7,h+7,'#ffad2544');rect(x-1,y-1,w+3,h+3,sun);rect(x,y,w+1,h+1,cream)
   }
   tower(sx(stage.lamp.x),stage.lamp.y);
   const lx=sx(stage.lens.x),ly=stage.lens.y;
   oval(lx,ly,13,13,ink);oval(lx,ly,11,11,sun);
   oval(lx,ly,8,8,'#62466b');sparkle(lx,ly,4,cream);
   stage.mirrors.forEach(({x,y},i)=>mirror(sx(x),y,game.orient[i],game.fault===i))
 }
};
})();
