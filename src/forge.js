// The workshop chapters use discrete on-contact and on-tap mechanisms.
// Everything that moves is bound to the player or the current puzzle state.
(() => {
'use strict';
const {rect,box,oval,sparkle}=Art;
const ink='#30233e',cream='#fff5ca',brass='#e69132',mint='#92efab',sky='#63daf8';
const {abs,round,min,max}=Math;
const colors=[['#cc3a55','#ff8690'],['#146ab6','#49d0ff'],['#7255c3','#c29eff']];
function level(name,hint,stars,other){
 return {name,hint,stars,phase:2,tall:true,locked:true,...other}
}
function near(p,x,y){return abs(p.x-x)<22 && abs(p.y-16-y)<25}
function done({game,burst,snd}){
 if(!game.locked)return;
 game.locked=false;snd('unlock');burst(game.door,game.dy-36,15)
}
function pole(x,y,n){
 box(x-10,y-10,21,21,3,ink);
 box(x-8,y-8,17,17,2,colors[n][0]);
 rect(x-7,y-8,15,3,colors[n][1]);
 rect(x-5,y-1,11,3,cream);
 if(!n)rect(x-1,y-5,3,11,cream)
}
function metal(name,hint,bolts,stars,more={}){
 return level(name,hint,stars,{bolts,...more})
}
Chapters[19]={
 name:'磁力工坊',
 levels:[
  metal('异极相吸','红色加号吸蓝色减号。先走近蓝块，再点上方的磁铁或按 E 换成蓝色，吸走红块。',
   [[172,-22,1],[320,-22,0]],[[115,-21],[245,-73],[366,-22]],{phase:1}),
  metal('磁石在身后','先切换成蓝色，把身后的红块吸走。切回红色，从右往左跳过河。',
   [[440,-29,0],[239,-82,1],[134,-24,1]],[[360,-70],[282,-53],[184,-46]],{phase:1,start:360,door:64,gap:95}),
  metal('上下分层','直接穿过台阶下方收集两颗蓝块。换成蓝色，回到第一层再往高处跳。',
   [[163,-20,1],[307,-20,1],[242,-91,0]],[[126,-63],[214,-22],[267,-21]],{platforms:[[149,-40,79],[251,-72,73],[377,-68,107]],door:395,dy:-68}),
  metal('桥头换色','在草岸上先吸一颗，换蓝色跳上浮台，再换红色跳向右岸。',
   [[113,-21,1],[231,-51,0],[362,-18,1]],[[171,-73],[276,-94],[400,-64]],{gap:224,start:46,door:435,platforms:[[228,-26,80]]}),
  metal('满载归来','蓝块在右岸。回程先换成蓝色，原地起跳吸红块，再沿小岛跳回左侧的门。',
   [[419,-21,1],[416,-86,0],[162,-80,0]],[[116,-65],[230,-56],[352,-28]],{start:94,door:47,gap:196,platforms:[[241,-25,84]],phase:0}),
  metal('低谷藏铁','走出右岸落到低台，在那里换色。往左跳上第二层，再切回红色，在左岸起跳。',
   [[341,1,1],[220,-58,0],[99,-74,1]],[[387,-22],[283,-29],[145,-98]],{start:446,gap:240,door:49,platforms:[[321,20,74],[211,-24,82]],phase:0}),
  metal('穿墙拾铁','先走到右边吸走蓝块，转身换蓝色，从右边那座矮台开始往左爬。到最左侧再换一次。',
   [[437,-23,1],[332,-57,0],[236,-93,0],[133,-112,1]],[[165,-21],[284,-19],[398,-65]],{start:92,platforms:[[337,-38,76],[236,-72,61],[85,-76,89]],door:70,dy:-76,phase:4}),
  metal('双跳吸力','先在左岸原地二段跳吸红块。改成红色朝右二段跳，最后换蓝色去门口。',
   [[54,-115,0],[289,-113,1],[369,-25,0]],[[132,-62],[199,-113],[320,-75]],{double:true,gap:217,start:57,door:429,phase:3}),
  metal('落在正中','先到右岸换色，再往左回来吸浮台上的红块。站在右边小岛上跳往高门。',
   [[155,-46,1],[437,-21,1],[318,-52,0],[55,-70,0]],[[197,-95],[373,-69],[106,-48]],{start:47,gap:287,door:238,dy:-78,platforms:[[158,-26,66],[237,-78,77],[313,-34,72]],phase:3}),
  metal('折返取铁','先吸左侧高空的蓝块，再切到蓝色去右岸。回头收齐一高一低两组磁块，门在起点的高处。',
   [[117,-79,1],[245,-36,0],[421,-78,0],[431,-20,1],[161,-12,1],[304,-98,0]],[[179,-70],[364,-55],[72,-98]],{start:95,gap:148,door:55,dy:-55,platforms:[[232,-11,89],[57,-55,74]],phase:4})
 ],
 init({stage,game}){game.polarity=0;game.metal=stage.bolts.slice()},
 targets({game}){return game.locked?[{x:240,y:-142,r:32,id:'mag'}]:[]},
 tap({game,snd,burst}){
   game.polarity=1-game.polarity;snd('switch');burst(240,-134,6,colors[game.polarity])
 },
 tick(a){
   const {game,p,burst,snd}=a;
   for(let i=game.metal.length-1;i>=0;i--){
     const [x,y,sign]=game.metal[i];
     if(game.polarity===sign||abs(p.x-x)>30||abs(p.y-16-y)>29)continue;
     game.metal.splice(i,1);burst(x,y,8,colors[sign]);
     if(game.metal.length)snd('coin');else done(a)
   }
 },
 draw({game,sx}){
   const n=game.polarity,x=sx(240),y=-142;
   box(x-29,y-17,59,35,4,ink);box(x-27,y-15,55,31,3,brass);
   box(x-25,y-13,51,26,2,cream);
   for(const dx of [-21,-9]){
     rect(x+dx,y-9,7,16,ink);rect(x+dx+1,y-8,5,13,colors[n][0]);
     rect(x+dx+1,y-8,5,4,'#bbcfe5')
   }
   rect(x-19,y+4,15,6,ink);rect(x-20,y+3,17,5,colors[n][0]);
   pole(x+12,y,n);
   for(const [cx,cy,k] of game.metal)pole(sx(cx),cy,k)
 }
};

// A mine has a single carrying slot. Pickups persist through a missed jump.
function jewel(x,y,k,socket=false){
 const [tone,lit]=colors[k];
 const rim=socket?tone:ink,fill=socket?ink:tone;
 if(k===0){
   for(let i=-9;i<=9;i++){
     const r=9-abs(i);
     rect(x-r,y+i,2*r+1,1,rim);
     if(r>=2)rect(x-r+2,y+i,2*r-3,1,fill)
   }
 }else if(k===1){
   box(x-8,y-8,17,17,2,rim);box(x-6,y-6,13,13,1,fill)
 }else{
   for(let i=0;i<9;i++){
     rect(x-i-1,y-9+i*2,3+2*i,2,rim);
     if(i>1&&i<8)rect(x-i+1,y-9+i*2,2*i-1,2,fill)
   }
 }
 if(!socket){
   rect(x-2,y-3,4,6,lit);rect(x-3,y-2,6,3,lit);
   rect(x-2,y-3,2,2,cream)
 }
}
function mine(name,hint,stones,stars,more={}){
 return level(name,hint,stars,{stones,phase:3,...more})
}
Chapters[20]={
 name:'宝石矿洞',
 levels:[
  mine('第一趟快递','碰到宝石后，把它送到同色的空槽。一次只能带一颗。',
    [[139,-22,316,-18]],[[94,-21],[229,-75],[359,-26]]),
  mine('走错方向','先往左取红宝石，再从山谷边跳起，把它送到对面。',
    [[49,-24,349,-23]],[[115,-72],[239,-74],[302,-27]],{start:126,gap:106}),
  mine('送上楼去','拿到红宝石，跳上第一层，再跳到高处的空槽，走进左边的门。',
    [[395,-20,206,-95]],[[323,-68],[295,-15],[265,-101]],{start:444,door:78,dy:-70,platforms:[[303,-38,80],[209,-75,83],[86,-70,89]],phase:2}),
  mine('蓝色回程','先送红色菱形，再拿右边的蓝色方块往回走。经过木门时记得先交货。',
    [[153,-20,335,-20],[423,-20,84,-20]],[[108,-71],[239,-27],[379,-67]],{start:109,door:225,phase:2}),
  mine('错层货架','先在地面送红宝石，再跳上右边的平台拿蓝宝石，往左送上高台。',
    [[80,-21,359,-21],[347,-62,143,-95]],[[116,-21],[285,-109],[199,-92]],{start:31,door:64,dy:-73,platforms:[[309,-39,111],[219,-72,70],[107,-72,164]],phase:1}),
  mine('跨河搬运','先把蓝宝石送到左岸。取走左边的红宝石，再原路回来。',
    [[41,-25,360,-32],[376,-19,116,-22]],[[164,-97],[258,-57],[320,-78]],{start:433,gap:196,door:432,dy:-45,platforms:[[243,-28,77],[420,-45,94]]}),
  mine('三色接力','先把红色菱形送到右边，再带蓝色方块返回，最后从左边取紫色三角形送出。',
    [[167,-18,338,-20],[396,-20,121,-22],[48,-23,281,-22]],[[88,-71],[218,-18],[325,-72]],{start:198,door:446,phase:4}),
  mine('空投包裹','往右二段跳，在空中交出蓝宝石。回头时带上红宝石，再从门下拿紫宝石送往右岸高空，最后回到左边上台阶。',
    [[415,-19,128,-21],[78,-21,275,-119],[42,-21,392,-79]],[[161,-73],[205,-104],[356,-41]],{start:106,gap:185,double:true,door:66,dy:-52,platforms:[[51,-52,70]],phase:4}),
  mine('转运中心','高台在中间。先从右往左送红宝石，再把蓝宝石送到右岸，最后带紫色三角跳回中央。',
    [[361,-22,87,-25],[34,-21,447,-21],[431,-77,192,-63]],[[309,-69],[243,-71],[158,-79]],{start:419,gap:190,door:258,dy:-38,platforms:[[234,-38,120]],phase:2}),
  mine('矿洞大丰收','先往右送蓝宝石。在右岸高处取红宝石，到中岛交货，再到左岸取紫宝石送去右岸。',
    [[416,-76,241,-95],[95,-72,376,-23],[35,-22,342,-46]],[[136,-54],[282,-88],[404,-24]],{start:66,gap:252,door:433,platforms:[[167,-34,70],[242,-68,75],[335,-26,62]],phase:3})
 ],
 init({game}){game.carry=-1;game.delivered=0},
 tick(a){
   const {p,game,stage,burst,snd}=a;
   if(!game.locked)return;
   if(game.carry<0){
     for(let i=0;i<stage.stones.length;i++){
       const [x,y]=stage.stones[i];
       if((game.delivered & (1<<i))===0&&near(p,x,y)){
         game.carry=i;burst(x,y,6,colors[i]);snd('coin');break
       }
     }
   }else{
     const i=game.carry,[,,x,y]=stage.stones[i];
     if(near(p,x,y)){
       game.carry=-1;game.delivered|=1<<i;burst(x,y,10,colors[i]);
       if(game.delivered===(1<<stage.stones.length)-1)done(a);else snd('switch')
     }
   }
 },
 draw({p,sx,game,stage}){
   for(let i=0;i<stage.stones.length;i++){
     const [x,y,tx,ty]=stage.stones[i],u=sx(tx),arrived=!!(game.delivered&(1<<i));
     box(u-13,ty-13,27,26,3,ink);
     box(u-11,ty-11,23,22,2,arrived?mint:brass);
     box(u-10,ty-10,21,20,2,arrived?cream:ink);
     jewel(u,ty,i,!arrived);
     if(game.carry===i){
       jewel(sx(p.x),round(p.y)-51,i);sparkle(u+13,ty-12,3,cream)
     }else if(!arrived){
       jewel(sx(x),y,i);sparkle(sx(x)+8,y-9,2,cream)
     }
   }
 }
};

// A tap moves the train exactly one station. Passengers are carried only
// when they have landed, so the cart can also be summoned from either bank.
function train(name,hint,route,tickets,stars,extra={}){
 return level(name,hint,stars,{gap:264,start:59,door:422,route,tickets,phase:1,...extra})
}
function setTrain({game,stage}){
 const [x,y]=stage.route[game.station];
 game.platforms[game.platforms.length-1]=[x,y,68,true]
}
function ticket(x,y){
 box(x-12,y-8,25,17,2,ink);rect(x-10,y-6,21,13,'#f3a335');
 rect(x-9,y-5,19,10,'#ffe475');rect(x-10,y-6,21,2,cream);
 for(let j=-4;j<=4;j+=4)rect(x+4,y+j,1,2,'#b75730');
 rect(x-7,y-2,8,2,ink);rect(x-7,y+1,6,2,ink);
 rect(x-12,y-1,3,3,ink);rect(x+10,y-1,3,3,ink)
}
function line(a,x,y,tx,ty){
 const left=a.sx(x),dx=a.sx(tx)-left,dy=ty-y;
 const n=max(1,round(abs(dx)/9));
 for(let i=0;i<n;i++){
   const xx=round(left+dx*i/n),yy=round(y+dy*i/n);
   rect(xx-2,yy+11,5,2,ink);rect(xx-2,yy+10,5,1,cream)
 }
}
function wagon(a){
 const {game,stage,sx,F}=a;
 for(let i=1;i<stage.route.length;i++)line(a,...stage.route[i-1],...stage.route[i]);
 for(let i=0;i<stage.route.length;i++){
   const [x,y]=stage.route[i],u=sx(x);
   box(u-5,y+6,11,11,1,ink);rect(u-3,y+8,7,7,'#adbdd0');
   rect(u-1,y+10,3,3,ink)
 }
 const [x,y]=stage.route[game.station],c=sx(x),w=round(34*F);
 for(const dx of [-w+10,w-10]){
   oval(c+dx,y+15,6,6,ink);oval(c+dx,y+15,4,4,'#b4d8df');rect(c+dx-1,y+14,3,3,ink)
 }
 box(c-w+2,y+1,w*2-3,15,2,ink);rect(c-w+4,y+4,w*2-7,9,'#d94434');
 box(c-w,y-1,w*2+1,7,1,ink);rect(c-w+2,y+1,w*2-3,3,brass);
 rect(c-w+2,y+1,w*2-3,1,cream);
 for(const dx of [-w+9,w-9])rect(c+dx-1,y+8,3,3,cream);
 for(let i=-3;i<=3;i++)rect(c+game.direction*(2-abs(i)),y+9+i,3,1,'#ffec8e');
 for(const [x,y] of game.tickets)ticket(sx(x),y)
}
Chapters[21]={
 name:'星轨列车',
 levels:[
  train('矿车出发','跳到小车上，等落稳再点小车或按 E。每次前进一站，拿到车票即可进门。',
    [[169,-19],[315,-19]],[[315,-44]],[[116,-65],[167,-47],[374,-78]]),
  train('招手即停','车在对岸。先点一下叫车，跳上来再点一下，到了左岸原地跳起来拿车票。',
    [[171,-25],[314,-25]],[[99,-72]],[[365,-58],[307,-53],[149,-72]],{start:422,door:43}),
  train('空中车站','在第二站停下，原地起跳拿车票。再点车上山，到第三站后跳上高台。',
    [[150,-18],[240,-29],[332,-62]],[[241,-100]],[[107,-64],[156,-50],[361,-102]],{dy:-82,platforms:[[423,-82,89]]}),
  train('错过末班车','连点两次把车调回左岸。每站都有一张票，记得车靠站时原地起跳。',
    [[157,-26],[245,-34],[332,-26]],[[151,-103],[245,-61],[333,-100]],[[94,-74],[245,-105],[396,-83]],{initial:2,phase:3}),
  train('来回一趟','先坐车去左岸拿票，再搭回程车。车到尽头会自动调头。',
    [[170,-22],[321,-22]],[[45,-25],[420,-78]],[[106,-70],[183,-42],[366,-52]],{initial:1,start:392,door:442,phase:3}),
  train('爬坡下坡','从右边上车，第二站别下车，到左端后跳去取票。回程在山顶下车，跳上中央的门。',
    [[157,-12],[253,-51],[336,-16]],[[438,-72],[253,-68],[65,-21]],[[356,-61],[126,-67],[169,-36]],{start:421,door:242,dy:-84,initial:2,platforms:[[244,-84,80]],phase:2}),
  train('换乘小岛','搭矿车上坡，左端和小岛上方各有一张票。去右端时先跳到小岛，再跳去木门。',
    [[135,-21],[263,-61]],[[133,-48],[351,-103]],[[97,-63],[271,-92],[411,-108]],{gap:301,platforms:[[344,-39,59]],door:446,phase:0}),
  train('高架专线','先在右岸原地跳，再坐一站车，向左二段跳摘票。落在左岸后，二段跳上高台。',
    [[162,-15],[303,-28]],[[418,-68],[76,-93]],[[369,-56],[148,-97],[120,-69]],{start:420,door:49,dy:-72,initial:1,platforms:[[56,-72,77]],double:true,phase:4}),
  train('环山取票','车从中间开走了。点三次叫来车，去高处拿票，再到右岸地面取票，最后返回中站进门。',
    [[136,-20],[230,-40],[343,-24]],[[131,-86],[331,-94],[440,-24]],[[90,-44],[230,-62],[392,-86]],{initial:1,door:227,dy:-80,platforms:[[226,-80,71]],phase:4,gap:303}),
  train('四站特快','把车开到左岸再上车。从第一站到第四站，依次跳起拿高票、接低票、再跳一次，最后从右岸搭回程车回左边的门。',
    [[125,-16],[199,-34],[283,-40],[359,-15]],[[206,-100],[275,-69],[357,-93],[445,-23]],[[78,-68],[125,-45],[393,-72]],{initial:3,door:40,start:76,gap:316,phase:3})
 ],
 init(a){
   const {game,stage}=a;
   game.station=stage.initial||0;game.direction=game.station===stage.route.length-1?-1:1;
   game.tickets=stage.tickets.slice();game.platforms.push([]);setTrain(a)
 },
 draw:wagon,
 targets({game,stage}){
   const [x,y]=stage.route[game.station];
   return [{x,y:y+8,id:'car',r:35}]
 },
 tap(a){
   const {p,snd,game,stage,burst}=a;
   const [x,y]=stage.route[game.station];
   const aboard=p.ground&&abs(p.y-y)<1&&abs(p.x-x)<=39;
   game.station+=game.direction;
   if(!game.station||game.station===stage.route.length-1)game.direction*=-1;
   setTrain(a);
   const [cx,cy]=stage.route[game.station];
   if(aboard){p.x=cx;p.y=cy}
   burst(x,y+4,5,[sky,cream]);burst(cx,cy+5,6,[cream,brass]);snd('warp');
   if(aboard)Chapters[21].tick(a)
 },
 tick(a){
   const {p,game,snd,burst}=a;
   for(let i=game.tickets.length-1;i>=0;i--){
     const [x,y]=game.tickets[i];if(!near(p,x,y))continue;
     game.tickets.splice(i,1);burst(x,y,8,[cream,brass]);
     if(game.tickets.length)snd('coin');else done(a)
   }
 }
};

// The twelve stops of the clock are discrete. Walking off or jumping clears
// the pressure plate, so a player can adjust by waiting for each landing.
const clockPos=Array.from({length:12},(_,i)=>[round(21*Math.sin(i*Math.PI/6)),round(-21*Math.cos(i*Math.PI/6))]);
function dial(x,y,hand,goal,unlocked){
 box(x-22,y-27,45,52,3,ink);
 box(x-26,y-21,53,43,3,ink);
 box(x-24,y-19,49,39,2,brass);
 box(x-20,y-25,41,48,2,brass);
 box(x-21,y-21,43,43,4,cream);
 box(x-18,y-24,37,49,3,cream);
 box(x-24,y-18,49,37,3,cream);
 for(let j=0;j<12;j++){
   const [u,v]=clockPos[j];
   if(j===goal){
     box(x+u-5,y+v-5,11,11,2,ink);
     box(x+u-3,y+v-3,7,7,1,unlocked?mint:'#ff9a24')
   }else rect(x+u-1,y+v-1,3,3,ink)
 }
 const [dx,dy]=clockPos[hand];
 for(let i=0;i<=14;i++)rect(x+dx*i/18-1,y+dy*i/18-1,3,3,unlocked?'#07815d':'#2262b3');
 box(x-4,y-4,9,9,2,ink);rect(x-2,y-2,5,5,brass)
}
function plate(x,y,n,active){
 const i=n>0?1:0,w=abs(n);
 box(x-17,y-3,35,5,1,ink);
 const top=y-(active?8:12);
 box(x-15,top,31,y-top,2,ink);
 rect(x-13,top+2,27,y-top-4,colors[i][0]);
 rect(x-13,top+1,27,2,colors[i][1]);
 for(let j=0;j<w;j++)rect(x-1+6*j-3*(w-1),top+3,3,3,cream)
}
function tower(name,hint,time,goal,dials,stars,more={}){
 return level(name,hint,stars,{time,goal,dials,phase:4,...more})
}
Chapters[22]={
 name:'齿轮钟楼',
 levels:[
  tower('敲响两点','让指针指向金色方块。蓝板每个白点代表前进一格。踩一次，再原地跳一次，正好两格。',
   0,2,[[194,0,1]],[[126,-21],[194,-75],[302,-40]]),
  tower('一大一小','左板加二，右板加一。从九点出发，分别踩一次就到十二点。亮绿后木门就开了。',
   9,0,[[139,0,2],[338,0,1]],[[105,-23],[235,-77],[382,-39]],{gap:102,door:444}),
  tower('倒走三格','红板每个白点代表后退一格。在右边红板上连踩三次，指针就会从一点回到十点。',
   1,10,[[308,0,-1],[138,0,2]],[[388,-26],[311,-73],[196,-73]],{start:425,door:58,gap:93,phase:3}),
  tower('浮岛报时','从八点到两点要走六格。只踩中间岛上的三点蓝板两次就够了。',
   8,2,[[224,-31,3]],[[122,-59],[217,-77],[317,-99]],{start:47,door:431,platforms:[[224,-31,87]],gap:215,phase:3}),
  tower('进四退一','先踩左边的蓝板两次前进四格。过了山谷，再踩红板倒退一格。到三点时开门。',
   0,3,[[117,0,2],[336,0,-1]],[[114,-72],[237,-69],[399,-21]],{gap:109,start:43,door:436,phase:1}),
  tower('跳过红板','从右边起步，跳过途中两块红板。最左边的蓝板踩两次，再跳上台阶，从高处进门。',
   4,8,[[381,0,-1],[187,0,-2],[47,0,2]],[[360,-75],[207,-72],[117,-77]],{start:446,door:237,dy:-77,platforms:[[123,-44,83],[229,-77,92]],phase:2}),
  tower('三阶连动','三级台阶依次前进两格，后退一格，再前进三格。注意每块板只踩一次。',
   11,3,[[144,-27,2],[242,-56,-1],[347,-46,3]],[[95,-73],[197,-86],[385,-87]],{start:45,door:440,platforms:[[144,-27,79],[242,-56,85],[347,-46,61]],gap:302,phase:0}),
  tower('谷底调时','走下草地落在低台上。先踩两次红板倒退四格，再到高台上踩蓝板一次前进一格。',
   5,2,[[188,21,-2],[306,-21,1]],[[102,-29],[240,-47],[359,-77]],{start:52,door:426,platforms:[[188,21,70],[306,-21,80]],gap:228,phase:0}),
  tower('转过一圈','需要前进九格。左岸蓝板踩两次，跳上低岛左侧，避开红板。从高门顶端跳到右岸蓝板，再返回中央进门。',
   6,3,[[63,0,3],[431,0,3],[233,-23,-1]],[[65,-65],[178,-90],[340,-73]],{start:104,door:248,dy:-73,gap:218,platforms:[[232,-23,105],[249,-73,92]],phase:3}),
  tower('午夜钟声','先踩起点身后的红板两次，把五点退到一点。再按顺序踩左岛蓝板、右岛红板、右岸红板，回到十二点。最后跳上中央的高门。',
   5,0,[[30,0,-2],[154,-34,3],[324,-36,-1],[434,0,-3]],[[99,-61],[253,-108],[391,-104]],{start:82,door:243,dy:-82,gap:288,platforms:[[154,-34,68],[243,-82,72],[324,-36,66]],phase:3})
 ],
 init({game,stage}){game.hand=stage.time;game.plate=-1},
 tick(a){
   const {stage,game,p,burst,snd}=a;
   if(!game.locked)return;
   if(!p.ground){game.plate=-1;return}
   for(let i=0;i<stage.dials.length;i++){
     const [x,y,step]=stage.dials[i];
     if(abs(p.x-x)>17||abs(p.y-y)>1)continue;
     if(game.plate!==i){
       game.plate=i;game.hand=(game.hand+step+12)%12;
       burst(x,y-8,7,colors[step>0?1:0]);
       if(game.hand===stage.goal)done(a);else snd('switch')
     }
     return
   }
   game.plate=-1
 },
 draw({stage,game,sx}){
   dial(sx(stage.dy?355:240),-139,game.hand,stage.goal,!game.locked);
   stage.dials.forEach(([x,y,n],i)=>plate(sx(x),y,n,game.plate===i))
 }
};
})();
