// Numbered paper lanterns, then picture riddles for the festival.
(() => {
 'use strict';
 const ink='#32233e',gold='#ffbf32',ivory='#fffbd9';
 const {rect,box,oval,sparkle}=Art;
 const digits=['010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111'];
 function lantern(x,y,n,current,t){
   const next=n===current, lit=n<current;
   const edge=lit?'#d63236':next?'#ff8131':'#5f5486';
   const fill=lit?'#ff8243':next?'#ffd243':'#a29acc';
   const panel=lit?'#ffd03f':next?'#fff79e':'#e8e1eb';
   if(next){
     oval(x,y,18,18,'#ffe2723d');oval(x,y,15,15,'#ffdc734f');
     sparkle(x+13,y-10,Math.round(1.6+Math.sin(t*5)),ivory)
   }
   const trail=Math.round(Math.sin(t*2+n));
   box(x-6,y-13,13,26,1,ink);
   rect(x-4,y-12,9,2,gold);
   rect(x-4,y+10,9,2,gold);
   rect(x-1,y+13,3,2,ink);
   rect(x-1+trail,y+15,3,4,lit?'#ba2733':'#7c4360');
   rect(x+trail,y+15,1,3,gold);
   oval(x,y,12,10,ink);
   oval(x,y,10,9,edge);
   oval(x,y,8,9,fill);
   oval(x,y,5,9,panel);
   if(lit){
     for(let i=-4;i<=4;i++)rect(x+i-1,y+2-Math.abs(i+1),2,3,ink)
   }else{
     const glyph=digits[n];
     for(let j=0;j<glyph.length;j++)
       if(glyph[j]==='1')rect(x-3+2*(j%3),y-5+2*Math.floor(j/3),2,2,ink)
   }
 }
 // Only the next numbered lamp reacts. Passing another is harmless, and
 // lights that have already been lit still shine after the player falls.
 function street(name,hint,lamps,stars,options={}){
   return {name,hint,lamps,stars,locked:true,phase:3,...options}
 }
 Chapters[3]={
   name:'花灯长街',
   levels:[
     street('依次点灯','让芽芽按数字顺序碰到灯笼。先走过一号灯，再向右跳，碰亮二号灯。',
       [[150,-22],[245,-73]],[[108,-23],[190,-62],[340,-22]],{phase:1}),
     street('身后有光','先往左跳，点亮身后的一号灯。往右走过二号灯，再起跳碰三号灯。',
       [[104,-70],[274,-22],[334,-74]],[[146,-60],[53,-22],[377,-54]],{start:207,phase:2}),
     street('归途向左','一直朝左走。过河的时候点亮二号灯，到了左岸再跳一次。',
       [[343,-22],[239,-77],[127,-69]],[[288,-55],[184,-54],[119,-23]],{start:410,door:76,gap:110}),
     street('先远后近','先走到门前的一号灯，回到二号灯，朝右跳起来点亮最后一盏。',
       [[328,-22],[194,-22],[255,-72]],[[130,-20],[240,-26],[345,-78]],{phase:2}),
     street('一上一下','朝一号灯跳，在空中再跳一次。回到地面点亮二号灯，接着原地二段跳。',
       [[160,-124],[305,-23],[305,-114]],[[109,-62],[230,-100],[360,-26]],{double:true}),
     street('两岸传灯','先过河碰一号灯，再向左跳回来。点亮三号灯后，最后一次从草地边缘跳向右岸。',
       [[332,-22],[240,-70],[132,-22],[305,-65]],[[165,-65],[265,-97],[370,-24]],{gap:88,phase:1}),
     street('楼下等你','沿左边的两级台阶点灯，再走下去找三号。回到最左边，重新登高跳到门口。',
       [[164,-73],[242,-103],[329,-20],[332,-103]],[[105,-59],[210,-22],[304,-54]],
       {door:390,dy:-78,tall:true,phase:2,platforms:[[155,-40,72],[243,-82,64],[386,-78,100]]}),
     street('走个回头','到最高的岛上点亮二号灯后，向左跳回第一座小岛，再向右走。',
       [[85,-21],[254,-94],[170,-58],[334,-52]],[[130,-70],[218,-102],[379,-76]],
       {gap:254,start:44,door:423,tall:true,platforms:[[164,-38,76],[252,-74,62],[334,-34,65]]}),
     street('左右逢源','先左后右，点亮两端的灯。回头找三号灯，再到左边的平台上起跳碰四号灯，回到中间。',
       [[57,-74],[414,-78],[294,-20],[166,-108]],[[122,-20],[218,-78],[354,-74]],
       {start:209,door:254,tall:true,phase:2,platforms:[[165,-45,54],[359,-40,53]]}),
     street('万家灯火','先去山顶，再回左岸。点亮三号灯后，利用二段跳去右岸高处找四号灯。记得回头点最后一盏！',
       [[237,-107],[83,-22],[157,-67],[402,-110],[323,-60]],[[114,-67],[197,-107],[366,-86]],
       {gap:294,start:49,door:436,double:true,platforms:[[155,-44,72],[239,-80,56],[324,-38,72]]})
   ],
   init({game}){game.lit=0},
   tick({p,stage,game,burst,snd}){
     if(!game.locked)return;
     const [x,y]=stage.lamps[game.lit];
     if(Math.abs(x-p.x)>22||Math.abs(y-p.y+16)>25)return;
     game.locked=++game.lit<stage.lamps.length;
     burst(x,y,13,['#ffd456','#ff7148',ivory]);
     snd(game.locked?'switch':'unlock')
   },
   draw({stage,game,sx,t}){
     stage.lamps.forEach(([x,y],n)=>lantern(sx(x),y+Math.round(Math.sin(2*t+n)),n,game.lit,t))
   }
 };
 // Each riddle gives a short clue in the level name. The glowing dots
 // above the cards count every step, including taps on the title itself.
 const sky='#34426b';
 const goldLight='#ffe94a';
 const cards={
   sun(x,y){
     for(let k=0;k<8;k++){
       const dx=Math.cos(k*Math.PI/4),dy=Math.sin(k*Math.PI/4);
       for(let r=8;r<=10;r++)rect(x+dx*r-1,y+dy*r-1,3,3,gold)
     }
     oval(x,y,7,7,'#cb4a22');oval(x,y,6,6,'#ff8a1b');
     oval(x-1,y-1,5,5,goldLight);box(x-4,y-4,4,3,1,ivory)
   },
   moon(x,y){
     oval(x-1,y+1,9,9,'#ff9c23');oval(x-1,y,9,9,goldLight);
     oval(x+3,y-3,8,8,sky);sparkle(x+4,y-4,3,ivory);
     rect(x-8,y-2,2,4,ivory)
   },
   star(x,y){Art.star(x,y);sparkle(x+8,y-7,2,ivory)},
   cloud(x,y){
     oval(x-6,y,5,5,'#88c1fa');oval(x+1,y-3,7,7,'#a0d5ff');oval(x+7,y,5,5,'#9accff');
     oval(x-6,y-1,4,4,'#ddf5ff');oval(x+1,y-4,6,6,'#eefcff');oval(x+7,y-1,4,4,'#d0f2ff');
     rect(x-6,y+1,14,4,'#91c6f6');rect(x-9,y+8,18,1,'#d7f8ff')
   },
   rain(x,y){
     for(let i=0;i<10;i++){
       const r=Math.floor(i*.72);
       rect(x-r,y+i-11,2*r+1,1,'#45dfff')
     }
     oval(x,y+3,7,7,'#3882f0');oval(x-1,y+2,6,6,'#45dfff');
     box(x-5,y,3,5,1,ivory);rect(x-2,y-2,1,2,ivory)
   },
   bud(x,y){
     rect(x-1,y-2,3,10,'#79cc4a');
     for(let i=-1;i<=1;i+=2){
       oval(x+i*6,y-5,5,4,'#78d335');
       oval(x+i*7,y-7,4,3,'#afea3e');
       rect(x+i*8-1,y-9,3,2,ivory)
     }
     oval(x,y+8,9,2,'#e1894f');rect(x-4,y+6,7,2,'#ffd081')
   },
   flower(x,y){
     for(let i=0;i<5;i++){
       const dx=Math.round(7*Math.sin(i*2*Math.PI/5)),dy=-Math.round(7*Math.cos(i*2*Math.PI/5));
       oval(x+dx,y+dy,4,4,'#f05273');oval(x+dx,y+dy-1,3,3,'#ff9abc')
     }
     oval(x,y,5,5,'#b65342');oval(x,y,4,4,goldLight);rect(x-2,y-2,2,2,ivory)
   },
   leaf(x,y){
     for(let i=0;i<15;i++){
       const w=Math.min(i+2,7,16-i);
       rect(x+7-i-w,y-9+i,w*2,1,'#ff8933');
       rect(x+7-i-w,y-9+i,w,1,'#ffcb49')
     }
     for(let i=0;i<16;i++)rect(x+5-i,y-6+i,2,2,'#be5024')
   },
   snow(x,y){
     for(let i=-10;i<=10;i++){
       rect(x+i,y-1,1,3,'#8fdeff');rect(x-1,y+i,3,1,'#8fdeff')
     }
     for(let i=-7;i<=7;i++){
       rect(x+i-1,y+i,3,2,ivory);rect(x+i-1,y-i,3,2,ivory)
     }
     for(let d of [-1,1]){
       rect(x-3,y+d*8,7,1,ivory);rect(x+d*8,y-3,1,7,ivory)
     }
     oval(x,y,3,3,'#76eeff')
   }
 };
 const cardY=-108;
 function cardX(stage,i){
   // Make room for the door when the exit stands on a high platform.
   const center=stage.dy?(stage.door>240?191:274):240;
   return center+(i-(stage.pictures.length-1)/2)*80
 }
 function riddle(name,hint,pictures,answer,stars,options={}){
   return {name,hint,pictures,answer,stars,locked:true,tall:true,titleTap:answer.some(i=>i<0),...options}
 }
 // Positive and zero steps refer to card indices. Negative steps refer
 // to title characters counted from the left, starting at -1.
 function choose({stage,game,t,snd,burst},id){
   if(!game.locked)return;
   const match=stage.answer[game.step]===id;
   const x=id<0?240:cardX(stage,id);
   game.feedback={id,match,time:t};
   if(!match){
     game.step=0;snd('fall');burst(x,cardY,6,['#ff8b78','#fa5545']);return
   }
   game.locked=++game.step<stage.answer.length;
   snd(game.locked?'switch':'unlock');
   burst(x,id<0?cardY-22:cardY,10);
   if(!game.locked)burst(game.door,game.dy-17,13)
 }
 Chapters[7]={
   name:'画中藏谜',
   levels:[
     riddle('日月星辰','依次点太阳、月亮、星星。上面的小灯全亮就能进门。点错会从头计数。',
       ['moon','star','sun'],[2,0,1],[[123,-21],[228,-67],[331,-24]],{phase:3}),
     riddle('拨云见日','先点云朵，云散了，太阳就在原处。点一下露出来的太阳，再跳过河。',
       ['rain','cloud','snow'],[1,1],[[169,-23],[240,-76],[313,-29]],{gap:106,phase:0,uncover:true}),
     riddle('种花三步','依次点水滴、嫩芽和花。接着跳上两级台阶。',
       ['flower','bud','rain','leaf'],[2,1,0],[[125,-48],[221,-58],[317,-76]],{phase:4,platforms:[[200,-34,84],[347,-63,138]],door:375,dy:-63}),
     riddle('双月为朋','两个「月」合成一个「朋」。连续点两次同一张月亮牌，再往左跳过山谷。',
       ['star','moon','sun'],[1,1],[[324,-23],[242,-73],[147,-36]],{start:415,door:74,gap:95,phase:3}),
     riddle('由小到大','找出三颗星，从最小的开始点，最后点最大的。走到岸边，用二段跳过河。',
       ['medium','sun','large','small'],[3,0,2],[[109,-31],[173,-72],[328,-73]],{double:true,phase:2,gap:208}),
     riddle('给花浇水','先点水滴，再点标题里的「花」。用键盘可以按 E 选图，按数字键 2 选第二个字。',
       ['leaf','rain','snow'],[1,-2],[[149,-70],[237,-38],[340,-69]],{phase:0,gap:202,platforms:[[240,-19,72]]}),
     riddle('一日三秋','一天里过了三个秋天。点一次太阳，再连续点三次秋叶。接着向左登上高台。',
       ['snow','leaf','sun','flower'],[2,1,1,1],[[322,-63],[241,-29],[182,-73]],{start:413,door:85,dy:-49,phase:1,platforms:[[111,-49,133]]}),
     riddle('拆开明字','先点标题里的「明」，再从左到右点出它的两部分，太阳和月亮。最后跳过两道缺口。',
       ['moon','star','sun'],[-3,2,0],[[142,-61],[237,-20],[340,-56]],{phase:3,gap:250,platforms:[[240,0,64]]}),
     riddle('镜中日月星','镜子会把顺序倒过来。从标题最右边开始，依次点星星、月亮和太阳三张牌。',
       ['moon','sun','star','snow'],[2,0,1],[[101,-72],[202,-19],[345,-71]],{phase:2,start:250,door:388,gap:0}),
     riddle('春夏秋冬','先点季节的字，再点代表它的图。春天有花，夏天有太阳，秋天有落叶，冬天有雪。',
       ['leaf','flower','snow','sun'],[-1,1,-2,3,-3,0,-4,2],[[126,-64],[240,-78],[357,-63]],{phase:4,gap:256,platforms:[[165,-32,66],[240,-54,57],[315,-32,66]]})
   ],
   init({game}){game.step=0},
   title(a,index){choose(a,-index-1)},
   tap:choose,
   targets({stage,game}){
     if(!game.locked)return [];
     const answer=stage.answer[game.step];
     const result=stage.pictures.map((_,id)=>({id,x:cardX(stage,id),y:cardY,r:28}));
     if(answer<0)return result;
     result.unshift(...result.splice(answer,1));return result
   },
   draw({stage,game,sx,t,ctx}){
     const fb=game.feedback;
     const flash=fb && t-fb.time<.36;
     if(!game.locked&&!flash)return;
     for(let i=0;i<stage.answer.length;i++){
       const x=sx(cardX(stage,(stage.pictures.length-1)/2)+15*(i-(stage.answer.length-1)/2));
       box(x-4,cardY-32,9,9,2,ink);
       box(x-2,cardY-30,5,5,1,i<game.step?goldLight:flash&&!fb.match?'#f04952':'#a4a0ab')
     }
     stage.pictures.forEach((picture,i)=>{
       const selected=flash&&fb.id===i;
       const x=sx(cardX(stage,i))+(selected&&!fb.match?Math.round(Math.sin(t*60)*3):0);
       const y=cardY+Math.round(Math.sin(t*2+i)*1.4);
       const lit=selected&&fb.match;
       box(x-18,y-18,37,39,2,ink);
       box(x-16,y-16,33,34,2,lit?'#6cea89':selected?'#ff4d57':'#df8844');
       box(x-16,y-16,33,32,2,lit?'#b5ffab':selected?'#ff8d83':'#ffdb7a');
       box(x-13,y-13,27,27,2,sky);
       rect(x-12,y-16,19,1,ivory);
       if(stage.uncover&&game.step>0&&i===1)picture='sun';
       if(cards[picture])cards[picture](x,y);
       else{
         const scale={small:.53,medium:.96,large:1.4}[picture];
         ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);Art.star(0,0);ctx.restore()
       }
     })
   }
 };

})();
