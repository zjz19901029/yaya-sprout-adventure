// Four woodland chapters. All sprites are small and reused across the pack.
(() => {
'use strict';
const {abs,round,sin,max,min}=Math;
const {rect,oval,box,sparkle}=Art;
const ink='#302037',cream='#fffbe1',mint='#b5f141',turf='#27754f',pink='#fa92a4',sun='#ffce24';
const garden=['#ff8b48',cream,mint];
const images=new Map();
function stamp(ctx,id,x,y,paint){
 let sprite=images.get(id);
 if(!sprite){
   sprite=Art.layer(40,40,()=>paint(20,20));
   images.set(id,sprite)
 }
 ctx.drawImage(sprite,round(x)-20,round(y)-20)
}
function carrot(x,y){
 for(let i=-2;i<=2;i+=2){
   const h=6-abs(i);
   box(x+2*i-2,y-4-h,5,h+3,1,ink);
   rect(x+2*i-1,y-3-h,3,h,mint);
   rect(x+2*i+1,y-2-h,1,h,turf)
 }
 for(let i=0;i<12;i++){
   const d=i<2?4+i:6-(i>>1);
   rect(x-d,y-4+i,2*d+1,1,ink);
   if(i>0&&i<11){
     rect(x-d+1,y-4+i,2*d-1,1,'#fc7622');
     rect(x-d+1,y-4+i,d-1,1,'#ffae32')
   }
 }
 rect(x-3,y-2,3,1,cream);rect(x+1,y+1,3,1,'#c94726');rect(x-2,y+3,2,1,'#c94726')
}
function bunny(x,y,full){
 for(const side of [-1,1]){
   const xx=x+side*5;
   box(xx-3,y-15,7,16,2,ink);
   box(xx-2,y-14,5,13,1,cream);
   rect(xx-1,y-12,3,9,pink);
   box(xx-4,y+9,9,6,2,ink);
   box(xx-3,y+10,7,4,1,cream)
 }
 oval(x,y+3,12,10,ink);oval(x,y+3,10,9,cream);
 for(const i of [-1,1]){
   rect(x+i*7-2,y+5,4,2,pink);
   const a=x+i*5;
   if(full){rect(a-2,y+2,4,1,ink);rect(a-1,y+1,2,1,ink)}
   else rect(a-1,y+1,2,4,ink)
 }
 rect(x-1,y+5,3,1,ink);rect(x,y+6,1,1,ink)
}
function heart(x,y,col){
 rect(x-5,y-3,4,3,col);rect(x+1,y-3,4,3,col);
 for(let i=0;i<5;i++)rect(x-5+i,y+i,10-2*i,1,col)
}
function level(name,hint,stars,extra){
 return {name,hint,stars,locked:true,tall:true,phase:0,...extra}
}
function delivery(name,hint,rabbit,carrots,stars,options={}){
 return level(name,hint,stars,{rabbit,carrots,...options})
}
Chapters[23]={
 name:'白兔菜园',
 levels:[
  delivery('初次送餐','走过胡萝卜，芽芽会把它带在头顶。送到小白兔身边，爱心就会变红。',[310,0],[[144,-23]],[[113,-66],[213,-72],[357,-22]]),
  delivery('回头是菜','兔子在前面，胡萝卜在身后。先往左跑，再带着菜跳到对岸。',[338,0],[[32,-28]],[[134,-21],[245,-70],[392,-66]],{start:143,gap:94,door:431,phase:4}),
  delivery('屋顶晚餐','往左跑到胡萝卜下方，原地起跳。踩着草台把菜送到高处，往左跳下来。',[160,-78],[[341,-74]],[[402,-24],[290,-73],[55,-82]],{start:441,door:56,platforms:[[283,-39,87],[160,-78,97]],phase:1}),
  delivery('双份午餐','芽芽一次只能带一根。先把左边那根送给兔子，再去取右边的。',[236,0],[[53,-26],[404,-25]],[[127,-69],[298,-27],[360,-75]],{start:185,door:443}),
  delivery('午后野餐','从左边的草台起跳，取下空中的胡萝卜。小白兔坐在中间的浮岛上。',[238,-35],[[170,-95]],[[96,-64],[215,-109],[341,-86]],{gap:241,start:51,platforms:[[115,-37,65],[238,-35,79]],phase:4}),
  delivery('带菜回家','从木门旁出发，跳到中央再去右岸。接住胡萝卜，原路回家。',[100,0],[[429,-66]],[[155,-72],[275,-58],[366,-81]],{start:144,gap:186,door:42,platforms:[[239,-28,90]],phase:1}),
  delivery('山谷外卖','兔子住在谷底。拿到一侧的菜就走下草地，落到平台上送菜，再跳到另一侧取菜。',[240,21],[[70,-61],[428,-23]],[[115,-32],[200,-4],[326,-42]],{start:103,door:395,gap:159,platforms:[[240,21,105]],phase:2}),
  delivery('月下白兔','用二段跳摘胡萝卜，再从岸边借二段跳去喂高处的兔子。',[240,-77],[[70,-113]],[[128,-72],[195,-106],[384,-108]],{start:57,gap:222,platforms:[[240,-77,93]],double:true,phase:3}),
  delivery('先高后低','先将空中的胡萝卜送到右边的高台，再取左下方那根。喂完兔子后从高台跳到中央的门。',[367,-40],[[233,-77],[40,-21]],[[127,-28],[297,-60],[94,-73]],{start:188,door:236,dy:-80,platforms:[[367,-40,86],[236,-80,84]],phase:1}),
  delivery('丰收盛宴','小白兔在中间等三根胡萝卜。先取身后那根，再跳起来取高处的，最后送右边的菜。',[242,0],[[43,-72],[237,-113],[411,-24]],[[119,-72],[322,-30],[169,-19]],{start:100,door:440,double:true,phase:4})
 ],
 init({game,stage}){
   game.carry=false;
   game.meals=0;
   game.veg=stage.carrots.slice()
 },
 tick({game,p,stage,burst,snd}){
   if(!game.locked)return;
   if(game.carry){
     const [x,y]=stage.rabbit;
     if(abs(x-p.x)>24||abs(y-p.y)>27)return;
     game.carry=false;game.meals++;game.locked=!!game.veg.length;
     burst(x,y-27,11,[cream,pink,sun]);snd(game.locked?'coin':'unlock')
   }else{
     for(let i=0;i<game.veg.length;i++){
       const [x,y]=game.veg[i];
       if(abs(p.x-x)<21&&abs(p.y-16-y)<25){
         game.carry=true;game.veg.splice(i,1);
         burst(x,y,8,garden);snd('switch');break
       }
     }
   }
 },
 draw({game,stage,p,t,sx,ctx}){
   const [x,y]=stage.rabbit;
   stamp(ctx,game.locked?'bunny':'happy',sx(x),y-15,(a,b)=>bunny(a,b,!game.locked));
   const n=stage.carrots.length;
   for(let i=0;i<n;i++){
     const left=sx(x)+13*(i-(n-1)/2);
     heart(left,y-38,ink);heart(left,y-39,i<game.meals?'#ff4670':'#afacc3')
   }
   for(const [a,b] of game.veg)stamp(ctx,'carrot',sx(a),b+sin(3*t)*2,carrot);
   if(game.carry)stamp(ctx,'carrot',sx(p.x),p.y-51,carrot)
 }
};

// A bee can only fly along the dotted paths. Tap any visited bloom to rewind.
function bloom(x,y,picked){
 const hue=picked?'#efa534':'#ea5770';
 for(const [dx,dy] of [[0,-7],[7,-2],[4,6],[-4,6],[-7,-2]]){
   oval(x+dx,y+dy,5,5,ink);oval(x+dx,y+dy,4,4,hue);
   rect(x+dx-2,y+dy-3,3,2,picked?cream:'#ffb59b')
 }
 oval(x,y,6,6,ink);oval(x,y,4,4,picked?mint:sun);
 if(picked)for(let i=-3;i<4;i++)rect(x+i,y+2-abs(i+1),1,2,ink)
}
function bee(x,y){
 for(let dx of [-4,4]){
   oval(x+dx,y-5,5,6,ink);oval(x+dx,y-5,4,5,'#bfefff');
   rect(x+dx-2,y-8,3,2,cream)
 }
 oval(x,y+1,11,7,ink);oval(x,y+1,9,6,sun);
 rect(x-6,y-4,3,11,ink);rect(x-1,y-5,3,13,ink);
 rect(x+5,y-2,2,3,ink);rect(x+5,y+2,4,2,pink)
}
function flowerPos(pos){return [105+90*(pos%4),pos<4?-150:-87]}
function hive(name,hint,path,others,stars,options={}){
 const cells=[...path].map(Number);
 const links=[];
 for(let i=1;i<cells.length;i++)links.push([cells[i-1],cells[i]]);
 if(others)for(const pair of others.split(' '))links.push([+pair[0],+pair[1]]);
 return level(name,hint,stars,{cells,links,...options})
}
Chapters[24]={
 name:'蜜蜂花田',
 levels:[
  hive('一线采蜜','从小蜜蜂出发，沿虚线依次点右边的花，金色代表已采蜜。也可以按 E 键。','0123','',[[113,-29],[225,-71],[349,-23]]),
  hive('到头拐弯','沿上排一直向左，再往下转。点回金色的花可以退步。','321056','15 26',[[138,-39],[230,-26],[363,-54]],{start:411,door:56,phase:4}),
  hive('之字花路','从左下角出发，在上下两排间来回拐弯。采完花再跳过山谷。','40156237','45 12 67',[[160,-42],[242,-73],[317,-36]],{gap:93,phase:1}),
  hive('花香绕圈','先往上飞，沿着花田外圈顺时针走一圈，最后停在下排中间。','5012376','15 26',[[96,-30],[245,-41],[348,-35]],{gap:192,platforms:[[239,-15,89]],phase:2}),
  hive('留条后路','上面第二朵是起点。先飞向左边的尽头，接着沿下排一路向右，最后向上再向左。','10456732','15 26',[[129,-33],[230,-58],[328,-34]],{gap:104,phase:3}),
  hive('斜飞入谷','从最右边开始，斜着飞向左下，再斜上、斜下。从左下飞到左上，再向右下、右上、右下。','36140527','12 26 23',[[352,-33],[225,-24],[142,-48]],{start:411,door:62,gap:218,platforms:[[240,-11,95]],phase:4}),
  hive('蜜糖回旋','先沿下排往左一直飞到尽头，再向上，沿上排往右走。','76540123','15 26 16',[[148,-34],[279,-56],[333,-23]],{phase:1}),
  hive('先外再内','左上出发，绕外圈先下后右，飞到右上后沿着上排往左收尾。','04567321','01 15 26 16',[[129,-31],[240,-55],[370,-62]],{gap:242,platforms:[[174,-10,70],[300,-10,70]]}),
  hive('上下交错','先沿下排向右，再飞上去。走完上排后，回到左下角。点金色的花可以退步。','56732104','15 16 26 45',[[145,-33],[237,-68],[347,-28]],{phase:2,door:74,start:427,gap:114}),
  hive('花田舞曲','从右上出发，先往下，接着往左。然后上、左、下、左、上。','37621540','56 01 16 23',[[138,-49],[231,-61],[310,-55]],{gap:268,platforms:[[166,-17,74],[297,-14,75]],phase:4,door:433,start:54})
 ],
 init({game,stage}){
   game.trail=[stage.cells[0]]
 },
 targets({stage,game}){
   if(!game.locked)return [];
   const tip=game.trail[game.trail.length-1];
   const available=id=>stage.links.some(([a,b])=>a===tip&&b===id||b===tip&&a===id);
   let candidates=stage.cells.filter(n=>!game.trail.includes(n)&&available(n));
   if(!candidates.length)candidates=[game.trail[0]];
   return [...new Set([...candidates,...stage.cells])].map(id=>{
     const [x,y]=flowerPos(id);return {x,y,id,r:29}
   })
 },
 tap({game,stage,snd,burst},id){
   if(!game.locked)return;
   const [x,y]=flowerPos(id);
   const tip=game.trail[game.trail.length-1];
   const j=game.trail.indexOf(id);
   if(j>=0){game.trail.length=j+1;snd('click');return}
   if(!stage.links.some(([a,b])=>a===tip&&b===id||b===tip&&a===id)){
     burst(x,y,5,[pink]);snd('fall');return
   }
   game.trail.push(id);game.locked=game.trail.length<stage.cells.length;
   snd(game.locked?'coin':'unlock');burst(x,y,8,[sun,cream])
 },
 draw({game,stage,sx,ctx,t}){
   if(!game.locked)return;
   const tip=game.trail[game.trail.length-1];
   for(const [a,b] of stage.links){
     const [x,y]=flowerPos(a),[u,v]=flowerPos(b);
     const x0=sx(x),dx=sx(u)-x0;
     const count=round(Math.hypot(dx,v-y)/6);
     for(let k=1;k<count;k++)rect(x0+dx*k/count,y+(v-y)*k/count,2,2,cream)
   }
   for(const id of stage.cells){
     const [x,y]=flowerPos(id);
     stamp(ctx,game.trail.includes(id)?'picked':'petal',sx(x),y,(a,b)=>bloom(a,b,game.trail.includes(id)));
     if(id===tip)stamp(ctx,'bee',sx(x)+7,y-17+sin(t*6),bee)
   }
 }
};

// Bamboo stacks have one to three segments. The labels stay put as stacks swap.
function grove(name,hint,gap,stems,from,to,stars,options={}){
 return level(name,hint,stars,{gap,stems,from:Array.from(from,Number),to:Array.from(to,Number),...options})
}
function stackTop(n){return 29-35*n}
function stackPlatforms({game,stage}){
 game.platforms=stage.stems.map((x,i)=>[x,stackTop(game.order[i]),64,true])
}
function signboard(x,y,n,selected){
 const shade=selected?sun:cream;
 box(x-14,y-11,29,23,2,ink);
 box(x-12,y-9,25,19,1,selected?'#ffa624':'#b97234');
 rect(x-11,y-8,23,14,shade);
 for(let i=0;i<n;i++)box(x-(n-1)*4+i*8-2,y-3,5,5,1,ink);
 rect(x-4,y+10,9,3,ink);rect(x-2,y+13,5,3,ink)
}
function bamboo({ctx,sx,F,stage,game},j){
 const [x,y]=game.platforms[j],u=sx(x),w=round(32*F);
 const selected=game.sel===j;
 const n=game.order[j];
 const done=stage.to[j]===n;
 const edge=selected?sun:ink;
 rect(u-9,y,19,64-y,edge);rect(u-7,y,15,63-y,turf);
 rect(u-5,y,8,62-y,'#7fb531');rect(u-4,y,2,62-y,'#c4e759');
 for(let a=y+22;a<=60;a+=35){
   box(u-11,a,23,6,1,edge);rect(u-10,a+1,21,3,mint);
   box(u+8,a-5,8,6,1,turf);rect(u+12,a-8,7,6,'#4c9c40');
   rect(u+15,a-10,5,3,mint)
 }
 for(let a=y+15;a<25;a+=35){
   box(u-3,a-3,7,7,2,ink);rect(u-1,a-1,3,3,cream)
 }
 box(u-w,y-1,w*2+1,12,2,edge);rect(u-w+2,y+1,w*2-3,8,turf);
 rect(u-w+2,y+1,w*2-3,4,mint);
 for(let i=0;i<n;i++)box(u-(n-1)*5+i*10-3,y+2,7,6,1,ink);
 for(let i=0;i<n;i++)rect(u-(n-1)*5+i*10-1,y+3,3,3,done?'#94ffd2':sun);
 stamp(ctx,'label'+stage.to[j]+selected,u,-133,(a,b)=>signboard(a,b,stage.to[j],selected));
 if(done)sparkle(u+13,-144,3,'#edff96')
}
Chapters[25]={
 name:'竹林小径',
 levels:[
  grove('高矮对调','依次点两根竹子交换高度。每根竹子顶端的点数要与上方木牌一致。也可以直接点木牌。',242,[178,302],'21','12',[[108,-47],[225,-77],[344,-94]],{start:52,door:432}),
  grove('倒着登高','从右岸出发，先让右边的竹子变矮。踩矮竹跳上高竹，再向左跳去木门。',254,[185,299],'23','32',[[366,-59],[239,-99],[50,-88]],{start:424,door:52,phase:4}),
  grove('从低到高','数竹子顶端的点。先交换第一根和第二根，再交换第二根和第三根。',299,[145,238,334],'312','123',[[103,-67],[195,-85],[284,-100]],{start:44,door:433}),
  grove('归心似箭','第一根和第三根需要对调。站稳在中间的高竹上，再跳向左边。',274,[151,238,327],'231','132',[[376,-60],[306,-100],[117,-99]],{start:432,door:64,phase:1}),
  grove('两短一长','交换左边两根。起跳时站在岸边，踩着相同高度的竹子连续向前。',324,[122,230,347],'211','121',[[83,-61],[161,-73],[395,-59]],{start:34,door:445,phase:2}),
  grove('竹林归月','把有三个点的竹子送去中间，一点的放到最右边。木门在左岸。',310,[146,240,338],'123','231',[[389,-55],[288,-79],[100,-95]],{start:421,door:45,phase:3,double:true}),
  grove('交叉换位','把第二根和第四根对调，再交换第一根和第三根，跳上中央的高台阶。',339,[114,199,284,369],'3122','2231',[[80,-51],[158,-97],[385,-47]],{start:39,door:438}),
  grove('双峰夹谷','先换左边两根，再换右边两根。从右岸起步，小心别错过高竹。',331,[110,202,282,368],'3221','2312',[[390,-56],[315,-82],[109,-70]],{start:445,door:48,double:true,phase:1}),
  grove('云间竹桥','先把一点的竹子换到最左，再把右边两根对调。需要时在空中再跳一次。',345,[110,195,283,373],'2231','1223',[[77,-62],[149,-69],[245,-96]],{start:42,door:445,double:true,phase:2}),
  grove('四季常青','最左的三点竹要移到第三位，再把最右的一点竹换到第二位。踩着高竹一路向左。',339,[111,195,279,369],'3221','2132',[[411,-51],[338,-88],[118,-73]],{start:449,door:36,double:true,phase:4})
 ],
 init(a){
   a.game.order=a.stage.from.slice();a.game.sel=-1;stackPlatforms(a)
 },
 targets({stage,game}){
   if(!game.locked)return [];
   const index=game.sel;
   const pick=index<0?game.order.findIndex((n,i)=>n!==stage.to[i]):
     game.order.findIndex((n,i)=>i!==index&&n===stage.to[index]&&n!==stage.to[i]);
   const all=stage.stems.map((x,id)=>({x,id,y:-133,r:30}));
   if(pick>=0)all.unshift(...all.splice(pick,1));
   stage.stems.forEach((x,id)=>{
     const h=stackTop(game.order[id]);
     for(let y=h+4;y<50;y+=44)all.push({x,id,y,r:30})
   });
   return all
 },
 tap(a,j){
   const {game,stage,p,snd,burst}=a;
   if(!game.locked||j<0||j>=stage.stems.length)return;
   const i=game.sel;
   if(i<0){game.sel=j;snd('click');return}
   game.sel=-1;
   if(i===j){snd('click');return}
   const old=game.order[i];
   game.order[i]=game.order[j];game.order[j]=old;
   // Carry a standing player with their stack.
   for(const k of [i,j]){
     if(p.ground&&abs(p.x-stage.stems[k])<35&&p.y===game.platforms[k][1])p.y=stackTop(game.order[k]);
     burst(stage.stems[k],stackTop(game.order[k]),7,[mint,cream])
   }
   stackPlatforms(a);
   game.locked=game.order.some((n,k)=>n!==stage.to[k]);
   snd(game.locked?'switch':'unlock')
 },
 draw(a){for(let j=0;j<a.stage.stems.length;j++)bamboo(a,j)}
};

// Red caps supply vertical lift, blue caps lengthen jumps. Launching from
// a cap lights it permanently. Their springs can be reused to return.
function cap(x,y,long,used){
 const red=long?'#47bfff':'#ff5254',shade=long?'#395ba0':'#a4315c';
 box(x-8,y,17,17,3,ink);box(x-6,y,13,15,2,cream);
 rect(x-6,y+7,13,4,'#dd996e');
 box(x-18,y,37,10,3,ink);
 box(x-16,y+1,33,7,2,shade);rect(x-14,y+1,29,4,red);
 for(const dx of [-11,8])rect(x+dx,y+2,4,3,cream);
 rect(x-5,y+2,4,4,cream);rect(x+3,y+2,3,2,cream);
 if(used){
   box(x-7,y-4,15,9,2,ink);rect(x-5,y-2,11,5,mint)
 }else{
   if(long){
     rect(x-7,y-9,15,3,ink);
     for(let i=0;i<5;i++)for(const sign of [-1,1])rect(x+sign*(8-i),y-7-i,2,2,ink)
   }else{
     rect(x-1,y-13,3,10,ink);
     for(let i=-5;i<=5;i++)rect(x+i,y-16+abs(i),1,3,ink)
   }
 }
}
function spores(name,hint,caps,stars,options={}){
 return level(name,hint,stars,{caps,...options})
}
Chapters[26]={
 name:'蘑菇乐园',
 levels:[
  spores('弹到树顶','站在红蘑菇上按跳跃。它会把芽芽弹得更高，飞到门的上方就松开方向键。',[[230,0]],[[98,-29],[172,-25],[288,-100]],{door:347,dy:-83,platforms:[[346,-83,116]]}),
  spores('越过长河','蓝蘑菇让芽芽跳得更远。踩着它向右跳，一口气越过河面。',[[126,0,1]],[[164,-57],[237,-79],[316,-41]],{gap:205,start:41,door:431,phase:4}),
  spores('双菇齐鸣','在每一朵蘑菇上起跳，看到绿点才算成功。按住向左键，从下面弹上去。',[[357,0],[228,-79]],[[411,-26],[298,-111],[55,-85]],{start:446,door:63,platforms:[[228,-79,89]],phase:1}),
  spores('跳上再走','先借蓝蘑菇到右岸，再踩红蘑菇向上弹到木门。',[[120,0,1],[373,0]],[[166,-57],[266,-64],[415,-105]],{gap:193,start:53,door:422,dy:-82,platforms:[[416,-82,94]]}),
  spores('一弹一跃','在左岸踩红菇起跳，落到高处的蓝菇上，从那里再跳一次。',[[79,0],[223,-79,1]],[[124,-84],[279,-106],[450,-105]],{gap:280,start:42,door:445,platforms:[[223,-79,84]],phase:2}),
  spores('山谷蹦床','先从右岸跳到中央的红蘑菇上。踩红菇弹回右岸高台，再踩蓝菇向左跳。',[[241,0],[365,-82,1]],[[327,-66],[280,-78],[83,-101]],{gap:220,start:422,door:62,platforms:[[241,0,102],[364,-82,83]],phase:3}),
  spores('反向助跑','向左走到红蘑菇上，原地起跳一次。再踩右边的蓝蘑菇往右跳过河。',[[40,0],[142,0,1]],[[42,-109],[211,-69],[319,-63]],{gap:182,start:88,door:414,phase:4}),
  spores('一朵不漏','从右岸往左弹，先踩红蘑菇。站到高台上，再用蓝菇飞回左岸，踩亮最后一朵。',[[412,0],[284,-79,1],[78,0]],[[355,-90],[78,-37],[65,-87]],{gap:267,start:446,door:33,platforms:[[281,-79,90]],phase:1}),
  spores('云上回弹','先从蓝菇向右跳，再借右岸红菇跳回中央。从高处的红菇起跳，落稳后回到木门。',[[119,0,1],[382,0],[238,-74]],[[161,-60],[315,-89],[416,-27]],{gap:208,start:46,door:438,platforms:[[238,-74,90]],phase:2}),
  spores('彩菇接力','从左边的红菇弹上高台，在两座小岛各起跳一次，最后让右岸红菇变绿，返回中央的门。',[[48,0],[167,-78,1],[319,-40],[430,0]],[[108,-99],[302,-94],[391,-64]],{gap:311,start:66,door:240,dy:-80,platforms:[[162,-78,75],[319,-40,75],[240,-80,73]],phase:4})
 ],
 init({stage,game}){
   game.lit=stage.caps.map(()=>false);game.glide=false
 },
 reset({game}){game.glide=false},
 tick({stage,p,game,burst,snd},dt){
   if(p.ground)game.glide=false;
   if(p.vy===-296){
     const i=stage.caps.findIndex(([x,y])=>abs(p.x-x)<23&&abs(p.y+2.47-y)<3);
     if(i>=0){
       const [x,y,long]=stage.caps[i];
       game.glide=!!long;
       if(!long)p.vy=-403;
       if(!game.lit[i]){
         game.lit[i]=true;game.locked=game.lit.includes(false);
         snd(game.locked?'bounce':'unlock')
       }
       burst(x,y-2,8,[long?'#83eeff':pink,cream])
     }
   }
   if(game.glide&&!p.ground&&p.vx)p.x=max(14,min(466,p.x+p.vx*.69*dt))
 },
 draw({stage,game,sx,ctx}){
   stage.caps.forEach(([x,y,long],i)=>{
     const used=game.lit[i];
     stamp(ctx,'cap'+(long||0)+used,sx(x),y,(u,v)=>cap(u,v,long,used))
   })
 }
};
})();
