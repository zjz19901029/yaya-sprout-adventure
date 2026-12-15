// Floating islands, the wooden switchboard, and the final festival.
(() => {
'use strict';
const {rect,box,oval,sparkle}=Art;
const ink='#38233d';
const {round,sin,abs}=Math;
function steps(name,hint,gap,platforms,stars,pedals,options={}){
 return {name,hint,gap,platforms,stars,pedals,locked:pedals.length>0,tall:true,...options}
}
function resetPads({game,stage}){
 game.pressed=stage.pedals.map(()=>false)
}
function checkPads({p,game,stage,burst,snd}){
 if(!p.ground||!game.locked)return;
 stage.pedals.forEach(([x,y],j)=>{
   if(!game.pressed[j]&&abs(p.x-x)<20&&abs(p.y-y)<2){
     game.pressed[j]=true;
     game.locked=game.pressed.includes(false);
     burst(x,y-6,11,['#fa5a63','#ffff6e','#e6ffbf']);
     snd(game.locked?'switch':'unlock')
   }
 })
}
function paintPads({game,stage,t,sx}){
 stage.pedals.forEach(([x,y],j)=>{
   Art.pad(sx(x),y,game.pressed[j]);
   if(!game.pressed[j]){
     const h=round(y-18+sin(t*4+j)*2);
     for(let k=-3;k<=3;k++){
       rect(sx(x)+k,h-abs(k),1,4,ink);
       if(abs(k)<3)rect(sx(x)+k,h+1-abs(k),1,2,'#ff9150')
     }
   }else sparkle(sx(x),y-8,2,'#d3ff79')
 })
}
Chapters[2]={
 name:'浮岛小径',init:resetPads,tick:checkPads,draw:paintPads,
 levels:[
  steps('半路歇脚','跳到中间的草台上，等双脚落稳后，再跳向右岸。',220,
    [[240,-24,88]],[[144,-62],[240,-50],[334,-64]],[]),
  steps('踩一脚吧','踩下浮岛的红按钮。变绿后就可以放心离开，它会记住你。',190,
    [[221,-36,78]],[[137,-61],[268,-97],[352,-32]],[[221,-36]],{start:54}),
  steps('步步登高','踩完两个按钮，站在第二层平台上，向右跳进高处的木门。',0,
    [[172,-37,78],[269,-77,77],[394,-81,109]],[[103,-61],[214,-94],[320,-114]],[[172,-37],[269,-77]],{dy:-81,door:405}),
  steps('从右出发','门在左边。先往左跳上近处的小岛，再跳向第二座小岛，踩亮两个按钮。',260,
    [[177,-45,66],[295,-15,73]],[[104,-103],[217,-103],[350,-67]],[[177,-45],[295,-15]],{start:416,door:52,phase:0}),
  steps('绕回原点','先去右岸踩按钮，再踩中央的按钮。最后回到左边的木门。',206,
    [[238,-31,92]],[[120,-68],[198,-64],[364,-30]],[[420,0],[238,-31]],{start:103,door:42,phase:0}),
  steps('地下一层','中间的浮台藏在草地下方。往前走，让芽芽落在低处，再往右上方跳。',188,
    [[196,25,84],[294,-16,76]],[[109,-26],[249,-37],[348,-67]],[[194,25],[296,-16]],{phase:0}),
  steps('高处藏门','先踩草地正中的按钮，再踩两侧浮台上的按钮。最后从任意一侧跳到中央的高门。',0,
    [[95,-37,70],[233,-78,106],[365,-38,66]],[[152,-103],[310,-66],[412,-24]],[[230,0],[365,-38],[95,-37]],{door:233,dy:-78,start:157,phase:1}),
  steps('高低错落','在每座小岛的中央踩下按钮。跳向高岛时，飞到按钮上方就松开方向键。',300,
    [[151,-23,63],[240,-81,56],[335,-34,72]],[[101,-56],[204,-108],[392,-92]],[[151,-23],[240,-81],[335,-34]],{start:44,door:434,phase:1}),
  steps('空中转弯','利用二段跳踩下高处按钮。站到对岸后，回头再跳到浮岛上方的木门。',240,
    [[240,-82,106]],[[94,-67],[165,-109],[365,-71]],[[408,0],[211,-82]],{start:53,double:true,door:268,dy:-82,phase:2}),
  steps('五岛巡礼','记得看起点身后。五个按钮全部变绿后，跳上中央最高的岛。',285,
    [[154,-35,70],[240,-82,70],[327,-37,76]],[[107,-67],[202,-93],[377,-84]],[[32,0],[154,-35],[240,-82],[327,-37],[443,0]],
    {start:85,door:240,dy:-82,phase:2})
 ]
};
const digits=['010110010010111','111001111100111','111001111001111','101101111001001','111100111001111'];
function bits(state){return Array.from(state,bit=>bit==='1')}
function circuit(name,hint,state,kind,gap,platforms,stars,options={}){
 return {name,hint,state,kind,numberTap:true,locked:true,gap,platforms,stars,tall:true,...options}
}
function switchAt(stage,i){return 240+(i-(stage.state.length-1)/2)*63}
function initSwitches({game,stage}){game.lights=bits(stage.state);game.locked=true}
function targets({game,stage}){
 const order=game.lights.map((_,i)=>i);
 // E cycles the cursor. A number key can also press the exact switch.
 const cursor=game.cursor||0;
 return order.map(i=>(i+cursor)%order.length).map(id=>({x:switchAt(stage,id),y:-151,id,r:22}))
}
function flip({stage,game,burst,snd},id){
 if(id<0||id>=game.lights.length||!game.locked)return;
 const count=game.lights.length;
 game.cursor=(id+1)%count;
 for(let j=0;j<count;j++){
   const d=abs(j-id);
   const changed=stage.kind==='solo'?d===0:stage.kind==='pair'?j===id||j===(id+1)%count:
      stage.kind==='side'?d===1:d<=1;
   if(changed)game.lights[j]=!game.lights[j]
 }
 game.locked=game.lights.includes(false);
 burst(switchAt(stage,id),-151,8,['#fffabc','#f6c341','#9cffe3']);snd(game.locked?'switch':'unlock')
}
function switchArt({stage,game,sx,t}){
 const y=-151,lights=game.lights;
 const lo=sx(switchAt(stage,0)),hi=sx(switchAt(stage,lights.length-1));
 box(lo-19,y-14,hi-lo+38,29,3,ink);
 rect(lo-16,y-12,hi-lo+32,24,'#865039');
 rect(lo-15,y-12,hi-lo+30,3,'#e6a256');
 rect(lo-15,y+8,hi-lo+30,4,'#562e38');
 lights.forEach((on,i)=>{
   const x=sx(switchAt(stage,i));
   box(x-14,y-14,29,29,3,ink);
   box(x-12,y-12,25,24,2,on?'#158668':'#505578');
   box(x-12,y-12,25,21,2,on?'#79f7a8':'#acaed4');
   rect(x-9,y-12,19,2,on?'#edffb3':'#e5e5fc');
   for(let k=0;k<15;k++)if(digits[i][k]==='1')rect(x-4+3*(k%3),y-8+3*Math.floor(k/3),3,3,ink);
   oval(x,y+12,4,3,ink);oval(x,y+12,2,1,on?'#a7ff58':'#737a92');
   if(!game.locked) sparkle(x+12,y-11,round(2+sin(t*3+i)))
 })
}
Chapters[6]={
 name:'积木工坊',init:initSwitches,targets,tap:flip,draw:switchArt,
 levels:[
  circuit('绿灯启程','点一下灰色方块，让它变绿，门就开了。也可以按方块上的数字键。','01','solo',106,[],[[180,-60],[243,-80],[309,-40]]),
  circuit('漏了两块','每个方块只控制自己。点亮灰色的一号和三号，再跳上浮台。','010','solo',215,[[232,-18,83]],[[90,-22],[200,-59],[344,-55]],{phase:4}),
  circuit('手拉手','按一次会翻转自己和右邻，最右边会连到左边。现在只要按一号。','001','pair',0,[[168,-44,86],[303,-84,114]],[[130,-70],[223,-80],[59,-27]],{door:307,dy:-84,phase:4}),
  circuit('首尾相连','一个方块会翻转自己和右邻。最后一块的右邻就是第一块！从四号试起。','0110','pair',200,[[189,-36,60],[305,-19,59]],[[106,-95],[234,-83],[393,-38]],{start:408,door:61}),
  circuit('隔一个按','每次都翻转一对相邻方块。重玩后，按一号、三号，就能一次点亮四个。','0000','pair',274,[[180,-34,68],[303,-43,72]],[[112,-67],[244,-92],[389,-107]],{start:62}),
  circuit('左右开弓','这次按下的方块不变，只有左右两边翻转。从初始状态按二号。','0101','side',220,[[221,8,90]],[[118,-63],[222,-27],[349,-52]],{phase:1}),
  circuit('中间留白','按下的方块不变，只翻转左右邻居。重玩后按二号、三号。别忘了跳上高台。','0000','side',0,[[315,-44,90],[200,-80,92]],[[307,-65],[257,-96],[384,-58]],{start:410,door:189,dy:-80,phase:1}),
  circuit('一带三','按动自己和左右两边，一次翻转三块。初始状态按三号，走左边的台阶上门。','10001','trio',0,[[119,-40,80],[242,-78,96]],[[72,-34],[168,-28],[331,-22]],{start:393,door:230,dy:-78,phase:2}),
  circuit('两头点火','按动自己和相邻的方块。重玩后按一号、五号，跳两次到小岛再跳向左岸。','00100','trio',264,[[239,-39,80]],[[107,-66],[211,-87],[345,-58]],{start:427,door:56,phase:3}),
  circuit('连锁反应','每个方块连着左右两边。初始状态依次按一、三、五，会把中间两侧的变化抵消。','01010','trio',292,[[150,-31,72],[244,-64,72],[345,-36,76]],[[92,-54],[197,-80],[386,-95]],{start:40,door:434,phase:3})
 ]
};
// The last ten stages bring back a familiar rule in a different route.
const finalRoute=[
 {...steps('回旋踏板','跳到中间浮台，再到左岸。在岸上向左走到底，踩完三个按钮，回头登上高门。',232,
   [[240,-35,90],[99,-80,93]],[[394,-22],[302,-82],[172,-76]],[[418,0],[240,-35],[32,0]],
   {start:365,door:111,dy:-80,phase:0}),source:2},
 {source:3,name:'灯火归途',hint:'往左跳上浮台，按顺序点亮灯笼。到左岸后，借二段跳回到中央的高门。',
  start:431,door:236,dy:-77,gap:298,platforms:[[151,-28,63],[235,-77,78],[330,-35,76]],double:true,phase:3,
  lamps:[[335,-56],[290,-120],[154,-50],[40,-22],[179,-97]],stars:[[371,-64],[264,-96],[109,-74]]},
 {source:4,name:'落星中转',hint:'先走下悬崖，落入蓝环。站到浮岛上后向右跳进粉环，落地往左走，跳进紫环。',
  start:40,door:62,dy:-50,gap:234,phase:2,platforms:[[226,-33,86],[65,-50,75]],
  links:[[[155,13],[208,-86]],[[299,-106],[431,-76]],[[362,-72],[71,-89]]],stars:[[94,-22],[231,-59],[422,-22]]},
 {source:5,name:'花雨回廊',hint:'门在最右边的高处。从右岸开始，沿着露珠的路线折返。最左边那滴会打开木门下的花。',start:418,door:420,dy:-81,gap:268,phase:4,
  drops:[[377,-22,300,-34,78],[272,-84,181,-46,76],[68,-28,420,-81,85]],
  stars:[[347,-63],[231,-100],[138,-65]]},
 {...circuit('星盘逆转','按下方块会翻转左右两块，自己不变。初始状态按二、三、四，走到左边的门前。','00100','side',266,[[167,-40,76],[289,-29,82]],[[112,-100],[253,-96],[379,-61]],{start:423,door:58,phase:2}),source:6},
 {source:7,name:'月落日升',hint:'先点「月」字，再点月亮。落叶代表落下，接着点秋叶、「日」字和太阳。开门后，走上方的浮桥。',gap:268,phase:1,platforms:[[181,-33,70],[292,-53,86]],
  titleTap:true,pictures:['sun','leaf','rain','moon'],answer:[-1,3,1,-3,0],stars:[[139,-76],[211,-66],[374,-113]]},
 {source:8,name:'冰上倒影',hint:'从右岸出发，影芽与蓝水晶重合时点水晶，再往左跳到冰桥上碰粉水晶。三次配对后走向左边的木门。',start:427,door:42,gap:299,phase:3,
  ice:[[69,-132],[151,-110],[243,-85]],plates:[[335,-43],[253,-79],[146,-57]],walkways:[[329,-23,83],[239,-47,64],[149,-33,78]],
  stars:[[379,-68],[288,-90],[102,-94]]},
 {source:9,name:'乘风登月',hint:'借左风过河，换上升气流拿下左岸的羽毛，再顺着右风回来。最后用上升气流跳上高台。',start:410,door:416,dy:-82,gap:212,phase:3,
  wind:1,feathers:[[272,-78,-1],[59,-111,0],[202,-78,1]],platforms:[[415,-82,90]],stars:[[337,-49],[80,-59],[375,-23]]},
 {name:'双重机关',hint:'先把方块变绿，每次翻转自己和右邻，初始状态按二、四。再踩下三座浮岛上的红色按钮。',
  state:'10000',kind:'pair',numberTap:true,start:49,gap:308,door:436,phase:2,
  pedals:[[136,-36],[240,-65],[347,-26]],platforms:[[136,-36,66],[240,-65,74],[347,-26,70]],stars:[[84,-59],[198,-101],[389,-78]]},
 {name:'百花齐放',hint:'点标题里的「花」唤醒露珠。碰露珠让花朵开放，踩亮每朵花上的按钮，最后跳到山顶进门。',
  titleTap:true,start:49,gap:304,door:427,dy:-85,phase:4,
  drops:[[76,-62,145,-25,74],[193,-85,240,-51,76],[301,-106,336,-69,77],[384,-99,427,-85,77]],
  pedals:[[145,-25],[240,-51],[336,-69]],stars:[[120,-73],[242,-92],[342,-113]]}
].map(obj=>({tall:true,locked:true,...obj}));
Chapters[10]={
 name:'星光庆典',levels:finalRoute,
 init(a){
   if(a.stage.state)initSwitches(a);else Chapters[5].init(a);
   resetPads(a);a.game.awake=false
 },
 targets(a){return a.stage.state&&!a.game.awake?targets(a):[]},
 tap(a,id){
   if(a.game.awake||!a.stage.state)return;
   flip(a,id);
   if(!a.game.locked){a.game.awake=true;a.game.locked=true}
 },
 title({game,burst,snd},i){
   if(game.awake)return;
   if(i!==1){snd('click');return}
   game.awake=true;snd('unlock');burst(75,-56,21)
 },
 tick(a,dt){
   if(!a.game.awake)return;
   if(a.stage.drops)Chapters[5].tick(a,dt);
   a.game.locked=a.game.pressed.includes(false);
   checkPads(a);
   if(a.game.age?.includes(0))a.game.locked=true
 },
 draw(a){
   const {stage,game,sx,t}=a;
   if(stage.state)switchArt(a);
   if(!game.awake){
     if(stage.drops)for(let i=0;i<4;i++){
       const x=sx(stage.drops[i][0]),y=stage.drops[i][1];
       for(let j=0;j<4;j++)oval(x+[0,6,0,-6][j],y+[-6,0,6,0][j],4,4,'#ff7093');
       oval(x,y,4,4,'#ffdc5b');sparkle(x+9,y-8,round(1.8+sin(t*4+i)))
     }
     return
   }
   if(stage.drops)Chapters[5].draw(a);
   paintPads({...a,stage:{pedals:stage.pedals.filter((_,i)=>!game.age||game.age[i])}})
 }
};
})();
