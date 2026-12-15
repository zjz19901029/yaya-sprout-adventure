// Night-sky puzzles. The links, orbital stops and letters move only on input.
(() => {
'use strict';
const {abs,round,sin}=Math;
const {rect,box,sparkle}=Art;
const ink='#302444', white='#ffffec', gold='#ffcb38', aqua='#72edff';
function disk(x,y,r,color){
  box(x-r,y-r,r*2+1,r*2+1,2,color)
}
function contact(p,x,y){
  return abs(p.x-x)<22 && abs(p.y-17-y)<24
}
function route(name,hint,stars,more){
  return {name,hint,stars,phase:3,tall:true,locked:true,...more}
}
function unlock(a){
  a.game.locked=false;a.snd('unlock');a.burst(a.game.door,a.game.dy-27,12)
}
function path(ctx,x,y,u,v,color,width=2){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
  ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
}
// An undirected Euler trail. Every edge is used once, in either direction.
function chart(name,hint,nodes,order,stars,more){
  const segments=[];
  for(let i=1;i<order.length;i++)segments.push([+order[i-1],+order[i]]);
  return {...route(name,hint,stars,more),nodes,order,segments}
}
function linked([u,v],i,j){
  return u===i&&v===j || u===j&&v===i
}
function beginChart({game,stage}){
  game.cursor=+stage.order[0];game.traced=stage.segments.map(()=>false);
  game.count=0
}
Chapters[27]={
  name:'星座织网',
  levels:[
    chart('第一根线','从亮粉色的星点出发，点上方星点，再点右边的。所有白线都变成金线就能开门。',
      [[135,-93],[238,-148],[345,-92]],'012',[[118,-20],[217,-67],[337,-22]]),
    chart('闭合三角','沿三角形的白线点一圈，最后点回出发的星点。每条边只能走一次。',
      [[166,-93],[234,-151],[316,-95]],'0120',[[142,-26],[225,-64],[347,-22]],{gap:98}),
    chart('倒挂勺子','从勺柄左端出发，往右经过勺柄，再绕勺头一圈。走不通就点当前粉色星点重来。',
      [[85,-119],[151,-99],[222,-117],[267,-155],[354,-144],[325,-94]],'0123452',
      [[322,-31],[230,-66],[158,-35]],{gap:101,start:411,door:64}),
    chart('风筝尾巴','先绕风筝一圈，再点右边的两颗尾星。中央小岛能歇脚。',
      [[135,-110],[201,-150],[270,-110],[201,-70],[344,-126],[400,-96]],'2301245',
      [[137,-56],[240,-21],[337,-64]],{gap:224,platforms:[[240,0,86]]}),
    chart('蝴蝶与花','从左翅上方起飞，在中央打个结。绕右翅一圈，再把左翅补上。',
      [[122,-149],[122,-89],[240,-119],[358,-149],[358,-89]],'0234210',
      [[74,-22],[225,-26],[351,-59]],{start:181,door:417}),
    chart('一笔小屋','从左下角上屋顶，经过右上角，横穿到左上角，再走到右下、右上、左下和右下。',
      [[158,-77],[158,-128],[240,-163],[320,-128],[320,-77]],'012314304',
      [[146,-54],[257,-20],[351,-44]],{gap:236,platforms:[[247,0,100]]}),
    chart('双星项链','从左向右，先绕左三角一圈，再沿长线到右三角，绕一圈再点右端尾星。',
      [[36,-104],[103,-123],[160,-73],[198,-146],[316,-81],[337,-151],[447,-100],[263,-112]],'0123174576',
      [[107,-29],[223,-55],[342,-66]],{platforms:[[357,-42,130]],door:378,dy:-42}),
    chart('五角星芒','从顶点到右下，再点左上、右上、左下，回到顶点。交叉处不用停。二段跳越过山谷。',
      [[240,-159],[362,-126],[308,-69],[171,-69],[118,-126]],'024130',
      [[128,-54],[216,-120],[327,-70]],{gap:219,double:true,phase:2}),
    chart('沙漏两端','从左上点亮整个上三角，再沿左外沿去下方。绕过下三角回到左下角。',
      [[144,-158],[323,-158],[238,-108],[144,-61],[323,-61]],'02103423',
      [[369,-23],[260,-23],[115,-60]],{start:420,door:42,gap:230,platforms:[[232,-4,95]]}),
    chart('星河万里','先沿上方走到最右端，再绕完下缘回到最左端。再点中央、左上、左下、中央、右下、右上。',
      [[72,-105],[148,-153],[327,-153],[395,-105],[327,-65],[148,-65],[240,-107]],'0123450615642',
      [[115,-50],[186,-40],[340,-58]],{start:48,door:436,gap:262,platforms:[[181,-18,71],[295,-21,70]]})
  ],
  init:beginChart,
  targets({game:g,stage:s}){
    if(!g.locked)return [];
    const list=s.nodes.map(([x,y],id)=>({x,y,id,r:22}));
    // E follows the printed solution. If the player changed course, find a valid neighbour.
    const next=+s.order[g.count+1];
    const good=(j)=>s.segments.some((edge,k)=>!g.traced[k]&&linked(edge,g.cursor,j));
    const i=good(next)?next:list.findIndex(pt=>good(pt.id));
    list.unshift(...list.splice(i<0?g.cursor:i,1));
    return list
  },
  tap(a,id){
    const {stage:s,game:g}=a;
    if(!g.locked)return;
    const edge=s.segments.findIndex((pair,i)=>!g.traced[i]&&linked(pair,g.cursor,id));
    if(edge<0){beginChart(a);a.snd('fall');return}
    g.traced[edge]=true;g.cursor=id;g.count++;
    a.burst(...s.nodes[id],5);
    if(g.count===s.segments.length)unlock(a);else a.snd('switch')
  },
  draw({game:g,stage:s,sx,ctx,t}){
    if(!g.locked)return;
    for(let i=0;i<s.segments.length;i++){
      const [u,v]=s.segments[i],[x,y]=s.nodes[u],[w,z]=s.nodes[v];
      path(ctx,sx(x),y,sx(w),z,g.traced[i]?gold:'#edffff',2)
    }
    for(let i=0;i<s.nodes.length;i++){
      const [w,y]=s.nodes[i],x=sx(w),lit=i===g.cursor;
      disk(x,y,lit?10:8,ink);disk(x,y,lit?8:6,lit?'#ff5381':'#5598d5');
      sparkle(x,y,lit?5:4,white);
      if(lit)sparkle(x+11,y-9,round(2+sin(t*4)),gold)
    }
  }
};

// The sun gives ordinary gravity. Selecting the moon lengthens the arc.
function skySeal(x,y,night,big){
  const r=big?16:10;
  const tint=night?aqua:gold;
  disk(x,y,r,ink);disk(x,y,r-2,tint);disk(x,y,r-4,night?'#53458d':'#983d40');
  if(night){
    const k=big?7:4;
    disk(x-1,y,k,white);disk(x+2,y-2,k-1,'#53458d');
    if(big)sparkle(x+5,y-5,2,aqua)
  }else{
    const k=big?5:3;
    for(let i=-1;i<=1;i+=2){
      rect(x+k*1.6*i-1,y-1,2,3,gold);rect(x-1,y+k*1.6*i-1,3,2,gold)
    }
    box(x-k,y-k,2*k+1,2*k+1,1,gold);rect(x-k+2,y-k+1,k,2,white)
  }
}
function lunar(name,hint,night,seals,stars,more){
  return {...route(name,hint,stars,more),night,seals}
}
Chapters[28]={
  name:'月球漫步',
  levels:[
    lunar('月光跳板','点天空中最大的太阳或按 E，换成月亮。向右跳远一点，碰到小月亮就能开门。',false,
      [[242,-118,1]],[[137,-54],[195,-99],[344,-60]],{gap:194}),
    lunar('晴空万里','点大月亮换到白天，在草坡上碰小太阳。然后切回月亮，跳上高门。',true,
      [[194,-30,0]],[[120,-21],[293,-22],[361,-100]],{door:393,dy:-81,platforms:[[386,-81,107]],phase:2}),
    lunar('白昼归来','月亮让你跳得高。先在左岸原地接小月亮，再切换到太阳，朝右跳去接小太阳。',true,
      [[62,-117,1],[232,-72,0]],[[131,-24],[185,-52],[321,-23]],{start:62,gap:96}),
    lunar('追逐日落','从右岸的太阳出发。碰到小太阳，切换成月亮，跳到左岸，再换太阳。',false,
      [[344,-74,0],[235,-121,1],[106,-27,0]],[[390,-62],[168,-84],[81,-19]],{start:435,door:46,gap:174,phase:1}),
    lunar('半月阶梯','切到月亮，跳上中央高台。在台上切回太阳，原地跳起收集小太阳，再从右侧跳下。',false,
      [[134,-49,1],[249,-129,0]],[[196,-96],[290,-97],[386,-52]],{gap:228,platforms:[[245,-72,112]]}),
    lunar('双向航线','先向右跳过山谷接小月亮。落地后切换太阳，接小太阳。切回月亮，跳回起点。',true,
      [[230,-119,1],[421,-27,0]],[[134,-48],[321,-81],[368,-33]],{start:95,door:38,gap:205,phase:2}),
    lunar('破晓之前','先用太阳跳上第一级，再原地跳一次，让芽芽接住小太阳。切到月亮跳去右边的高门。',false,
      [[160,-111,0],[251,-144,1]],[[110,-62],[187,-76],[353,-98]],{start:46,door:385,dy:-81,gap:264,platforms:[[162,-37,64],[378,-81,106]]}),
    lunar('月光折返','向左跳上浮岛后切换太阳，接小太阳。跳到左岸再换月亮，跳回中间的高门。',true,
      [[334,-118,1],[158,-49,0],[46,-107,1]],[[394,-37],[267,-104],[97,-62]],{start:431,door:244,dy:-77,gap:231,platforms:[[249,-77,83],[152,-19,66]]}),
    lunar('光影相随','先在太阳下跳到左侧小岛，切换月亮飞过山谷，落到右侧小岛后改用太阳跳到门口。',false,
      [[121,-76,0],[271,-132,1],[380,-72,0]],[[88,-41],[191,-98],[342,-52]],{start:41,door:438,gap:297,platforms:[[155,-26,73],[322,-14,77]],phase:2}),
    lunar('日月交班','在左岸接小太阳，换月亮跳上高台。在高台接小太阳后，换月亮飞到右边，最后切到白天进门。',true,
      [[58,-72,0],[157,-107,1],[236,-119,0],[419,-24,0]],[[97,-40],[199,-99],[387,-92]],{start:60,door:450,gap:246,platforms:[[230,-66,108]],phase:1})
  ],
  init({stage,game}){
    game.night=stage.night;game.seals=stage.seals.slice()
  },
  targets(){return [{x:85,y:-144,id:0,r:27}]},
  tap({game:g,burst,snd}){
    g.night=!g.night;burst(85,-144,8,g.night?[white,aqua]:[white,gold]);snd('switch')
  },
  tick(a,dt){
    const {game:g,p}=a;
    if(g.night&&!p.ground&&p.y<0&&p.y>-151)p.vy+=-300*dt;
    for(let i=g.seals.length-1;i>=0;i--){
      const [x,y,m]=g.seals[i];
      if(g.night!==!!m||!contact(p,x,y))continue;
      g.seals.splice(i,1);a.burst(x,y,9);
      if(!g.seals.length)unlock(a);else a.snd('switch')
    }
  },
  draw({game:g,t,sx}){
    const x=sx(85);
    skySeal(x,-144,g.night,true);
    for(let j=-1;j<=1;j++)rect(x+4*j-1,-124,2,2,ink);
    for(const [cx,y,m] of g.seals){
      skySeal(sx(cx),y,!!m,false);
      if(g.night===!!m)sparkle(sx(cx)+11,y-9,2+round(sin(t*4)),white)
    }
  }
};

// Tapping a planet rotates it to the next place in its orbit. A passenger
// lands on that exact stop, so this section never depends on reaction time.
function trip(name,hint,orbits,stars,more){
  return {...route(name,hint,stars,{start:48,door:432,gap:290,...more}),orbits}
}
function riding(p,[x,y]){return p.ground&&abs(p.x-x)<=35&&abs(p.y-y)<1}
function orbitStart({game:g,stage:s}){
  g.stops=s.orbits.map(()=>0);
  g.platforms=s.orbits.map(track=>[...track[0],60,true]);
  for(const tile of s.platforms||[])g.platforms.push(tile.slice())
}
function planet(x,y,w,color){
  const x0=x-w;
  box(x-14,y,29,23,3,ink);box(x-12,y+1,25,20,3,color);
  rect(x-11,y+4,20,4,white);rect(x-7,y+14,16,3,'#784e9f');
  box(x0,y-1,w*2,7,2,ink);rect(x0+2,y,w*2-4,2,white);
  rect(x0+2,y+2,w*2-4,2,color);
  for(let k=-1;k<=1;k++)rect(x-1+k*5,y+9,2,2,ink)
}
Chapters[29]={
  name:'行星轨道',
  levels:[
    trip('行星班车','先跳上行星，踩亮第一站。点脚下的行星或按 E 去下一站。所有站点亮起，就可以向右跳了。',
      [[[165,-22],[319,-31]]],[[111,-66],[306,-54],[377,-99]]),
    trip('去远方','跳上左下方的行星，坐到高处。先原地跳摘星，再点行星去最后一站。',
      [[[161,-17],[208,-62],[337,-25]]],[[163,-42],[215,-123],[384,-64]],{phase:2}),
    trip('搭上末班','从最右边登上绿色行星。一路向左，点两次行星，跳入左岸的木门。',
      [[[324,-37],[245,-21],[160,-49]]],[[391,-60],[264,-41],[95,-110]],{start:425,door:48}),
    trip('环岛小站','每一站都要踩亮。木门在上方，经过最后一站后再点一次，回到起点往左跳。',
      [[[151,-28],[301,-54],[257,-18]]],[[105,-52],[302,-84],[238,-48]],{door:51,dy:-78,platforms:[[51,-78,85]],phase:1}),
    trip('双星换乘','左边的行星到站后，向右跳上紫色行星，再点脚下的新行星去对岸。',
      [[[132,-16],[194,-56]],[[290,-20],[347,-51]]],[[81,-43],[224,-109],[368,-92]],{gap:308}),
    trip('别忘起点','起点也要亮。先登上右边的行星，乘它到高处，往左跳上绿色行星，点它两次。',
      [[[207,-24],[132,-34],[171,-75]],[[349,-23],[303,-58]]],[[370,-69],[251,-117],[102,-123]],{start:436,door:53,gap:305,phase:2}),
    trip('绕月而行','跳上行星，绕一圈点亮四座小站。回到最上方的小站，再往右跳到门口。',
      [[[156,-27],[241,-75],[334,-27],[236,8]]],[[133,-77],[325,-66],[247,-17]],{door:360,dy:-77,platforms:[[374,-77,114]]}),
    trip('交错双环','两颗行星要轮流坐。乘绿色行星到中央，跳向右边那颗。点亮它的两站后，向左跳回门口。',
      [[[135,-27],[222,-46]],[[337,-23],[271,-84]]],[[81,-52],[289,-120],[162,-121]],{door:130,dy:-83,platforms:[[124,-83,96]],phase:2}),
    trip('三级接驳','最左侧登车。每次点亮一对小站，就往右跳上下一颗行星。注意最后一次要从高处跳下来。',
      [[[126,-19],[166,-73]],[[243,-25],[242,-82]],[[323,-27],[356,-66]]],[[92,-60],[269,-97],[387,-110]],{start:37,door:446,gap:328}),
    trip('星际归航','两侧各有三站。左边绕到高处，向右跳上另一颗，点亮右侧所有站点，再从高处往中央的木门跳。',
      [[[128,-16],[234,-8],[167,-74]],[[300,-28],[357,-61],[365,-9]]],
      [[120,-46],[344,-85],[377,-32]],{start:38,door:247,dy:-83,platforms:[[247,-83,64]],gap:317})
  ],
  init(a){orbitStart(a);a.game.visits=a.stage.orbits.map(track=>track.map(()=>false))},
  reset:orbitStart,
  targets({game:g,p}){
    const points=g.stops.map((_,id)=>({id,x:g.platforms[id][0],y:g.platforms[id][1]+9,r:23}));
    const held=points.findIndex(({id})=>riding(p,g.platforms[id]));
    if(held>0)points.unshift(...points.splice(held,1));
    return points
  },
  tap({stage:s,game:g,p,snd,burst},id){
    const cur=g.platforms[id],passenger=riding(p,cur),track=s.orbits[id];
    g.stops[id]=(g.stops[id]+1)%track.length;
    const [x,y]=track[g.stops[id]];
    cur[0]=x;cur[1]=y;
    if(passenger){
      p.x=x;p.y=y;p.vy=0;p.ground=true;g.visits[id][g.stops[id]]=true
    }
    burst(x,y+4,8,[white,aqua]);snd('warp')
  },
  tick(a){
    const {game:g,p}=a;
    if(!g.locked)return;
    for(let i=0;i<g.stops.length;i++){
      const j=g.stops[i];
      if(!g.visits[i][j]&&riding(p,g.platforms[i])){
        g.visits[i][j]=true;a.snd('switch')
      }
    }
    if(g.visits.every(row=>!row.includes(false)))unlock(a)
  },
  draw({stage:s,game:g,sx,ctx,F,t}){
    const paints=['#4ae2ab','#b689ff','#ff9866'];
    s.orbits.forEach((track,i)=>{
      for(let j=0;j<track.length;j++){
        const [x,y]=track[j],[u,v]=track[(j+1)%track.length];
        if(track.length>2||!j)path(ctx,sx(x),y+8,sx(u),v+8,'#f9fff88f',2);
        if(j!==g.stops[i]){
          disk(sx(x),y+8,8,ink);disk(sx(x),y+8,6,paints[i]);
          disk(sx(x),y+8,4,g.visits[i][j]?gold:ink);
          if(!g.visits[i][j])sparkle(sx(x),y+8,2,white)
        }
      }
      const [x,y]=g.platforms[i];
      planet(sx(x),y,round(F*30),paints[i]);
      if(!g.visits[i][g.stops[i]])sparkle(sx(x),y-8,2+round(sin(t*3)),white)
    })
  }
};

// One letter at a time. Colour and the seal's shape both identify the mailbox.
const stamps=['#ff6e85','#42cffa','#aaf84d'];
function seal(x,y,i){
  if(i===0){rect(x-3,y-1,7,3,ink);rect(x-1,y-3,3,7,ink)}
  else if(i===1){rect(x-3,y-3,7,7,ink);rect(x-1,y-1,3,3,white)}
  else for(let j=-2;j<=2;j++)rect(x-2-j,y+j,5,1,ink)
}
function letter(x,y,i){
  box(x-10,y-7,21,15,2,ink);rect(x-8,y-5,17,11,white);
  rect(x-8,y+3,17,3,stamps[i]);
  for(let j=0;j<4;j++){
    rect(x-8+j,y-5+j,2,2,stamps[i]);rect(x+7-j,y-5+j,2,2,stamps[i])
  }
  seal(x,y,i)
}
function mail(name,hint,letters,stars,more){
  return {...route(name,hint,stars,more),letters}
}
Chapters[30]={
  name:'心愿星河',
  levels:[
    mail('星光邮差','走到信封旁，芽芽会把信举到头顶。送到同颜色、同记号的邮箱，就能开门。',
      [[150,-23,324,0]],[[103,-48],[218,-65],[358,-25]],{phase:4}),
    mail('身后的信','先往左跳，拿到藏在高处的信。向右跳过山谷，找粉色邮箱。',
      [[63,-72,371,0]],[[94,-39],[230,-71],[314,-21]],{start:128,door:443,gap:97,phase:1}),
    mail('楼上楼下','跳上草台拿信，走到下方的邮箱。寄完后往左回家。',
      [[282,-77,428,0]],[[108,-25],[221,-59],[363,-22]],{start:138,door:48,platforms:[[288,-49,92]],phase:2}),
    mail('两封心愿','一次只能拿一封信。先把粉色信送到右边，再拿回蓝色信，送去左边。',
      [[152,-27,358,0],[415,-74,92,0]],[[224,-68],[315,-26],[188,-63]],{start:64,door:44,gap:94}),
    mail('跨河来信','把右岸的粉色信送到中间小岛。接着去左岸取蓝色信，送回右边，再回到门口。',
      [[384,-25,233,-24],[43,-29,418,0]],[[319,-54],[107,-69],[179,-49]],{start:439,door:91,platforms:[[240,-24,89]],gap:206,phase:2}),
    mail('飞向明天','跳上第一级台阶拿信。利用二段跳把粉色信送到右岸，再带着蓝色信原路返回。',
      [[118,-60,364,0],[430,-80,71,0]],[[157,-100],[274,-120],[330,-65]],{start:49,door:35,gap:220,double:true,platforms:[[115,-30,65]],phase:1}),
    mail('三封约定','顺着草地向右，先交粉色信。带着蓝色信向左跳上草台，再去左边取最后的绿色信。',
      [[144,-22,253,0],[348,-22,201,-47],[36,-76,406,0]],[[96,-35],[288,-72],[377,-60]],{door:448,platforms:[[211,-47,95]],phase:0}),
    mail('浮岛邮局','先从左岸送粉色信，再从右岸送蓝色信。绿色信在高处，接到后往右跳。',
      [[51,-66,306,-23],[434,-26,150,-35],[240,-126,353,-23]],[[105,-65],[269,-101],[391,-71]],
      {start:45,door:400,platforms:[[155,-35,77],[238,-62,70],[328,-23,84]],gap:284,phase:2}),
    mail('最后一班','从右边起步，把粉色信送到左边。带蓝色信回到右边，再原地跳取绿色信，送到中间的邮箱。',
      [[378,-25,110,0],[48,-26,418,0],[432,-74,248,-42]],[[325,-62],[176,-89],[77,-48]],{start:442,door:52,platforms:[[248,-42,98]],gap:224}),
    mail('芽芽回家','谢谢你陪芽芽走了三百关！点标题里的「家」放出三封信。送完粉、蓝、绿三封信，再从左侧浮台跳进家门。',
      [[65,-49,167,-19],[239,-103,395,0],[430,-66,295,-58]],[[112,-68],[198,-96],[353,-110]],
      {start:48,door:76,dy:-74,platforms:[[166,-19,70],[269,-58,86],[76,-74,88]],gap:232,titleTap:true,phase:4})
  ],
  init({game:g,stage:s}){
    g.delivered=s.letters.map(()=>false);g.post=-1;g.readyPost=!s.titleTap
  },
  title({game:g,burst,snd},id){
    if(g.readyPost)return;
    if(id!==3){snd('click');return}
    g.readyPost=true;burst(240,-109,13,stamps);snd('unlock')
  },
  tick(a){
    const {game:g,p,stage:s}=a;
    if(!g.readyPost||!g.locked)return;
    if(g.post<0){
      const i=s.letters.findIndex(([x,y],n)=>!g.delivered[n]&&contact(p,x,y));
      if(i>=0){
        g.post=i;a.snd('switch');a.burst(p.x,p.y-23,7,[white,stamps[i]])
      }
    }else{
      const i=g.post,[,,x,y]=s.letters[i];
      if(!contact(p,x,y-18))return;
      g.delivered[i]=true;g.post=-1;
      a.burst(x,y-21,11,[white,stamps[i]]);
      if(g.delivered.every(Boolean)){
        unlock(a);
        if(s.titleTap)for(let j=0;j<4;j++)a.burst(90+100*j,-85-(j%2)*32,18,stamps)
      }else a.snd('switch')
    }
  },
  draw({stage:s,p,game:g,sx,t}){
    s.letters.forEach(([u,v,w,y],i)=>{
      const x=sx(w);
      if(g.delivered[i]){sparkle(x,y-7,4,gold);return}
      const color=stamps[i];
      rect(x-3,y-19,7,19,ink);rect(x-1,y-16,3,16,'#bc6d39');
      box(x-12,y-30,25,21,3,ink);box(x-10,y-28,21,17,2,color);
      rect(x-8,y-26,17,3,ink);seal(x,y-17,i);
      if(g.post===i){
        sparkle(x,y-39,3+round(sin(t*3)),white);
        letter(sx(p.x),round(p.y)-48,i)
      }else if(g.readyPost)letter(sx(u),v+round(sin(t*3+i)*2),i);
      else sparkle(sx(u),v,5,color)
    })
  }
};
})();
