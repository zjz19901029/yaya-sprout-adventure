// All artwork is drawn on an integer pixel grid.
const Art = (() => {
 let c, seed;
 const min=Math.min,sin=Math.sin, cos=Math.cos, round=Math.round, floor=Math.floor;
 const ink='#2c2638', gold='#ffca32';
 const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const int=(a,b)=>a+floor(rnd()*(b-a+1));
 function rect(x,y,w,h,color){
   c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
 }
 function dot(x,y,color){rect(x,y,1,1,color)}
 function oval(x,y,w,h,col){
   for(let i=-h;i<=h;i++){
     let r=round(w*Math.sqrt(1-i*i/(h+.2)**2));
     rect(x-r,y+i,2*r+1,1,col);
   }
 }
 function box(x,y,w,h,b,col){
   rect(x+b,y,w-2*b,h,col);rect(x,y+b,w,h-2*b,col);
   if(b>1)rect(x+1,y+1,w-2,h-2,col);
 }
 function stamp(x,y,rows,pal){
   rows.forEach((line,j)=>{for(let i=0;i<line.length;i++) if(pal[line[i]])dot(x+i,y+j,pal[line[i]])})
 }
 function layer(w,h,draw){
   const save=c, out=document.createElement('canvas');
   out.width=w;out.height=h;c=out.getContext('2d');c.imageSmoothingEnabled=false;
   draw();c=save;return out;
 }
 // Reuse small, unscaled pixel sprites. The key describes a finite pose, never a time or location.
 const sprites=new Map();
 function sprite(id,x,y,w,h,paint){
   let image=sprites.get(id);
   if(!image){
     const state=seed;
     image=layer(w,h,paint);
     seed=state;
     if(sprites.size>=48)sprites.delete(sprites.keys().next().value);
     sprites.set(id,image)
   }
   c.drawImage(image,round(x),round(y))
 }
 function cloud(x,y,size,alpha=1){
   c.save();c.globalAlpha=alpha;
   const dir=rnd()>.5?1:-1;
   // Each lobe has its own radius and height, with scalloped bands of shade.
   let puffs=[[-1.68,.10,.37],[-1.20,.28,.56],[-.72,.29,.36],[-.28,.6,.75],[.44,.48,.57],[.96,.16,.34],[1.36,.18,.39],[1.68,.07,.23]];
   puffs=puffs.map(([a,b,r])=>[round(x+dir*a*size),round(y-b*(.75+.5*rnd())*size),round(r*size*(.95+rnd()*.22))]);
   function fill(off,col,shift=0,trim=0) {
     for(const [a,b,r] of puffs) {
       let yy=round(b+off*size), xx=round(a+dir*shift*size);
       for(let i=-r;i<=r && yy+i<=y-trim;i++){
         let d=round(r*Math.sqrt(1-i*i/(r+.18)**2));
         rect(xx-d,yy+i,2*d+1,1,col)
       }
     }
   }
   fill(0,'#fffef6');
   fill(.24,'#eafaff',.035,1);
   fill(.48,'#d1efff',.115,2);
   fill(.77,'#c2e8ff',.15,3);
   for(let i=0;i<6;i++){
     let a=int(-size*2,size*2),len=int(3,round(size*1.3));
     rect(x+a-len*.5,y+int(-2,3),len,1,'#eefbff');
   }
   c.restore();
 }
 // Palette maps are applied once to the distant scenery, leaving the sprites vivid.
 const palettes=[
   null,
   ['#453467','#6c578d','#9e70a0','#cc8393','#fc9570','#ffb96d','#ffdd91','#fff2cd'],
   ['#221e4f','#35316d','#55438b','#805abe','#b781df','#de98d2','#ffbed2','#ffe8db'],
   ['#111835','#192452','#20366f','#314c98','#405fac','#5483ce','#759fea','#96cafa'],
   ['#3a3b72','#4e6499','#7188bc','#95b9df','#c7cdf4','#f1cecd','#ffedbe','#fffde8']
 ];
 function recolor(w,h,g,phase){
   const pal=palettes[phase].map(color=>color.slice(1).match(/../g).map(hex=>parseInt(hex,16)));
   const pic=c.getImageData(0,0,w,h),data=pic.data;
   for(let j=0;j<data.length;j+=4){
     let light=(data[j]*.42+data[j+1]*.42+data[j+2]*.16)/255;
     let f=light*6.999,i=floor(f);
     for(let k=0;k<3;k++)data[j+k]=pal[i][k]+(pal[i+1][k]-pal[i][k])*(f-i)
   }
   c.putImageData(pic,0,0);
   const gx=round(w*(phase===1?.74:.226)),gy=round(g*(phase===1?.48:.38)),r=phase===3?13:16;
   if(phase===2||phase===3){
     for(let j=0;j<120;j++){
       let x=int(1,w),y=int(0,round(g*.76));
       if(j%18===0)sparkle(x,y,1,'#ffffcb');
       else dot(x,y,j%3?'#fff5fa94':'#ffffed')
     }
   }
   for(let i=r*3;i>r;i-=4)oval(gx,gy,i,i,'#ffe96e0a');
   oval(gx,gy,r,r,'#fffcd2');
   if(phase===3){
     oval(gx-4,gy-6,3,2,'#ffe8b6');oval(gx+5,gy+4,2,2,'#ffe8b6');
     oval(gx-2,gy+6,1,1,'#ffe8b6');
   }else{
     rect(gx-26,gy+7,20,1,'#fff2c7');rect(gx-10,gy+11,36,1,'#ffdb9c')
   }
 }
 function sky(w,h,g,level,phase){
   return layer(w,h,()=>{
     seed=35+level*37;
     const grad=c.createLinearGradient(0,0,0,g+10);
     grad.addColorStop(0,'#54baff');grad.addColorStop(.52,'#88dbfd');grad.addColorStop(1,'#ffeeca');
     rect(0,0,w,h,grad);
     for(let i=0;i<26;i++){
       const x=int(-40,w),y=int(g*.1,g*.83);
       rect(x,y,int(8,38),1,'#eeffff44');if(rnd()>.5) rect(x+6,y+2,int(4,13),1,'#eeffff40')
     }
     // High, detached clouds and banks of cumulus
     cloud(w*.24,g*.31,9,.87);cloud(w*.695,g*.24,6,.95);
     cloud(w*.914,g*.47,30,.99);cloud(w*.052,g*.55,34);
     cloud(w*.28,g*.72,15,.9);cloud(w*.68,g*.61,9,.8);
     for(let i=0;i<=10;i++)cloud(i*w/10,round(g*.9)+int(-4,10),int(13,26),.82);
     cloud(-5,g*.80,34);cloud(w-4,g*.73,31);
     // Receding ridges
     function range(base,peaks,colors,texture){
       const top=[];
       let noise=0;
       for(let x=0;x<w;x++){
         noise=noise*.92+rnd()*1.4-.7;
         let a=0;
         for(let [cx,hh,ww] of peaks) a=Math.max(a,hh*Math.pow(Math.max(0,1-Math.abs(x/w-cx)/ww),1.18));
         let y=round(base-a+noise+2*sin(x*.078)+1.5*cos(x*.166));
         top.push(y);
         rect(x,y,1,h-y,colors[0]);
       }
       for(let x=0;x<w;x++){
         let y=top[x];
         let slope=(top[Math.min(w-1,x+9)]-top[Math.max(x-9,0)]);
         if(slope<0){
           let n=round(-slope*1.2+rnd()*5);
           for(let i=0;i<n;i++)if(y+i>=(top[x+floor(i*.86)]||0))rect(x+floor(i*.86),y+i,3,1,colors[1])
         }
         if(texture && rnd()<.75){
           let t=int(2,texture),col=colors[2];
           rect(x,y-t,1,t+3,col);rect(x-1,y-round(t*.75),3,round(t*.75)+3,col);
           rect(x-2,y-round(t*.46),5,round(t*.46)+2,col);rect(x-3,y-round(t*.28),7,round(t*.28)+2,col)
         }
       }
     }
     range(g+5,[[0,58,.27],[.24,43,.16],[.41,23,.11],[.61,42,.19],[.68,58,.2],[.9,35,.19],[1,69,.19]],['#8fc9eb','#b1e2f3']);
     range(g+13,[[0,42,.15],[.17,46,.23],[.36,25,.17],[.51,15,.15],[.74,45,.21],[1,67,.23]],['#73bad9','#98d9e8','#73bad9'],4);
     range(g+26,[[0,50,.28],[.29,27,.21],[.6,14,.18],[.82,36,.18],[1,57,.17]],['#59abba','#73c7c0','#59abba'],6);
     for(let i=0;i<30;i++){
       let x=int(-20,w),y=g+int(-16,18);
       rect(x,y,int(6,41),1,'#dcffff40');
     }
     // Lake and reflections
     let lake=c.createLinearGradient(0,g+20,0,h);
     lake.addColorStop(0,'#aeedf1');lake.addColorStop(.35,'#64cde2');lake.addColorStop(1,'#4599cf');
     rect(0,g+19,w,h-g,lake);
     for(let i=0;i<520;i++){
       let x=int(0,w), y=int(g+19,h);
       rect(x,y,int(1,13),1, rnd()>.55?'#eaffff77':'#377acd29')
     }
     for(let side=0;side<2;side++){
       c.save(); if(side){c.translate(w,0);c.scale(-1,1)}
       for(let i=0;i<3;i++){
         let y=g+round((h-g)*[.34,.56,.84][i]), len=w*[.46,.395,.33][i];
         let col=['#459cad','#32889d','#286988'][i];
         for(let x=0;x<len;x++){
           let a=round((len-x)*.34+sin(x*.06)*3+int(1,4));
           if(x<len-14 && rnd()>.4){
             let t=int(4,13);
             for(let j=0;j<t;j++)rect(x-floor(j*.21),y-a+j-t,1+floor(j*.21)*2,2,col)
           }
           rect(x,y-a,1,a+1,col);
           rect(x,y+1,1,int(1,5),'#267eaa50')
         }
         for(let k=0;k<20;k++)rect(int(len-35,len+6),y+int(1,5),int(2,8),1,'#99edea')
       }
       c.restore()
     }
     if(phase)recolor(w,h,g,phase);
   })
 }
 function bush(x,y,r){
   const colors=['#245b53','#368759','#5ab743','#8edb3e','#c4ee50'];
   for(let i=0;i<14;i++){
     let a=int(-r,r),s=int(3,round(r*.54)),py=y-round((r-Math.abs(a))*.6+rnd()*r*.24);
     oval(x+a,py,s,s,colors[0]);oval(x+a,py-1,s-1,s-1,colors[1]);
     oval(x+a,py-s*.34,s-1,round(s*.6),colors[2]);
     oval(x+a-1,py-s*.65,round(s*.67),round(s*.34),colors[3]);
     if(rnd()<.7)rect(x+a-1,py-s,3,1,colors[4]);
   }
 }
 function grass(x,y){
   let col=rnd()<.7?'#58ad2d':'#97d62c';
   rect(x-2,y-2,5,2,col);rect(x,y-int(3,5),1,4,col);
   dot(x+2,y-3,col);dot(x-3,y-3,col);dot(x-4,y-4,col);
 }
 function flower(x,y,type){
   const h=int(5,9);
   rect(x,y-h,1,h,'#2f853c');
   rect(x-2,y-3,2,2,'#4fb52e');dot(x-3,y-4,'#81cf2f');
   rect(x+1,y-4,2,2,'#54b630');
   const colors=[['#fffced','#ffb51a','#cea48a'],['#ff8759','#fff074','#b53d55'],['#fff440','#ff8423','#d57129'],['#fffaf1','#ffb51a','#dcaa92']];
   const [a,b,d]=colors[type%4];
   stamp(x-3,y-h-3,['..aa..','..aa..','aabbaa','aabbaa','ddaad.','..dd..'],{a,b,d});
 }
 function mushroom(x,y,s){
   c.save();c.translate(x,y);c.scale(s,s);
   stamp(-6,-11,['....nnnn....','..nnrrrrnn..','.nwwrrrrrrn.','.nwwrrrwrrn.','nrrrrrwwwrrn','nrwrrrrwrdrn','ndrrrddddddn','.nnnnnnnnnn.','....nttn....','....nwwn....','...nwwwwn...'],{n:'#643338',d:'#bd3936',r:'#ff5839',w:'#fff5d7',t:'#dd9954'});
   c.restore()
 }
 function vine(x,y,n){
   let a=0;
   for(let i=0;i<n;i++){
     if(i%4===0)a+=int(-1,1);
     rect(x+a,y+i,2,1,'#315039');
     if(i%4===1){
       let side=i%8===1?1:-1;
       let l=x+a+(side===1?1:-3);
       box(l,y+i,4,4,1,'#304437');rect(l+1,y+i,2,3,'#5aaf32');rect(l+1,y+i,2,1,'#9fd434')
     }
   }
 }
 function island(l,r,y,depth,decor=true){
   let n=r-l;
   seed=round(8427+n*7+l);
   const left=l<0,right=r>c.canvas.width;
   if(decor){
     if(left){
       bush(2,y-3,22);bush(27,y-1,11)
     }
     if(right){
       bush(r-22,y-1,24);bush(r-52,y-2,10)
     }
     for(let x=l+5;x<r-4;x+=int(3,11))grass(x,y);
     if(left){
       flower(16,y,0);flower(24,y,2);mushroom(39,y,1);
       flower(l+round(n*.68),y,3);flower(r-16,y,2);flower(r-10,y,0)
     }
     if(right){
       flower(l+15,y,0);flower(l+22,y,1);mushroom(r-48,y,1);flower(r-40,y,0);flower(r-32,y,2);
       flower(l+round(n*.36),y,2)
     }
   }
   // Irregular basalt clumps, cut earth and a thick turf cap.
   const cols=['#573849','#74404a','#8e4944','#ab5e3f','#bf7246','#d88c4c'];
   let bottom=[];
   for(let i=0;i<n;){
     let len=int(5,13), t=Math.min(left?1:i/(n*.43),right?1:(n-i)/(n*.43),1);
     let d=round(depth*(.37+t*.63))+int(-6,4);
     for(let k=i;k<Math.min(n,i+len);k++)bottom[k]=d;
     i+=len;
   }
   for(let i=0;i<n;i++){
     let x=l+i;
     rect(x-1,y+3,3,bottom[i]+1,ink);rect(x,y+4,1,bottom[i],cols[0]);
   }
   for(let row=0;row<depth+5;row+=7){
     let j=int(-8,0);
     while(j<n){
       let s=int(6,15),a=Math.max(1,j),b=Math.min(n-1,j+s);
       j+=s;
       if(b-a<3)continue;
       let d=Math.min(...bottom.slice(a,b)),py=row+int(1,3);
       if(py+4>d)continue;
       let shade=Math.min(4,Math.max(0,round(4.6-(py/depth)*5)+int(-1,1)));
       box(l+a,y+py,b-a,Math.min(d-py+1,10),1,cols[shade]);
       if(rnd()<.66)rect(l+a+1,y+py,Math.max(1,b-a-3),1,cols[shade+1]);
       if(rnd()<.65)rect(l+a+2,y+py+3,2,2,cols[Math.max(0,shade-1)])
     }
   }
   for(let i=0;i<n;i+=2){
     let x=l+i;
     let k=int(9,14);
     rect(x,y+5,2,k,'#633339'); rect(x,y+4,2,k-2,'#9f5132');
     rect(x,y+3,2,k-4,'#d68740');
   }
   for(let i=0;i<n;i+=3){
     let x=l+i,d=round(9+2*sin(i*.35)+int(0,3));
     box(x-2,y+1,7,d+2,1,'#34412d');
     box(x-1,y,5,d+1,1,'#388336')
   }
   for(let i=0;i<n;i+=2){
     let x=l+i,d=round(6+2*sin(i*.35)+int(0,3));
     rect(x,y,2,d,'#62b629');rect(x,y,2,d-int(1,4),'#96d822');
     rect(x,y,2,int(1,3),'#cbee3d');rect(x,y,2,1,'#e0fa5e');
     if(rnd()<.3)dot(x,y+int(3,6),'#d9f74b');
   }
   rect(l,y-1,n,1,'#5f9927');
   for(let i=0;i<n;i+=int(4,11)){
     rect(l+i,y-1,int(1,3),1,'#c5ee49')
   }
   for(let x=l+int(3,6);x<r;x+=int(38,71))vine(x,y+8,int(10,26));
   if(!right)vine(r-3,y+7,22);
 }
 function star(x,y,empty=false){
   sprite(empty?'empty':'star',x-8,y-8,16,17,()=>paintStar(8,8,empty))
 }
 function paintStar(x,y,empty){
   stamp(x-8,y-8,[
   '.......nn.......',
   '......nyyn......',
   '......nwyn......',
   '.....nwyyyn.....',
   '.....nwyyyn.....',
   '.nnnnwyyyynnnnn.',
   'nwwwwyyyyyyyyyyn',
   'nyyyyyyyyyyyyoan',
   '.noyyyyyyyyyoan.',
   '..noyyyyyyyoan..',
   '...nyyyyyyyon...',
   '...nyyyyyyyon...',
   '...nyyyooyyon...',
   '..nyyyannayyon..',
   '..nyoannnnayon..',
   '..naan....naan..',
   '...nn......nn...'],empty?{n:'#968c86',w:'#f2e9d8',y:'#d0c8bb',a:'#b7aa9a',o:'#c1b6aa'}:{n:'#743e25',w:'#fffed3',y:'#ffe833',o:'#ffbc15',a:'#ff8f1c'})
 }
 function sparkle(x,y,r,color='#fffde4'){
   rect(x-r,y,2*r+1,1,color);rect(x,y-r,1,2*r+1,color);if(r>2)rect(x-1,y-1,3,3,color);
 }
 function hero(x,y,face,t,running,air,dead){
   c.save();c.translate(round(x),round(y));c.scale(face,1);
   const walk=running&&!air?sin(t*20):0, breathe=air?0:round(sin(t*3)*.65);
   if(dead)c.rotate(t*8);
   let a=air?-2:round(walk*2),b=air?2:-a;
   box(-9-a,-6+min(a,0),6,6,1,ink);box(4+a,-6+min(b,0),6,6,1,ink);
   c.translate(0,breathe-round(Math.abs(walk))-2);
   // Scarf tails
   let u=round(sin(11*t));
   sprite('scarf',-21,-13+u,10,7,()=>stamp(0,0,['nnn....nnn','nrrnnnnrrn','.nrrrrrrnn','..nnrrrnn.','....nrrrn.','...nrrnnn.','..nnnn....'],{n:ink,r:'#f34b3a'}));
   box(-10,-10,21,8,3,ink);box(-8,-9,17,6,1,'#e9e2ce');rect(-6,-8,13,4,'#fffdf2');
   box(-12,-12,24,8,2,ink);box(-10,-11,20,5,1,'#cd2c31');rect(-9,-10,18,3,'#ff5130');rect(-6,-8,9,1,'#ff8052');
   // Springy sprout
   c.save();c.translate(0,-24);
   c.translate(running?-2:round(sin(t*3)*.85),0);
   sprite('leaf',-9,-12,19,11,()=>stamp(0,0,[
    '............nnnnn..',
    '...........ngggggn.',
    '.nnnnn....ngllgggn.',
    'ngggggnn.ngllggssn.',
    'nggllggn.nggggssn..',
    'nsggggsnnngssnnn...',
    '.nsssssnngnnn......',
    '..nnnnnnggn........',
    '.......ngn.........',
    '.......ngn.........',
    '.......nnn.........'],{n:ink,g:'#83d52c',s:'#3b9c3c',l:'#d2f952'}));
   c.restore();
   const eyes=dead||t%3.78>3.63;
   sprite((air?'air':'ground')+(eyes?'blink':'open'),-14,-28,28,20,()=>{
     c.translate(14,28);
     paintHead(eyes,air)
   });
   c.restore()
 }
 function paintHead(blink,air){
   stamp(-14,-28,[
    '..........nnnnnnnn..........',
    '.......nnnnnnnnnnnnnn.......',
    '.....nnnnwwwwwwwwwwnnnn.....',
    '....nnnwwwwwwwwwwwwwwnnn....',
    '...nnwwwwwwwwwwwwwwwwwwnn...',
    '...nnwwwwwwwwwwwwwwwwwwnn...',
    '..nnwwwwwwwwwwwwwwwwwwwwnn..',
    '..nnwwwwwwwwwwwwwwwwwwwwnn..',
    '.nnwwwwwwwwwwwwwwwwwwwwwwnn.',
    '.nnwwwwwwwwwwwwwwwwwwwwwwnn.',
    'nnwwwwwwwwwwwwwwwwwwwwwwwwnn',
    'nnwwwwwwwwwwwwwwwwwwwwwwwwnn',
    'nnwwwwwwwwwwwwwwwwwwwwwwwwnn',
    'nnwwwwwwwwwwwwwwwwwwwwwwwwnn',
    'nnswwwwwwwwwwwwwwwwwwwwwwwnn',
    '.nnsswwwwwwwwwwwwwwwwwwwsnn.',
    '.nnssssswwwwwwwwwwwwwwsssnn.',
    '..nnnssssssssssssssssssnnn..',
    '....nnnnssssssssssssnnnn....',
    '.......nnnnnnnnnnnnnn.......'],{n:ink,s:'#e8ddcf',w:'#fffef4'});

   for(let i of [-4,7]){
     if(blink)rect(i-1,-16,4,1,ink);
     else {rect(i,-19,2,5,ink);if(!air)dot(i,-19,'#54445a')}
   }
   rect(-8,-15,4,2,'#ff9586');rect(9,-15,3,2,'#ff9586');
   if(air)box(1,-16,3,3,1,ink);
   else {rect(1,-14,3,1,ink);dot(0,-15,ink);dot(4,-15,ink)}
 }
 function sign(x,y,dir=1){
   sprite(dir===1?'right':'left',x-16,y-26,33,28,()=>paintSign(16,26,dir))
 }
 function paintSign(x,y,dir){
   c.save();c.translate(x,y);c.scale(dir,1);
   box(-3,-25,7,26,1,'#482d2c');rect(-2,-24,4,24,'#9c5131');rect(-2,-6,1,6,'#f7ae50');
   box(-14,-23,29,17,2,'#472737');box(-13,-22,27,14,1,'#ae562b');rect(-12,-21,25,11,'#e99739');
   rect(-12,-22,25,1,'#ffdf85');rect(-12,-21,24,1,'#ffc258');
   rect(-11,-17,4,1,'#f7bf60');rect(6,-12,6,1,'#bf632d');rect(-10,-11,5,1,'#b46532');
   for(let i of [-11,11]){rect(i,-16,2,2,'#6d3b36');dot(i,-16,'#ffe494')}
   stamp(-7,-20,['........nn.....','........nrnn...','........nrrrn..','nnnnnnnnnrrrrn.','nrrrrrrrrrrrrrn','nrrrrrrrrrrrrrn','nnnnnnnnnrrrrn.','........nrrrn..','........nrnn...','........nn.....'],{n:'#552935',r:'#ff4126'});
   c.restore()
 }
 function door(x,y,t,open,locked,feet=false){
   c.save();c.translate(round(x),round(y));
   if(feet){
     box(-14,-6+round(2*sin(t*18)),7,6,1,ink);box(7,-6-round(2*sin(t*18)),7,6,1,ink);c.translate(0,-5)
   }
   sprite(locked?'lock':open?'open':'door',-36,-58,73,70,()=>{
     c.translate(36,58);paintDoor(open,locked)
   });
   c.restore()
 }
 function paintDoor(open,locked){
   // Sandstone arch
   function arch(r,dy,col){
     oval(0,-32+dy,r,r,col);rect(-r,-32+dy,2*r+1,31-dy,col)
   }
   arch(21,0,ink);arch(19,0,'#884535');arch(18,-1,'#dd873d');arch(17,-1,'#ffca60');
   arch(15,0,'#a54824');arch(14,0,ink);
   if(!open){
     arch(12,0,'#7d3a28');
     for(let i=-12;i<=12;i+=5){
       let h=round(32+Math.sqrt(12**2-(i+2)**2));
       rect(i,-h,4,h-1,'#b76130');rect(i,-h,1,h-1,'#e88c3e');
       rect(i+2,-h+4,1,11,'#ce7431');rect(i+2,-h+21,1,6,'#9a4929')
     }
     for(let i of [-30,-10]){
       box(-13,i,11,4,1,ink);rect(-12,i+1,8,1,'#68607a');dot(-6,i+2,'#d5b78e')
     }
     box(4,-23,8,9,2,ink);box(5,-22,6,6,2,'#f39a17');box(5,-22,5,4,1,'#ffdc30');rect(6,-22,2,2,'#fffbd2');
     stamp(-5,-38,['...nnnnn...','..nyyyyyn..','.nybblbbyn.','.nybblbbyn.','.nylllllyn.','.nybblbbyn.','.nybblbbyn.','..nyyyyyn..','...nnnnn...'],{n:'#542f31',y:'#fdb641',b:'#444055',l:'#e69032'});
   } else {
     arch(12,0,'#ffcd60');arch(10,0,'#fff7b0');arch(8,0,'#fffde5')
   }
   for(let s of [-1,1]){
     c.save();c.scale(s,1);
     for(let j of [-31,-20,-9]){
       rect(16,j,4,1,'#7c3b2b');rect(16,j+1,3,1,'#ffec99')
     }
     rect(14,-41,4,1,'#9e4b2b');rect(10,-46,1,4,'#a3532b');
     box(14,-8,10,9,1,ink);rect(15,-7,8,5,'#c47545');rect(15,-7,8,2,'#ffd16b');
     c.restore()
   }
   box(-16,-3,33,5,1,ink);rect(-15,-2,31,2,'#eda950');
   box(-5,-55,11,10,2,ink);box(-4,-54,9,8,1,'#efa041');rect(-3,-54,7,2,'#ffda64');oval(0,-50,2,2,'#974128');oval(0,-51,1,1,'#fffa92');
   seed=77;
   for(let a=-1.8;a<-.23;a+=.23){
     let u=round(sin(a)*20),v=round(-32-cos(a)*20);
     oval(u,v,3,3,'#31462b');oval(u,v-1,2,2,'#67ba27');rect(u-1,v-3,2,2,'#b4e334')
   }
   vine(-21,-33,15);vine(-16,-41,10);
   for(let s of [-1,1]){
     bush(22*s,-2,5);
   }
   if(locked){
     box(-6,-27,13,14,2,ink);box(-4,-25,9,11,2,'#efcea1');box(-2,-23,5,8,1,ink);
     box(-9,-19,19,14,2,ink);box(-7,-17,15,10,1,'#ffb623');rect(-6,-17,13,2,'#fff27a');
     oval(0,-13,2,2,ink);rect(-1,-12,3,3,ink);
   }
 }
 function crate(x,y){
   sprite('crate',x-18,y-35,36,35,()=>paintCrate(18,35))
 }
 function paintCrate(x,y) {
   box(x-18,y-35,36,35,2,ink);box(x-16,y-33,32,31,1,'#feab45');
   rect(x-13,y-30,26,25,'#77402e');rect(x-12,y-29,24,23,'#c2672a');
   for(let i=-9;i<=9;i+=6)rect(x+i,y-29,1,23,'#914a2c');
   for(let i=0;i<23;i++){
     rect(x-13+i,y-30+i,4,4,'#ffc461');rect(x-13+i,y-26+i,4,1,'#904629')
   }
   for(let i of [-15,13]) for(let j of [-32,-5])rect(x+i,y+j,2,2,'#503040')
 }
 function raft(x,y,ready){
   sprite(ready?'raft':'cloud',x-29,y-12,59,30,()=>paintRaft(29,12,ready))
 }
 function paintRaft(x,y,ready){
   c.save();c.translate(round(x),round(y));
   for (let [d,col] of [[2,ink],[0,'#ade0ff'],[-2,'#fafffd']]){
     oval(0,1,14+d,10+d,col);oval(-16,3,9+d,6+d,col);oval(15,2,11+d,8+d,col);
     rect(-20-d,2,40+2*d,7+d,col)
   }
   if(!ready) {
     for(let i of [-4,0,4])for(let j of [0,4])rect(i-1,j,2,2,'#699bc6')
   }
   c.restore();
 }
 function key(x,y){
   sprite('key',x-14,y-8,28,17,()=>paintKey(14,8))
 }
 function paintKey(x,y) {
   oval(x-6,y,7,7,ink);rect(x-3,y-3,15,7,ink);rect(x+4,y+2,8,6,ink);
   oval(x-6,y,5,5,gold);rect(x-4,y-1,14,3,gold);rect(x+6,y+1,4,5,gold);
   oval(x-6,y,2,2,ink);rect(x-9,y-4,5,1,'#ffffb1')
 }
 function pad(x,y,on){
   box(x-17,y-4,35,5,1,ink);rect(x-15,y-3,31,2,'#9991a4');
   if(!on){box(x-13,y-8,27,6,1,ink);rect(x-11,y-7,23,4,'#ff5c34');rect(x-10,y-7,20,1,'#ffa667')}
   else rect(x-12,y-4,25,2,'#befd49')
 }
 function bird(x,y,phase){
   for(let i=-4;i<=4;i++)dot(x+i,y-round(Math.sqrt(Math.abs(i))*sin(phase)),'#376799')
 }
 return {use:ctx=>c=ctx,sprite,star,sparkle,hero,sign,door,crate,raft,key,pad,sky,island,layer,rect,box,oval,bird}
})();
