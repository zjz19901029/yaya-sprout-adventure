// Music puzzles. Every audible cue has a shape or number counterpart.
(() => {
'use strict';
const {rect,box,oval,sparkle}=Art;
const {abs,round}=Math;
const ink='#30243c',ivory='#fff7d3',gold='#ffcf43',mint='#5dffc2';
const tones=['#ff7d74','#ffbd58','#9cdf6a','#64dfff','#d09bff'];
const digit=['010110010010111','111001111100111','111001111001111','101101111001001','111100111001111'];
function number(x,y,n,scale=1,color=ink){
  const row=digit[n-1],l=x-Math.floor(scale*1.5),top=y-Math.floor(scale*2.5);
  for(let i=0;i<15;i++)if(row[i]==='1')rect(l+i%3*scale,top+Math.floor(i/3)*scale,scale,scale,color);
}
function note(x,y,color){
  rect(x+2,y-9,2,10,color);rect(x+2,y-9,5,3,color);oval(x,y,3,2,color);
}
function scene(name,hint,start,door,gap,stars,opts){
  return {name,hint,start,door,gap,stars,tall:true,locked:true,...opts}
}
// 15. Each landing or move to a different key plays one note.
function piano(name,hint,start,door,gap,stars,keys,score,opts){
  return {...scene(name,hint,start,door,gap,stars,opts),keys,score:[...score].map(Number)}
}
Chapters[15]={
 name:'琴键小径',
 levels:[
  piano('琴键初声','看上方的谱子，按顺序踩地上的琴键。接着跳向木门。',46,431,0,
    [[96,-29],[231,-27],[366,-77]],[[161,0],[288,0]],'12',{phase:0}),
  piano('倒放唱片','从右往左依次踩三、二、一号键，最后往左跳进门。',436,45,0,
    [[393,-28],[259,-79],[86,-55]],[[143,0],[238,0],[342,0]],'321',{phase:4}),
  piano('再来一拍','踩中二号后原地跳一次，再落到同一琴键。重复音也要弹出来。',65,403,0,
    [[105,-58],[245,-75],[357,-30]],[[131,0],[242,0],[311,0]],'1223',{phase:2}),
  piano('反复记号','从左岸出发，踩一号，跳到对岸踩二号。回去踩一次一号，再过河。',50,431,99,
    [[95,-30],[237,-70],[360,-34]],[[136,0],[322,0]],'121',{phase:1}),
  piano('高音爬梯','先走过地上的琴键。回头到左边的平台上踩二号，再跳向高音区。',64,396,0,
    [[169,-23],[201,-86],[365,-111]],[[250,0],[131,-37],[268,-75]],'123',
    {dy:-75,phase:4,platforms:[[133,-37,77],[266,-75,84],[401,-75,96]]}),
  piano('跳过休止','先踩一、三号，再走回来踩二号，最后踩四号。碰错琴键不会扣分。',75,423,0,
    [[95,-67],[231,-75],[351,-67]],[[122,0],[194,0],[267,0],[348,0]],'1324',{phase:0}),
  piano('低声回响','踩左岸的琴键，走到下面的琴键上，原地再弹一次，然后跳上右边的琴键。',38,435,192,
    [[135,-39],[227,-51],[375,-85]],[[80,0],[196,21],[303,-19]],'1223',
    {phase:3,platforms:[[200,21,94],[300,-19,73]]}),
  piano('左右摇摆','上到中间琴键后往右，再退回中央。最后前往左岸的门。',428,48,228,
    [[401,-35],[306,-92],[113,-64]],[[101,0],[237,-32],[369,0]],'32321',
    {phase:3,platforms:[[237,-32,93]]}),
  piano('三度和声','先上左边的台子，再从地面走到右边跳上三号键。回到中央最高的琴键，原地再跳一次。',243,422,0,
    [[143,-32],[331,-75],[260,-112]],[[82,-36],[238,-78],[373,-33]],'1322',
    {phase:2,platforms:[[81,-36,93],[240,-78,100],[375,-33,79]]}),
  piano('彩虹乐章','依次踩亮五个音。在第三个键上原地跳一下，重复第三拍。到右岸再往回跳到门口。',42,290,292,
    [[82,-65],[201,-87],[377,-91]],[[55,0],[150,-28],[225,-59],[341,-39],[439,0]],'123345',
    {phase:1,dy:-59,platforms:[[150,-28,62],[255,-59,128],[341,-39,67]]})
 ],
 init({game}){game.played=0;game.lastKey=-1},
 reset({game}){game.lastKey=-1},
 tick({game,stage,p,snd,burst}){
   if(!game.locked)return;
   let key=-1;
   if(p.ground)for(let i=0;i<stage.keys.length;i++){
     const k=stage.keys[i];
     if(abs(p.y-k[1])<1&&abs(p.x-k[0])<20){key=i;break}
   }
   if(key===game.lastKey)return;
   game.lastKey=key;
   if(key<0)return;
   snd('note'+(key+1));
   if(stage.score[game.played]!==key+1)return;
   burst(p.x,p.y-3,9,[tones[key],ivory,gold]);
   game.locked=++game.played!==stage.score.length;
   if(!game.locked)snd('unlock')
 },
 draw({sx,game,stage}){
   const {keys,score}=stage;
   keys.forEach(([x,y],i)=>{
     const X=sx(x),next=score[game.played]===i+1;
     box(X-17,y-6,35,10,2,ink);rect(X-15,y-4,31,5,tones[i]);
     rect(X-13,y-4,26,2,ivory);rect(X-6,y-6,3,5,ink);rect(X+3,y-6,3,5,ink);
     box(X-6,y-17,13,13,2,ink);rect(X-4,y-15,9,9,next?ivory:tones[i]);
     number(X,y-11,i+1);if(next)sparkle(X,y-24,3,gold)
   });
   if(!game.locked)return;
   const y=-141,mid=sx(240),width=score.length*20+20;
   box(mid-width/2,y-11,width,24,3,ink);box(mid-width/2+2,y-9,width-4,20,2,'#5c4263');
   score.forEach((n,i)=>{
     const x=mid+20*i-(score.length-1)*10;
     box(x-8,y-7,16,16,1,i<game.played?mint:tones[n-1]);number(x,y+1,n,2);
     if(i===game.played)rect(x-7,y+12,14,3,gold)
   })
 }
};
// 16. A drum only launches when a jump starts on it. No timed inputs.
function drum(name,hint,start,door,gap,stars,drums,opts){
  return {...scene(name,hint,start,door,gap,stars,opts),drums}
}
Chapters[16]={
 name:'鼓点峡谷',
 levels:[
  drum('第一面鼓','站在红鼓中间按跳跃，强力鼓点能帮芽芽跳过宽沟。',56,414,176,
    [[122,-44],[222,-105],[327,-51]],[[137,0]],{phase:1}),
  drum('平地上楼','站在红鼓上起跳才会开锁。想集齐星星，先去最右边，再回来敲鼓。',70,305,0,
    [[132,-24],[240,-95],[388,-70]],[[197,0]],
    {phase:0,dy:-83,platforms:[[298,-83,121]]}),
  drum('左右双响','从右岸的鼓上往左跳。落到左岸的鼓上，再敲一次。',435,46,167,
    [[391,-29],[219,-100],[80,-69]],[[334,0],[104,0]],{phase:2}),
  drum('双鼓传声','在左岸敲鼓，跳到中间的鼓。站到鼓心，再往右跳。',47,440,292,
    [[148,-98],[240,-51],[399,-108]],[[74,0],[240,-34]],
    {phase:2,platforms:[[240,-34,82]]}),
  drum('先低后高','先走下低台，在鼓上起跳，松开方向键落到高台。再向木门跳。',72,415,201,
    [[136,-25],[257,-87],[389,-110]],[[196,22]],
    {phase:3,platforms:[[196,22,89],[298,-66,78]]}),
  drum('鼓声归来','先往右敲鼓过河。到右岸后，站上另一面鼓往左跳，回到门前。',109,43,174,
    [[190,-107],[265,-103],[396,-63]],[[144,0],[337,0]],{phase:4}),
  drum('屋顶鼓手','跳上较矮的一层，敲响鼓后向左飞。再从左边往中间的木门跳。',428,226,0,
    [[379,-64],[286,-94],[174,-97]],[[328,-29],[132,0]],
    {phase:0,dy:-81,platforms:[[330,-29,84],[226,-81,100]]}),
  drum('一鼓作气','先往左到达鼓心，借鼓力跳上中央高台。再往右跳，落到右岸时松开方向键。',107,419,219,
    [[112,-83],[252,-110],[363,-73]],[[78,0]],
    {phase:1,platforms:[[232,-71,118]]}),
  drum('鼓手换边','从右往左，三面鼓都要敲响。从低鼓跃上最左面的高鼓，落稳后往右返程。',430,341,236,
    [[303,-102],[176,-84],[77,-91]],[[394,0],[249,12],[81,-52]],
    {phase:2,dy:-54,platforms:[[251,12,91],[82,-52,83],[357,-54,80]]}),
  drum('四面鼓阵','从左岸鼓起跳到第一座浮岛，再用第二座浮岛上的鼓送自己到右岸。最后一鼓往左，回到岛上的门。',43,222,300,
    [[115,-99],[238,-83],[371,-87]],[[64,0],[171,-19],[315,-27],[421,0]],
    {phase:3,dy:-19,platforms:[[188,-19,126],[319,-27,78]]})
 ],
 init({game,stage}){game.beats=stage.drums.map(()=>false)},
 tick({game,p,stage,burst,snd}){
   if(p.vy!==-296)return;
   for(let i=0;i<stage.drums.length;i++){
     const [x,y]=stage.drums[i];if(abs(x-p.x)>24||abs(y-2.47-p.y)>1)continue;
     p.vy=-401;game.beats[i]=true;game.locked=game.beats.includes(false);
     snd('bounce');burst(x,y-5,12,[gold,ivory,'#ff5b3b']);break
   }
 },
 draw({stage,game,sx}){
   stage.drums.forEach(([x,y],i)=>{
     const X=sx(x),on=game.beats[i];
     box(X-19,y-10,39,15,2,ink);rect(X-17,y-8,35,11,on?'#149979':'#d34550');
     rect(X-17,y-7,35,4,ivory);rect(X-14,y-5,29,2,on?mint:'#ffb27a');
     for(let x=X-14;x<X+16;x+=7)rect(x,y,3,2,gold);
     if(!on)note(X,y-19,gold)
   })
 }
};
// 17. The gold line on each post marks the target pitch. Numbers along
// the bottom let keyboard players tune the same pipes as touch players.
function pipes(name,hint,start,door,gap,stars,from,to,style,opts){
  return {...scene(name,hint,start,door,gap,stars,opts),from,to,style,numberTap:true}
}
const pipeX=(stage,i)=>240+(i-(stage.to.length-1)/2)*61;
function affects(stage,idx,j){
  if(stage.style==='reverse')return idx===j?-1:0;
  if(idx===j)return 1;
  if(stage.style==='mirror'&&idx+j===stage.to.length-1)return 1;
  if(stage.style==='wave'&&j===idx+1)return -1;
  if(stage.style==='chord'&&j<idx)return 1;
  return 0
}
Chapters[17]={
 name:'八音工坊',
 levels:[
  pipes('管风琴','点一下最左边的音管，把圆珠调到金线处。所有音管都变绿后，门就开了。',58,425,96,
    [[132,-24],[242,-76],[364,-30]],'122','222','up',{phase:1}),
  pipes('阶梯小调','点音管升高一格，到顶后回到底部。先把第二根调到中间，再把第三根调到顶。',420,53,0,
    [[369,-61],[237,-20],[121,-73]],'111','123','up',{phase:0}),
  pipes('倒走音阶','这次圆珠会往下走，从底端再回顶端。依次点一、一、三，再跳两次过河。',78,400,187,
    [[164,-69],[242,-35],[312,-87]],'222','321','reverse',{phase:4,platforms:[[240,-9,84]]}),
  pipes('山谷和声','调整一根音管，对称位置的音管也会升高。按一下第一根，再按两下第二根。',44,441,251,
    [[114,-52],[273,-89],[387,-105]],'1111','2332','mirror',{phase:4,platforms:[[182,-31,88],[299,-42,81]]}),
  pipes('空心音符','首尾和内侧两根分别联动，中间的音管独立。按一、二、三、三。',396,54,115,
    [[345,-31],[231,-71],[155,-32]],'23132','31313','mirror',{phase:2}),
  pipes('水波荡漾','一根音管升高时，它右边那根就会降低。先点一号，再点二号。',417,85,192,
    [[340,-71],[255,-38],[156,-71]],'223','322','wave',{phase:0,platforms:[[248,-12,87]]}),
  pipes('圆珠接力','最右边没有邻居，所以从左边开始。按一、二、二、三，右邻会下降。',66,427,270,
    [[131,-72],[212,-32],[371,-90]],'2121','3213','wave',{phase:1,platforms:[[187,-8,77],[292,-31,74]]}),
  pipes('低音齐鸣','按一根音管，它左边所有的圆珠都会跟着升高。先按四号，再按二号。',69,411,0,
    [[150,-22],[242,-49],[318,-98]],'1231','3112','chord',{phase:2,platforms:[[227,-31,104],[396,-66,101]],dy:-66}),
  pipes('夜半钟声','音管会带着左边所有圆珠一起升高。从右往左处理，按五、三、三、一。',433,53,227,
    [[377,-59],[283,-80],[115,-75]],'22312','32323','chord',{phase:3,platforms:[[248,-15,105]]}),
  pipes('八音齐奏','自己升、右邻降。按一、二、二、四、五，再沿浮岛跳到对岸。',46,439,292,
    [[141,-62],[246,-96],[347,-51]],'33112','11222','wave',{phase:3,platforms:[[148,-28,74],[242,-57,82],[338,-29,69]]})
 ],
 init({game,stage}){game.pitch=[...stage.from].map(Number);game.cursor=0},
 targets({game,stage}){
   if(!game.locked)return [];
   return game.pitch.map((_,i)=>{
     const id=(i+game.cursor)%game.pitch.length;
     return {id,x:pipeX(stage,id),y:-141,r:28}
   })
 },
 tap({game,stage,snd,burst},id){
   if(!game.locked||id>=game.pitch.length)return;
   game.cursor=(id+1)%game.pitch.length;
   for(let j=0;j<game.pitch.length;j++){
     const next=game.pitch[j]+affects(stage,id,j);
     game.pitch[j]=next===4?1:next===0?3:next
   }
   const x=pipeX(stage,id),h=game.pitch[id];
   snd('note'+h);burst(x,-141,7,[gold,mint]);
   game.locked=game.pitch.join('')!==stage.to;
   if(!game.locked)snd('unlock')
 },
 draw({stage,game,sx}){
   if(!game.locked)return;
   const first=sx(pipeX(stage,0)),last=sx(pipeX(stage,game.pitch.length-1));
   box(first-19,-165,last-first+38,50,3,ink);
   rect(first-16,-162,last-first+32,44,'#594275');
   rect(first-16,-162,last-first+32,2,'#9a759b');
   for(let i=0;i<game.pitch.length;i++){
     const value=game.pitch[i],goal=Number(stage.to[i]),on=value===goal;
     const x=sx(pipeX(stage,i)),y=-124-value*10,ty=-124-goal*10;
     box(x-8,-160,17,32,1,ink);rect(x-6,-159,13,30,on?'#139f8e':'#988ca9');
     rect(x-4,-157,2,28,on?mint:'#d9c3d2');
     rect(x-14,ty-2,29,4,ink);rect(x-13,ty-1,27,2,gold);
     box(x-7,y-5,15,11,2,ink);box(x-5,y-3,11,7,1,on?mint:tones[i]);
     rect(x-3,y-3,5,1,ivory);number(x,-122,i+1,1,ivory)
   }
 }
};
// 18. Each performer sings their own color. Swapping on a stable surface
// leaves the outgoing partner there. Both players keep the stars they found.
function duet(name,hint,start,friend,door,gap,stars,red,blue,opts){
  return {...scene(name,hint,start,door,gap,stars,opts),friend,parts:[red,blue]}
}
const duetColors=['#ff656c','#45e9fc'];
function restoreDuo({game,stage}){
 game.singer=0;game.friend={x:stage.friend,y:0,face:stage.friend>stage.start?-1:1}
}
function badge(x,y,color){
 // A bright diamond with a dark outline.
 for(let i=-4;i<=4;i++){
   const w=5-abs(i);
   rect(x-w,y+i,2*w+1,1,ink);
   if(w>1)rect(x-w+2,y+i,2*w-3,1,color)
 }
}
function dancer(x,y,facing,color){
 box(x-8,y-6,6,6,1,ink);box(x+2,y-6,6,6,1,ink);
 box(x-12,y-23,25,19,4,ink);box(x-10,y-21,21,15,2,'#fff5d8');
 for(let j=-1;j<=1;j+=2){
   rect(x+facing*2+j*4,y-17,2,4,ink);
   rect(x+j*7,y-12,3,2,'#ff948f')
 }
 rect(x-1+2*facing,y-12,3,1,ink);
 box(x-10,y-8,21,4,1,ink);rect(x-8,y-7,17,2,color);
 box(x-6,y-32,14,11,1,ink);rect(x-4,y-30,10,7,color);
 box(x-12,y-25,25,4,1,ink);rect(x-10,y-24,21,2,color);
 rect(x-2,y-29,4,1,ivory)
}
Chapters[18]={
 name:'双人舞台',
 levels:[
   duet('第一次合唱','看头顶的菱形，红色收红音符，蓝色收蓝音符。站稳后点戴帽子的搭档或按 E 换人。',45,430,249,0,
     [[88,-28],[197,-65],[360,-34]],[[151,-26]],[[313,-26]],{phase:1}),
   duet('分头行动','往左原地跳拿红音符。换人后往右跳取蓝音符，再原路走回来。',157,312,228,0,
     [[114,-63],[289,-58],[387,-25]],[[56,-71]],[[414,-78]],{phase:4}),
   duet('隔河对唱','左右两岸各有一个音符。先走到左岸边，再换人原地跳，去拿右岸高处的音符。门在右边。',41,449,382,236,
     [[79,-61],[393,-90],[354,-110]],[[113,-28]],[[438,-74]],{phase:2,double:true}),
   duet('你唱我和','红音符在右边，蓝音符在左边。两个伙伴分别跳过山谷，中途在岸上换人。',47,440,398,96,
     [[108,-23],[238,-73],[338,-23]],[[334,-76]],[[119,-76]],{phase:2}),
   duet('分声部','让芽芽踩上左边的浮台起跳，拿到上方的红音符。换人到右边登高，再向中央的门跳。',49,435,241,0,
     [[109,-50],[285,-99],[385,-63]],[[113,-108]],[[354,-97]],{phase:0,dy:-70,platforms:[[122,-36,74],[241,-70,98],[352,-34,83]]}),
   duet('幕前幕后','芽芽在地面捡红音符，搭档则沿着浮台往左，拿两颗高处的蓝音符。完成后再换人进门。',40,447,396,0,
     [[82,-32],[232,-22],[300,-70]],[[153,-21],[331,-24]],[[291,-99],[134,-105]],
     {phase:4,platforms:[[352,-36,84],[238,-66,96],[129,-37,80]]}),
   duet('舞台中央','芽芽先跳到中间拿红音符。点搭档取蓝音符，回头跳上中间的木门平台。',46,421,242,232,
     [[92,-49],[209,-75],[349,-63]],[[188,-54]],[[296,-67]],{phase:3,dy:-40,platforms:[[243,-40,130]]}),
   duet('同台换位','芽芽先到最左边摘红音符，再越过山谷取右边的。搭档沿相反方向收蓝音符，最后再换回去。',85,401,446,215,
     [[148,-64],[245,-35],[345,-77]],[[36,-62],[353,-25]],[[446,-68],[93,-72]],
     {phase:3,platforms:[[238,-14,88]]}),
   duet('声部交错','芽芽先在左边用二段跳拿红音符，再走到最右边。换人拿低音和高音，最后到左边的门。',165,313,42,0,
     [[113,-44],[268,-32],[390,-80]],[[83,-112],[426,-29]],[[361,-31],[169,-111]],
     {phase:2,double:true}),
   duet('谢幕再会','芽芽从左往右收集三个红音符。站稳后换人，从右往左走过三座浮台收蓝音符，再跳回中央的门。',38,441,242,286,
     [[98,-54],[196,-93],[393,-79]],[[137,-57],[302,-100],[391,-26]],[[345,-54],[184,-96],[76,-24]],
     {phase:3,dy:-64,platforms:[[145,-27,78],[242,-64,110],[339,-30,72]]})
 ],
 init(a){restoreDuo(a);a.game.parts=a.stage.parts.map(points=>points.slice())},
 reset:restoreDuo,
 targets({p,game}){
   if(!p.ground)return [];
   const {x,y}=game.friend;
   return [{id:'duo',x,y:y-17,r:32}]
 },
 tap({game,p,burst,snd}){
   if(!p.ground)return;
   const {x,y,face}=game.friend;
   game.friend={x:p.x,y:p.y,face:p.face};
   game.singer=1-game.singer;
   p.x=x;p.y=y;p.face=face;p.ground=true;p.second=false;p.vx=p.vy=0;p.coyote=.1;
   burst(x,y-22,9,[duetColors[game.singer],ivory]);snd('warp')
 },
 tick({game,p,snd,burst}){
   if(!game.locked)return;
   const part=game.parts[game.singer];
   for(let i=part.length-1;i>=0;i--){
     const [x,y]=part[i];
     if(abs(x-p.x)<21&&abs(y-p.y+16)<23){
       part.splice(i,1);burst(x,y,7,[duetColors[game.singer],ivory]);
       game.locked=game.parts.some(items=>items.length);
       snd(game.locked?'note'+(game.singer?4:1):'unlock')
     }
   }
 },
 draw({sx,p,game}){
   for(let i=0;i<2;i++)for(const [x,y] of game.parts[i]){
     const X=sx(x);oval(X,y,11,11,ink);oval(X,y,9,9,duetColors[i]);
     note(X-1,y+3,ink);if(i===game.singer)sparkle(X-9,y-7,2,ivory)
   }
   const {x,y,face}=game.friend;
   dancer(sx(x),round(y),face,duetColors[1-game.singer]);
   badge(sx(x),round(y)-41,duetColors[1-game.singer]);
   badge(sx(p.x),round(p.y)-48,duetColors[game.singer])
 }
};
})();
