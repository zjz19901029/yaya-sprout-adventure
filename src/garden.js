(() => {
 'use strict';
 const {abs,round,min,max,sin,cos}=Math;
 const ink='#322538',teal='#1c5942', green='#7dc829', golden='#ffdc4b';
 const blues=['#83f4ff','#3ac8ff','#fffdf3'];
 const flowers=[
   ['#b43454','#fb6176','#ffad99'],
   ['#60408b','#ac7afb','#edd4ff'],
   ['#ab531e','#ff913c','#ffde70'],
   ['#a84783','#fa91cc','#fff1eb']
 ];
 function sprite(x,y,rows,pal){
   rows.forEach((row,j)=>{
     for(let i=0;i<row.length;i++)if(pal[row[i]])Art.rect(x+i,y+j,1,1,pal[row[i]])
   })
 }
 function dew(x,y,t){
   Art.sprite('dew',x-7,y-10,15,18,()=>sprite(0,0,[
     '.......N.......','......NwN......','.....NwwbN.....','.....NwbbaN....',
     '....NwwbbbaN...','...NwwbbbbbaN..','..NwwwwbbbbaN..','.NwwwwbbbbbaaN.',
     '.NwwwbbbbbbaaN.','NwwwwbbbbbbaadN','NwwwbbbaaaaaadN','NwwbbaaaaaaaadN',
     'NbbaaaaaaaaaddN','.NaaaaaaawaddN.','.NaaaaawwadddN.','..NdaaaaddddN..',
     '...NdddddddN...','....NNNNNNN....'
   ],{N:'#22315b',w:'#fffdf7',b:'#81f9ff',a:'#25ccff',d:'#2482dd'}));
   Art.sparkle(x+10,y-6,1+round(sin(t*4)+1),'#fff')
 }
 function blossom({t,sx,F,game},[x,y,w],age,kind){
   const c=sx(x),base=x>game.l&&x<game.r?49:1;
   const h=round(base+(y-base)*min(age*5,1));
   const [edge,mid,glint]=flowers[kind%4];
   for(let v=h+4;v<base;v++){
     const k=c+round(2*sin((v-h)*.12));
     Art.rect(k-2,v,6,1,teal);Art.rect(k-1,v,4,1,'#40993e');Art.rect(k-1,v,2,1,green);
   }
   for(let v=base-7,j=0;v>h+14;v-=15,j++){
     const sign=j%2?1:-1;
     for(let k=0;k<10;k++){
       const px=c+sign*(k+2),py=v-round(k*.55),r=min(3,k,10-k);
       Art.rect(px,py-r,1,r*2+1,teal);
       if(r>0)Art.rect(px,py-r+1,1,r*2-1,k<5?'#6bb821':'#9add24');
     }
   }
   if(!age){
     Art.oval(c,base-4,6,4,teal);
     Art.oval(c,base-5,4,2,'#a5e12c');
     Art.oval(c,base-10,5,6,ink);
     Art.oval(c,base-10,4,5,mid);
     Art.rect(c-2,base-13,2,3,glint);
     Art.rect(c-3,base-7,6,2,edge);
     for(let i=-2;i<=2;i++)Art.rect(c+i*round(w*F/5)-2,y,4,1,'#fffddaab');
     return
   }
   const r=round(w*.5*F*min(1,age*5));
   if(r<4)return;
   for(let j=0;j<4;j++){
     const k=c+round((j-1.5)*r*.48),q=round(r*.31);
     Art.oval(k,h+6,q,5,ink);Art.oval(k,h+6,q-1,4,edge);
     Art.oval(k,h+5,q-1,3,mid);Art.rect(k-2,h+3,4,1,glint)
   }
   Art.box(c-r,h,2*r+1,7,2,ink);
   Art.box(c-r+1,h+1,2*r-1,5,1,mid);
   Art.rect(c-r+3,h+1,2*r-5,1,glint);
   Art.box(c-7,h,15,7,1,'#ac571b');Art.rect(c-6,h+1,13,4,golden);
   Art.rect(c-4,h+1,8,1,'#fff490');
   if(age<.8)Art.sparkle(c+9,h-4,3)
 }
 // Each drop germinates its paired flower. Open blooms survive a missed jump.
 Chapters[5]={
   name:'露珠花园',
   levels:[
     {name:'第一滴露',hint:'碰到蓝色露珠，花苞就会打开。跳上花朵，再跳去对岸。',gap:214,start:52,drops:[[104,-25,240,-12]],stars:[[170,-70],[241,-40],[316,-79]]},
     {name:'仰头接雨',hint:'站在露珠下原地跳。花开得很高，走到岸边再起跳。',gap:184,start:54,drops:[[92,-73,234,-42]],stars:[[53,-49],[164,-64],[302,-102]]},
     {name:'回头浇水',hint:'看看身后，草丛里有一滴露珠。接住它再回来过河。',gap:232,start:93,drops:[[25,-28,223,-28]],stars:[[63,-70],[178,-73],[333,-67]]},
     {name:'接力开花',hint:'第一朵花上方有第二滴露珠。接完两滴，沿着两朵花向右跳。',gap:262,start:47,drops:[[93,-23,180,-25],[202,-61,296,-42]],stars:[[129,-77],[261,-98],[349,-103]]},
     {name:'花上木门',hint:'吃到低处的露珠，回头跳上花。再去碰高处那一滴，让木门下也开出花来。',start:72,door:351,dy:-79,drops:[[216,-25,187,-43],[253,-104,351,-79,78]],stars:[[136,-23],[185,-75],[309,-111]]},
     {name:'一路向西',hint:'往左跳接住第一滴，落在粉色花上。下一滴在两朵花之间，起跳后去接。',start:432,door:56,gap:266,drops:[[390,-71,300,-11],[230,-74,169,-11]],stars:[[355,-55],[280,-39],[112,-85]]},
     {name:'雨中折返',hint:'木门在头顶。跳过山谷去右岸接露珠，再沿着花朵原路回来。',start:104,door:51,dy:-46,gap:226,drops:[[145,-58,246,-30],[417,-20,51,-46,65]],stars:[[161,-98],[256,-55],[363,-46]]},
     {name:'盘旋花阶',hint:'先接最右边的露珠。沿着花阶一边往左上方跳，一边接露珠。',start:76,door:57,dy:-79,drops:[[399,-30,310,-33],[243,-108,183,-72],[161,-98,57,-79,76]],stars:[[153,-22],[327,-82],[129,-104]]},
     {name:'飞花点水',hint:'一边向右跳一边接露珠，花会在你脚下打开。第二朵花比第一朵高。',start:53,door:420,dy:-62,gap:280,drops:[[110,-51,175,-39],[216,-88,306,-70],[343,-94,420,-62,68]],stars:[[150,-75],[266,-103],[381,-87]]},
     {name:'繁花似锦',hint:'先往左跳接露珠。每次落在花心，抬头找下一滴，最后接住门边的露珠。',start:54,door:420,dy:-79,gap:300,drops:[[38,-79,145,-19],[174,-44,240,-56],[287,-103,341,-80],[378,-108,420,-79,69]],stars:[[92,-62],[204,-86],[334,-106]]}
   ].map(level=>({...level,tall:true,locked:true})),
   init({game,stage}){game.age=stage.drops.map(()=>0)},
   tick({game,stage,p,burst,snd},dt){
     stage.drops.forEach(([x,y,b,h,w=64],i)=>{
       if(game.age[i])game.age[i]+=dt;
       else if(abs(x-p.x)<22&&abs(y-(p.y-16))<25){
         game.age[i]=dt;game.platforms.push([b,h,w,true]);
         game.locked=game.age.includes(0);
         burst(x,y,11,blues);burst(b,h,8,flowers[i]);
         snd(game.locked?'switch':'unlock')
       }
     })
   },
   draw(a){
     a.stage.drops.forEach(([x,y,b,h,w=64],i)=>{
       const age=a.game.age[i];
       blossom(a,[b,h,w],age,i);
       if(!age)dew(a.sx(x),y+round(2*sin(a.t*3+i)),a.t+i)
     })
   }
 };

 // Chapter 9. Red feathers open the door. A marked feather also needs
 // the corresponding wind when it is touched.
 function arrow(x,y,dir,bg='#fff1ab'){
   Art.sprite('wind'+dir+bg,x-9,y-8,19,17,()=>paintArrow(9,8,dir,bg))
 }
 function paintArrow(x,y,dir,bg){
   Art.box(x-9,y-8,19,17,3,ink);Art.box(x-8,y-7,17,15,2,bg);
   Art.rect(x-6,y-7,13,1,'#fffce1');
   for(let i=-4;i<=4;i++){
     const n=6-abs(i);
     if(dir){
       if(abs(i)<=1)Art.rect(x-5,y+i,11,1,ink);
       Art.rect(x+dir*(n-1)-1,y+i,3,1,ink)
     }else{
       if(abs(i)<=1)Art.rect(x+i,y-4,1,10,ink);
       Art.rect(x+i,y-n,1,3,ink)
     }
   }
 }
 function feather(x,y,d,t){
   Art.sprite('feather',x-8,y-9,17,17,()=>sprite(0,0,[
     '..........NNNNNN.',
     '........NNphhhhNN',
     '......NNppphhhhpN',
     '.....NppphhhhwpNN',
     '....NpphphhhwpprN',
     '...NhhpphhhwpprrN',
     '...NhppphhwppprNN',
     '..NhhpphhwppprNN.',
     '..NhhhphwpppNN...',
     '..NphhhwppprrN...',
     '..NphhwppprNN....',
     '..NppwpppNN......',
     '..NpwrrrN........',
     '..NwNNNN.........',
     '.NwN.............',
     'NwN..............',
     '.N...............'
   ],{N:'#582338',r:'#ca324a',p:'#fc5349',h:'#ff9767',w:'#fffbd3'}));
   if(d!=null)arrow(x,y+20,d,'#ffe7cc');
   Art.sparkle(x-10,y-8,round(2+sin(t*4)))
 }
 function windmill(x,y,dir,angle){
   const color=dir===0?'#70e3e6':'#ffbd42',shade=dir===0?'#178cba':'#cf552d';
   Art.rect(x-4,y,9,24,ink);Art.rect(x-2,y,5,24,'#995232');Art.rect(x-2,y,2,24,'#ffba56');
   Art.box(x-13,y+22,27,6,1,ink);Art.rect(x-12,y+23,25,2,'#f8a144');
   // Stepped radial blades, with a dark rim and a sunlit leading edge.
   for(let blade=0;blade<4;blade++){
     const a=angle+blade*Math.PI/2;
     for(let layer=0;layer<3;layer++){
       for(let i=4;i<=19;i++){
         const r=i<11?1:4-layer;
         const u=round(cos(a)*i-sin(a)*r),v=round(sin(a)*i+cos(a)*r);
         if(layer===0)Art.rect(x+u-r,y+v-r,2*r+1,2*r+1,ink);
         else if(i>=11&&i<19){
           const dx=round(cos(a)*i-sin(a)*4),dy=round(sin(a)*i+cos(a)*4);
           Art.rect(x+dx-r,y+dy-r,2*r+1,2*r+1,layer===1?shade:color)
         }else if(i<11)Art.rect(x+u,y+v,1,1,'#fbe686')
       }
     }
   }
   Art.oval(x,y,6,6,ink);Art.oval(x,y,4,4,golden);Art.oval(x-1,y-1,2,2,'#fff9c0');
   arrow(x,y-34,dir,color)
 }
 function drafts({sx,game,t}){
   const d=game.breeze;
   for(let i=0;i<11;i++){
     const u=(i*.31+t*.56)%1;
     const x=d===0?sx(28+(i*47)%429):sx(50+(d>0?u:1-u)*380);
     const y=d===0?-12-round(108*u):-30-(i*29)%81;
     const m=i%3===0?12:7;
     if(d){
       Art.rect(x,y,m,1,'#fffef7cc');Art.rect(x+2,y-2,4,1,'#fffef774');
       const xx=d>0?x+m:x;
       for(let k=1;k<3;k++)for(const side of [-1,1])Art.rect(xx-k*d,y+k*side,1,1,'#fffeda')
     }else{
       Art.rect(x,y,1,m,'#fffef7cc');Art.rect(x+2,y+2,1,4,'#fffef774');
       for(let k=1;k<3;k++)for(const side of [-1,1])Art.rect(x+k*side,y+k,1,1,'#fffeda')
     }
   }
 }
 Chapters[9]={
   name:'风车山谷',
   levels:[
     {name:'借东风',hint:'点一下谷底风车（E 键），让箭头向右。按住向右键，在岸边跳起，乘风飞到对面。',wind:-1,start:59,gap:210,stars:[[161,-62],[236,-78],[315,-51]]},
     {name:'一飞冲天',hint:'点风车把箭头调向上。从左岸跳到高台，碰到红羽毛就能开门。',wind:1,start:75,gap:148,platforms:[[240,-80,102]],feathers:[[245,-108]],stars:[[148,-104],[205,-109],[356,-70]]},
     {name:'西风追羽',hint:'这次门在左边。把风调向左，在右岸边起跳，飞过空中的羽毛。',wind:0,start:410,gap:205,door:68,feathers:[[254,-82]],stars:[[324,-61],[194,-57],[106,-29]]},
     {name:'落在风眼',hint:'先借右风跳到木门前，再跳去右岸找羽毛。点风车换成左风，跳回来时在门上方松开方向键。',wind:1,start:57,door:250,dy:-48,gap:282,platforms:[[250,-48,96]],feathers:[[425,-48]],stars:[[160,-72],[339,-99],[392,-71]]},
     {name:'雁去雁回',hint:'顺着右风过河，换上升气流原地跳，取下高处羽毛。转成左风回家。',wind:-1,start:113,door:62,gap:213,feathers:[[425,-111]],stars:[[204,-75],[294,-54],[392,-77]]},
     {name:'崖顶风梯',hint:'长跳要用向右的风，高跳要用向上的风。先过山谷，再在门下换风起跳。',wind:0,start:61,door:415,dy:-85,gap:216,platforms:[[413,-85,92]],feathers:[[222,-68]],stars:[[158,-60],[297,-65],[373,-103]]},
     {name:'两岸高飞',hint:'风向上时先在左岸跳起摘羽。再从岸边向右跳上高台，去找第二根羽毛。',wind:-1,start:72,gap:154,platforms:[[244,-81,77]],feathers:[[63,-111],[338,-109]],stars:[[177,-93],[248,-110],[394,-88]]},
     {name:'听风的羽毛',hint:'箭头标记的羽毛只在对应风向下才能拾取。先用上升气流摘右边那根，再乘左风飞向木门。',wind:1,start:416,door:72,gap:220,feathers:[[424,-107,0],[248,-81,-1]],stars:[[385,-79],[312,-57],[150,-63]]},
     {name:'顺逆之间',hint:'往右飞过山谷时接第一根羽毛，在右岸换上升气流摘第二根。再乘左风返回，换上升气流跳进门。',wind:0,start:75,door:74,dy:-83,gap:218,platforms:[[74,-83,90]],feathers:[[259,-84,1],[419,-110,0],[175,-58,-1]],stars:[[135,-39],[326,-64],[382,-82]]},
     {name:'风车大回环',hint:'用右风跳到中间再到右岸。换左风跳回中间，沿途接住两根带箭头的羽毛。最后借上升气流摘高处羽毛，跳进门。',wind:-1,start:55,door:410,dy:-46,gap:280,platforms:[[240,-25,84],[410,-46,86]],feathers:[[146,-78,1],[316,-110,-1],[235,-112,0]],stars:[[115,-48],[270,-94],[352,-88]]}
   ].map(level=>({...level,tall:true,locked:!!level.feathers})),
   init({game,stage}){
     game.breeze=stage.wind;game.angle=0;
     game.feathers=(stage.feathers||[]).map(([x,y,d])=>({x,y,d}))
   },
   targets(){return [{x:240,y:7,id:0,r:38}]},
   tap({game,burst,snd}){
     game.breeze=game.breeze===-1?1:game.breeze-1;
     burst(240,8,9,['#fffce3','#f9bc4b']);snd('switch')
   },
   tick({p,game,snd,burst},dt){
     game.angle+=(game.breeze||1)*dt*2.6;
     if(p.ground||p.vy>0)game.boosted=false;
     if(!p.ground && p.y<0){
       if(game.breeze===0){
         // Give the upward current one impulse at takeoff, with headroom to spare.
         if(!game.boosted&&p.vy<-290&&p.y>-33){p.vy=-389;game.boosted=true}
       }else if(p.vx){
         p.x=max(14,min(466,p.x+game.breeze*122*dt))
       }
     }
     for(let i=game.feathers.length-1;i>=0;i--){
       const {x,y,d}=game.feathers[i];
       if((d==null||d===game.breeze)&&abs(x-p.x)<22&&abs(y-(p.y-16))<26){
         game.feathers.splice(i,1);game.locked=game.feathers.length>0;
         burst(x,y,10,['#f95652','#ffedb4']);snd(game.locked?'switch':'unlock')
       }
     }
   },
   draw(a){
     drafts(a);
     windmill(a.sx(240),19,a.game.breeze,a.game.angle);
     for(const {x,y,d} of a.game.feathers){
       feather(a.sx(x),y+round(2*sin(a.t*2+x)),d,a.t)
     }
   }
 };
})();
