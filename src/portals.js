// The star rings and the mirrored world both use physical contacts, so either
// thumb controls or the keyboard can be used for all of the puzzles.
(() => {
'use strict';
const {cos,sin,round,abs}=Math;
const ink='#2c2742';
const rings=[
 ['#047581','#37dcca','#caffef'],
 ['#942971','#ff75a3','#ffead0'],
 ['#6334c4','#b693ff','#fffff0']
];

function ring(x,y,n,t,used){
 const {oval,rect,sparkle}=Art;
 const [deep,neon,light]=rings[n];
 if(used){
   oval(x,y,6,6,ink);oval(x,y,5,5,deep);
   for(let j=-1;j<2;j++)rect(x-3+j,y+j,2,2,light);
   for(let j=0;j<5;j++)rect(x-2+j,y+2-j,2,2,light);
   return;
 }
 Art.sprite('portal'+n,x-15,y-19,31,39,()=>{
 const x=15,y=19;
 oval(x,y,15,19,ink);oval(x,y,13,17,deep);oval(x,y,12,16,neon);
 oval(x,y,10,14,light);oval(x,y,9,13,deep);oval(x,y,8,12,'#37235a');
 });
 for(let k=0;k<3;k++){
   const a=t*2.8+k*2.094;
   for(let i=0;i<7;i++){
     const angle=a-i*.39,d=7-i*.77;
     rect(x+cos(angle)*d-1,y+sin(angle)*d*1.45-1,2,2,i===0?light:neon);
   }
   const b=-t*1.4+k*2.094;
   sparkle(x+round(12*cos(b)),y+round(16*sin(b)),k===0?2:1,light)
 }
 // Matching counts, as well as colors, distinguish the pairs.
 for(let i=0;i<=n;i++){
   const a=x+6*i-3*n;
   oval(a,y-18,3,3,ink);oval(a,y-18,2,2,light)
 }
}
function portal(name,hint,start,door,gap,links,stars,extra={}){
 return {name,hint,start,door,gap,links,stars,locked:true,...extra}
}
function resetRings({game,stage}){
 game.used=stage.links.map(()=>false);game.locked=true;
}
Chapters[4]={
 name:'星环驿站',
 levels:[
   portal('星环初遇','走进蓝色光环，芽芽会从另一侧出现。每对光环只能用一次。',44,447,190,
     [[[123,-17],[355,-17]]],[[80,-25],[385,-24],[411,-64]]),
   portal('背后有路','先往左找光环。传到高空后，稍等一下，落到草地再往门边跳。',95,431,210,
     [[[33,-17],[365,-94]]],[[68,-71],[370,-49],[406,-68]]),
   portal('举头望星','往右跳进空中的光环。落地后，向左去找门。',53,354,184,
     [[[118,-81],[448,-17]]],[[75,-35],[424,-73],[385,-64]]),
   portal('失足有喜','不要急着起跳。走出左边的草地，落进山谷里的光环。',56,433,236,
     [[[166,18],[377,-89]]],[[56,-68],[108,-24],[388,-37]]),
   portal('绕个远路','木门就在身后，却要先去对岸。穿过蓝环和粉环，从小岛往左跳回来。',79,38,206,
     [[[132,-17],[349,-17]],[[439,-17],[221,-73]]],
     [[95,-56],[392,-29],[211,-111]],{platforms:[[221,-56,65]],tall:true}),
   portal('半空换乘','从右往左走，先用粉环上小岛，再从岛上跳进左上方的蓝环。',430,42,222,
     [[[169,-108],[124,-17]],[[374,-17],[249,-60]]],
     [[414,-73],[278,-77],[87,-63]],{platforms:[[249,-43,90]],tall:true}),
   portal('先上再下','眼前的光环能把你送上高台。站稳后一直向右走出平台，落进下面的光环。',48,432,254,
     [[[98,-17],[207,-89]],[[324,14],[388,-17]]],
     [[74,-65],[232,-106],[403,-73]],{platforms:[[207,-72,66]],tall:true}),
   portal('越过近路','先跳过地上的蓝环，进入空中的粉环。落地后再走回蓝环，去最右边。',43,432,72,
     [[[110,-17],[355,-17]],[[200,-74],[49,-82]]],
     [[88,-69],[153,-59],[388,-68]]),
   portal('环环相扣','先向左走进蓝环，再向右找粉环。到了右岸，跳进高处的紫环，回到中间的门。',98,240,210,
     [[[36,-17],[147,-64]],[[188,-64],[361,-17]],[[433,-78],[309,-74]]],
     [[74,-75],[161,-107],[390,-64]],{platforms:[[167,-47,99],[274,-57,115]],dy:-57,tall:true}),
   portal('星环大回转','从左岸跳进蓝环，站在浮岛上走进紫环。落到右岸后往左走，掉进粉环，回左边开门。',68,36,208,
     [[[133,-76],[201,-55]],[[302,17],[104,-17]],[[265,-55],[417,-91]]],
     [[94,-59],[231,-108],[373,-27]],{platforms:[[230,-38,94]],tall:true})
 ],
 init:resetRings,reset:resetRings,
 tick({p,game,stage,burst,snd}){
   for(let i=0;i<stage.links.length;i++){
     if(game.used[i])continue;
     const pair=stage.links[i];
     const side=pair.findIndex(([x,y])=>abs(p.x-x)<16 && abs(p.y-17-y)<21);
     if(side<0)continue;
     const [x,y]=pair[1-side];
     game.used[i]=true;game.locked=game.used.includes(false);
     burst(...pair[side],13,rings[i]);burst(x,y,15,rings[i]);snd('warp');
     p.x=x;p.y=y+17;p.vy=0;p.ground=false;p.coyote=0;p.second=false;
     break;
   }
 },
 draw({stage,game,t,sx}){
   stage.links.forEach((pair,i)=>{
     for(const [x,y] of pair)ring(sx(x),y,i,t,game.used[i])
   })
 }
};

// The upper sprout mirrors the player's displacement in both axes. Blue
// crystals belong to the reflection and pink crystals to the real sprout.
const rail=-149;
const frost=['#2fa0cc','#78ebfb','#ecffff'],rose=['#d14f63','#ff9482','#ffefd1'];
function gem(x,y,palette,done,t){
 const {rect,oval,sparkle}=Art;
 const [shade,fill,light]=palette;
 if(done){
   oval(x,y,4,4,ink);oval(x,y,3,3,shade);sparkle(x,y,2,light);return
 }
 y+=round(sin(t*3+x)*1.5);
 oval(x,y,13,13,fill+'45');
 for(let j=-10;j<=10;j++){
   const r=round((10-abs(j))*.76);
   rect(x-r-1,y+j,2*r+3,1,ink);
   if(r>0){
     rect(x-r,y+j,r*2+1,1,j>0?shade:fill);
     rect(x-r,y+j,r,1,j>0?fill:light);
   }
 }
 sparkle(x-3,y-3,2,'#fff');sparkle(x+10,y-8,round(sin(t*5)+1),light)
}
function echo(name,hint,start,door,gap,ice,stars,extra={}){
 return {name,hint,start,door,gap,ice,stars,tall:true,locked:true,...extra}
}
function reflected({p,game}){
 return game.frozen||{x:480-p.x,y:rail-Math.max(-111,p.y)}
}
function near(pos,[x,y],offset=16){
 return abs(pos.x-x)<22&&abs(pos.y+offset-y)<24
}
function light(a,x,y,color){
 a.snd('switch');a.burst(x,y,12,color)
}
function resetMirror({game,stage}){
 game.frozen=null;
 if(stage.plates){
   game.paired=0;game.locked=true;
   game.platforms=(stage.platforms||[]).map(row=>row.slice())
 }
}
Chapters[8]={
 name:'镜影双生',
 levels:[
   echo('倒挂的朋友','影芽和你左右相反。让它碰到两颗蓝水晶，木门就会打开。',60,422,0,
     [[320,-132],[179,-132]],[[120,-24],[223,-66],[340,-20]]),
   echo('两头照应','先往左退，让影芽点亮最右边的水晶。再朝右跳过山谷，碰亮悬空的蓝水晶。',110,414,100,
     [[437,-132],[258,-69]],[[141,-27],[213,-59],[303,-36]]),
   echo('低头摘月','从右往左跳上浮岛。影芽也会靠近下方的水晶。站稳后，从小岛左侧跳去木门。',411,53,218,
     [[124,-133],[259,-91],[430,-133]],[[394,-29],[296,-72],[157,-107]],{platforms:[[240,-43,94]]}),
   echo('移形换位','向右走，点亮蓝水晶。点一下倒挂的影芽或按 E，就能和它左右换位。到对岸再跳一下。',58,433,218,
     [[375,-133],[119,-70]],[[114,-33],[332,-27],[391,-63]],{swap:true}),
   echo('空中借位','站到左边的浮岛边缘，原地跳起来，在最高点点影芽或按 E，落在另一边的高台。',78,415,224,
     [[368,-75],[113,-85]],[[110,-52],[328,-77],[56,-67]],{swap:true,platforms:[[394,-46,128]],dy:-46}),
   echo('折返入镜','门和你在同一侧。先换到左边，跳着让影芽碰到右下方的蓝水晶，再换回来上台阶。',357,437,192,
     [[415,-70],[77,-93]],[[121,-24],[80,-69],[377,-72]],{swap:true,platforms:[[408,-41,103]],dy:-41}),
   echo('留个影子','先向右走，让影芽碰到蓝水晶。点水晶或按 E 定住它，自己再去碰粉水晶。',52,430,0,
     [[347,-132]],[[106,-31],[222,-71],[368,-26]],{plates:[[313,-20]]}),
   echo('冰桥初现','对准右上角的蓝水晶，点它或按 E 冻住影芽。跳上出现的冰桥，再跳去碰粉水晶。',64,420,235,
     [[373,-132]],[[127,-67],[245,-51],[360,-79]],{plates:[[364,-19]],walkways:[[241,-20,100]]}),
   echo('双重约定','从右边出发，先让影芽站在第一颗蓝水晶上，点它定住。碰粉水晶解冻后，再配对一次。',440,47,0,
     [[112,-132],[288,-132]],[[394,-73],[241,-22],[126,-61]],
     {plates:[[229,-68],[99,-23]]}),
   echo('搭桥摘星','先在左岸定住影芽，跳上冰台碰粉水晶。再从台上走到第二颗蓝水晶下方，定住它，跳上第二座冰台。',50,440,276,
     [[393,-132],[276,-103]],[[152,-76],[308,-91],[391,-34]],
     {plates:[[180,-47],[345,-66]],walkways:[[190,-30,88],[322,-48,83]]})
 ],
 init(a){
   a.game.lit=a.stage.ice.map(()=>false);
   resetMirror(a)
 },
 reset:resetMirror,
 targets(a){
   const {stage,game}=a,copy=reflected(a);
   if(stage.swap)return [{x:copy.x,y:copy.y+16,id:'swap',r:29}];
   if(!stage.plates||!game.locked)return [];
   const [x,y]=stage.ice[game.paired];
   return [{x,y,id:'hold',r:30},{x:copy.x,y:copy.y+16,id:'hold',r:23}]
 },
 tap(a,id){
   const {stage,game,p}=a;
   if(id==='swap'){
     a.burst(p.x,p.y-15,9,frost);
     p.x=480-p.x;p.face*=-1;p.ground=false;p.coyote=0;
     a.burst(p.x,p.y-15,10,frost);a.snd('warp');return
   }
   if(!game.locked||!stage.plates||game.frozen)return;
   const i=game.paired,[x,y]=stage.ice[i];
   if(!near(reflected(a),stage.ice[i])){
     a.burst(x,y,5,rose);a.snd('click');return
   }
   game.frozen={x,y:y-16};light(a,x,y,frost);
   if(stage.walkways)game.platforms.push(stage.walkways[i].slice())
 },
 tick(a){
   const {stage,game,p}=a;
   if(!game.locked)return;
   if(stage.plates){
     const i=game.paired;
     if(game.frozen&&near(p,stage.plates[i],-16)){
       light(a,...stage.plates[i],rose);game.frozen=null;
       game.paired++;game.locked=game.paired<stage.plates.length
     }
   }else{
     stage.ice.forEach((crystal,i)=>{
       if(!game.lit[i]&&near(reflected(a),crystal)){
         game.lit[i]=true;light(a,...crystal,frost)
       }
     });
     game.locked=game.lit.includes(false)
   }
   if(!game.locked){a.snd('unlock');a.burst(game.door,game.dy-25,11,frost)}
 },
 draw(a){
   const {stage,game,p,t,ctx,sx}=a;
   const {rect,box,sparkle}=Art;
   const l=sx(15),w=sx(465)-l;
   box(l,rail-6,w,7,2,ink);
   rect(l+2,rail-5,w-4,5,'#397eb2');rect(l+2,rail-2,w-4,2,frost[1]);
   for(let j=6;j<w-4;j+=17){
     rect(l+j,rail-4,6,2,frost[2]);rect(l+j+6,rail-3,5,1,frost[1]);
     if(j%3===0)sparkle(l+j,rail-6,1+round(sin(t*3+j)))
   }
   if(stage.walkways){
     stage.walkways.forEach(([x,y,width],i)=>{
       const left=sx(x-width/2),right=sx(x+width/2);
       if(i>=game.platforms.length){
         for(let j=left;j<right;j+=8)rect(j,y,4,2,'#fffdf5a0');
         return
       }
       box(left,y,right-left,12,1,ink);
       rect(left+1,y+1,right-left-2,10,frost[0]);
       rect(left+1,y+1,right-left-2,7,frost[1]);
       rect(left+2,y+1,right-left-4,2,frost[2]);
       for(let j=left+8;j<right-5;j+=14){
         for(let k=0;k<5;k++)rect(j-k,y+2+k,3,1,frost[2])
       }
     })
   }
   const copy=reflected(a),cx=sx(copy.x);
   ctx.save();
   ctx.translate(cx,round(copy.y));ctx.scale(1,-1);
   ctx.globalAlpha=.68;
   Art.hero(0,0,-p.face,game.frozen?0:t,!game.frozen&&!!p.vx,!game.frozen&&!p.ground,false);
   ctx.globalAlpha=.25;Art.oval(0,-18,16,19,'#74ecff');
   ctx.restore();
   if(stage.swap){
     for(let j=0;j<3;j++)sparkle(cx+round(19*cos(t*3+j*2.09)),copy.y+16+round(17*sin(t*3+j*2.09)),2,'#f4ffff')
   }
   if(stage.plates){
     if(!game.locked)return;
     const i=game.paired,[x,y]=stage.ice[i];
     if(game.frozen){
       for(let k=0;k<4;k++){
         const dx=k%2?1:-1,dy=k<2?1:-1;
         rect(cx+dx*18,y+dy*17,2,dy*6,frost[2]);rect(cx+dx*18,y+dy*22,-dx*6,2,frost[2])
       }
     }else{
       gem(sx(x),y,frost,false,t);
       if(near(copy,stage.ice[i]))sparkle(sx(x)+12,y+7,3,'#fff')
     }
     gem(sx(stage.plates[i][0]),stage.plates[i][1],rose,false,t)
   }else stage.ice.forEach(([x,y],i)=>gem(sx(x),y,frost,game.lit[i],t))
 }
};
})();
