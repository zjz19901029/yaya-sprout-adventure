// The far shore is drawn once into the cached sky. The moving details are small
// integer-pixel silhouettes, painted behind the playable islands and characters.
(() => {
 'use strict';
 const {round, sin, cos, floor, PI}=Math;
 // Shadow, midtone, sunlit face and window light for each sky.
 const colors=[
   ['#397b9c','#60a5b6','#97d5cf','#fffac6'],
   ['#a15372','#ce7480','#ffad80','#fff3a6'],
   ['#724784','#a064a0','#e89bbe','#ffe4a6'],
   ['#223d78','#3765ad','#74aeeb','#fff5bb'],
   ['#6465a0','#8e8fb7','#c4c1d6','#fff4bd']
 ];
 const pixel=c=>(x,y,w,h,color)=>{
   c.fillStyle=color;
   c.fillRect(round(x),round(y),round(w),round(h))
 };
 function oval(r,x,y,a,b,col){
   for(let j=-b;j<=b;j++){
     const k=round(a*Math.sqrt(1-(j/(b+.3))**2));
     r(x-k,y+j,2*k+1,1,col)
   }
 }
 function line(r,x,y,u,v,size,col){
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
   for(let j=0;j<=n;j++)r(x+(u-x)*j/n,y+(v-y)*j/n,size,size,col)
 }
 function ridge(r,w,hue){
   for(let j=0;j<w;j++){
     const top=round((j/w)**2*30+2*cos(j*.4));
     r(j,top,1,42-top,hue)
   }
 }
 function skyRock(r,x,y,k,[dark,mid,lit]){
   for(let i=-k;i<=k;i++){
     const n=round((k-Math.abs(i))*.58+4+1.5*sin(i*1.3));
     r(x+i,y,1,n,i>4?mid:dark);
     if(i%4===0)r(x+i,y,1,n-2,mid)
   }
   r(x-k-1,y-1,k*2+3,3,mid);
   r(x-k,y-2,k*2,2,lit);
   for(const [dx,s] of [[-4,7],[2,11],[7,6]]){
     for(let j=0;j<s;j++){
       const half=floor(j*.33);
       r(x+dx-half,y-s+j-1,half*2+1,1,dark)
     }
   }
   r(x-6,y+1,3,15,lit);r(x-6,y+16,1,4,lit)
 }
 function pagoda(r,x,n,[dark,mid,lit,glow]){
   for(let i=0;i<n;i++){
     const y=-10*i, k=10-i;
     r(x-k,y-7,k*2+1,11,mid);
     r(x-k,y-6,4,9,dark);
     for(let j=-1;j<=1;j++)r(x+j*4,y-4,2,3,glow);
     for(let t=0;t<5;t++){
       const b=round(k*(1-t/6))+3;
       r(x-b,y-6-t,b*2+1,1,t===4?lit:dark)
     }
     for(let s of [-1,1]){
       r(x+s*(k+3),y-8,1,2,dark);
       r(x+s*(k+1),y-4,1,2,glow)
     }
   }
   r(x,-n*10-8,1,8,dark);r(x-1,-n*10-4,3,2,lit)
 }
 function observatory(r,x,[dark,mid,lit,glow]){
   oval(r,x,-16,12,12,mid);oval(r,x-4,-16,8,11,dark);
   r(x-12,-16,25,19,mid);r(x-12,-16,7,19,dark);
   r(x-14,-17,29,3,dark);r(x-14,-18,29,1,lit);
   for(let j=-3;j<=9;j+=5)r(x+j,-11,2,6,glow);
   line(r,x,-24,x+13,-36,5,dark);line(r,x,-24,x+13,-36,2,lit);
   line(r,x+11,-37,x+18,-31,2,mid)
 }
 function blossom(r,x,y,[dark,mid,lit,glow],night){
   const petals=night?['#7863a5','#bc82b5','#e2a4c9']:['#c07796','#f3a1b8','#ffd6cc'];
   for(const [u,v] of [[-24,-14],[-17,-26],[4,-36],[16,-18],[27,-24],[0,-16]]){
     line(r,x-6,y-9,x+u,y+v,3,dark);
     oval(r,x+u,y+v,12,7,petals[0]);oval(r,x+u,y+v-2,11,6,petals[1]);
     oval(r,x+u+3,y+v-5,6,4,petals[2]);
     for(let z=0;z<6;z++)r(x+u+8*cos(z*3),y+v-2+sin(z*2)*4,2,1,z%3?petals[2]:glow)
   }
   line(r,x,y+7,x-8,y-13,5,dark);line(r,x+2,y+6,x-5,y-13,2,mid)
 }
 function workshop(r,x,[dark,mid,lit,glow]){
   for(let j=0;j<2;j++){
     const y=-33+j*7,a=x+10*j;
     r(a,y,6,22,mid);r(a,y,2,22,dark);r(a-1,y-2,8,3,dark);
     r(a,y+3,6,3,lit)
   }
   for(let j=-1;j<=1;j++){
     const a=x+12*j;
     for(let i=0;i<12;i++)r(a+i,-20+floor(i*.6),1,23-floor(i*.6),mid);
     line(r,a,-20,a+11,-13,2,dark);
     r(a+2,-12,3,6,glow);r(a+6,-12,3,6,lit)
   }
 }
 function grove(r,x,[dark,mid,lit]){
   for(let j=0;j<5;j++){
     const len=43+round(15*sin(3.8*j));
     for(let i=0;i<len;i++){
       const a=x+j*8+round(i*.12*cos(j*3)),b=-i;
       r(a,b,2,1,i%10===0?lit:mid);
       if(i%15===4){
         for(let dir of [-1,1]){
           line(r,a,b,a+dir*7,b-4,1,mid);
           for(let k=0;k<3;k++)line(r,a+dir*(4+k),b-3,a+dir*(10+k),b+k*3-8,2,k%2?mid:dark)
         }
       }
     }
   }
 }
 function spires(r,x,[dark,mid,lit,glow]){
   for(let j=-2;j<=2;j++){
     const a=x+j*8,h=round(27+14*cos(j*2.3));
     for(let i=0;i<h;i++){
       const half=Math.min(5,round(i*.4));
       r(a-half,i-h,half+1,1,i<12?lit:dark);
       r(a+1,i-h,half,1,i<11?glow:mid);
       if(i<17)r(a-half,i-h,1,1,glow)
     }
   }
 }
 function mill(r,x,[dark,mid,lit,glow]){
   for(let j=0;j<28;j++){
     const a=5+floor(j*.15);
     r(x-a,j-26,2*a+1,1,mid);r(x,j-26,a,1,lit)
   }
   for(let j=0;j<10;j++)r(x-j,j-36,2*j+1,1,dark);
   r(x-2,-8,5,9,dark);r(x+2,-16,2,3,glow)
 }
 function castle(r,x,[dark,mid,lit,glow]){
   r(x-16,-14,33,16,mid);
   for(let [j,n] of [[0,36],[-14,19],[14,24]]){
     r(x+j-5,-n,11,n+3,mid);r(x+j-5,-n,4,n+3,dark);
     for(let i=0;i<12;i++){
       let a=floor(i*.65);
       r(x+j-a,i-n-12,2*a+1,1,dark);r(x+j,i-n-12,a,1,lit)
     }
     r(x+j,-n-17,1,6,dark);r(x+j+1,-n-17,5,3,glow);r(x+j,-n+3,2,5,glow)
   }
 }
 // Distant landmarks for the five additional regions. These only enter
 // the cached landscape, and stay within the two outer margins.
 function landmark(r,x,p,n,high){
   const [dark,mid,lit,glow]=p;
   const alt=(n%2===0)===high;
   if(n<=14){
     if(alt){
       for(let i=0;i<34;i++){
         const a=5+floor(i/9);
         r(x-a,i-34,2*a,1,i%14<6?mid:lit);
         r(x-a,i-34,3,1,dark)
       }
       r(x-6,-43,12,8,mid);r(x-4,-42,8,6,glow);
       r(x-9,-35,18,3,dark);
       for(let i=0;i<7;i++)r(x-i,-50+i,2*i+1,1,dark);
       r(x-2,-7,4,8,dark)
     }else{
       r(x,-37,1,33,dark);r(x+1,-36,7,3,glow);
       for(let i=0;i<23;i++){
         const a=1+floor(i*.64);
         r(x-a,-31+i,a,1,lit);
         r(x+2,-28+i,a-1,1,mid)
       }
       for(let i=0;i<7;i++)r(x-17+i,-6+i,35-i*2,1,i===0?lit:dark);
       for(let i=0;i<4;i++)r(x-23+i*10,2+i%2*2,13,1,glow)
     }
   }else if(n<=18){
     if(alt){
       oval(r,x,-14,21,18,dark);oval(r,x,-14,18,15,mid);
       r(x-21,-15,43,19,mid);
       for(let i=-2;i<=2;i++){
         r(x+8*i-2,-17,4,18,dark);
         r(x+8*i-2,-26+2*Math.abs(i),3,3,glow)
       }
       r(x-23,-17,47,3,lit)
     }else{
       for(let i=0;i<9;i++){
         const h=12+round(11*cos(i*.76))+i;
         r(x-18+5*i,-h,4,h+3,mid);
         r(x-18+5*i,-h,2,h,lit)
       }
     }
     const y=alt?-44:-40;
     line(r,x-7,y,x+6,y-3,2,dark);
     for(let i of [0,1]){
       r(x-7+13*i,y-i*3,2,10,dark);
       oval(r,x-9+i*13,y+10-i*3,3,2,dark)
     }
   }else if(n<=22){
     if(!alt){if(n===20)spires(r,x,p);else workshop(r,x-5,p);return}
     for(const k of [-1,1])line(r,x,-30,x+13*k,0,4,mid);
     for(let i=0;i<10;i++){
       const a=i*PI/5;
       r(x-2+13*cos(a),-32+13*sin(a),5,5,dark)
     }
     oval(r,x,-30,13,13,dark);oval(r,x,-30,10,10,lit);
     if(n===22){
       r(x,-38,2,9,dark);line(r,x,-30,x+5,-26,2,dark)
     }else{
       for(let i=0;i<3;i++)line(r,x+10*cos(i*PI/3),-30+10*sin(i*PI/3),x-10*cos(i*PI/3),-30-10*sin(i*PI/3),2,mid);
       oval(r,x,-30,4,4,dark)
     }
     r(x-20,-6,42,3,dark)
   }else if(n<=26){
     if(!alt){if(n===25||n===23)grove(r,x-12,p);else blossom(r,x,0,p,false);return}
     r(x-4,-30,9,33,dark);r(x+1,-31,4,31,mid);
     for(const [dx,y] of [[-10,-28],[11,-27],[0,-38]]){
       oval(r,x+dx,y,13,11,mid);oval(r,x+dx+1,y-4,11,7,lit)
     }
     r(x-11,-23,22,14,dark);r(x-15,-10,30,3,dark);
     for(let i=0;i<10;i++)r(x-i-3,-33+i,i*2+7,1,i<7?mid:dark);
     for(let i of [-7,3])r(x+i,-21,4,6,glow);
     for(let i=0;i<=3;i++)r(x+7,-8+i*3,6,1,lit)
   }else if(alt||n===29){
     const y=-48-(n%3)*6;
     oval(r,x,y,13,13,mid);oval(r,x+4,y-2,9,11,lit);
     line(r,x-20,y+6,x+19,y-6,3,dark);
     line(r,x-20,y+6,x+19,y-6,1,glow);
     oval(r,x+18,y-22,4,4,lit);
     spires(r,x-7,p)
   }else observatory(r,x,p)
 }
 function paint(ctx,w,h,g,chapter,level,phase){
   if(chapter<2)return;
   const r=pixel(ctx),p=colors[phase]||colors[0];
   ctx.save();
   if(chapter===8){
     // Iridescent curtains of light over the crystal coast.
     for(let x=0;x<w;x+=2){
       const y=g*.33+14*sin(x*.042)+6*cos(x*.065);
       for(let k=0;k<6;k++){
         ctx.globalAlpha=.025*(6-k);
         r(x,y-k*5,2,5,x<w*.6?'#70ffe2':'#ffb8e2')
       }
     }
   }
   for(let side=0;side<2;side++){
     ctx.save();
     if(side){ctx.translate(w,0);ctx.scale(-1,1)}
     const x=round(w*.058),high=(level+side)%2===0;
     ctx.translate(0,g-(high?59:48));
     ctx.globalAlpha=high?.7:.56;
     switch(chapter){
       case 2:
         skyRock(r,x,-47,high?16:11,p);
         if(high)skyRock(r,x+29,-28,8,p);
         break;
       case 3: pagoda(r,x,high?4:3,p);break;
       case 4: observatory(r,x,p);break;
       case 5: blossom(r,x,0,p,phase===3);break;
       case 6: workshop(r,x,p);break;
       case 7: grove(r,x-17,p);break;
       case 8: spires(r,x,p);break;
       case 9: mill(r,x,p);break;
       case 10: castle(r,x,p);break;
       default: landmark(r,x,p,chapter,high)
     }
     if(chapter!==2)ridge(r,x+35,p[0]);
     ctx.restore()
   }
   ctx.restore()
 }
 function animate(ctx,w,h,g,chapter,level,phase,t){
   if(chapter<2||chapter>10)return;
   const r=pixel(ctx),[dark,mid,lit,glow]=colors[phase]||colors[0];
   ctx.save();
   for(let side=0;side<2;side++){
     ctx.save();
     if(side){ctx.translate(w,0);ctx.scale(-1,1)}
     const x=round(w*.058),high=(level+side)%2===0;
     ctx.translate(x,g-(high?59:48));
     ctx.globalAlpha=high?.72:.56;
     const age=t+side*2.8+level;
     if(chapter===2){
       for(let i=0;i<3;i++)r(-6+i,-44+((age*14+i*5)%14),1,2,'#ecffff')
     }else if(chapter===3){
       for(let i=0;i<10;i++){
         const k=age*6+i*11;
         ctx.globalAlpha=.67*(.6+.4*sin(age*2+i));
         r((i*27)%55-12+sin(k*.16)*3,10-k%85,2,2,glow)
       }
     }else if(chapter===4){
       const u=age%6;
       if(u<1.25){
         const a=round(w*.33-u*55),b=round(-g*.42+u*24);
         ctx.globalAlpha=.65*sin(u*PI/1.25);
         line(r,a,b,a+14,b-6,1,glow);r(a,b,2,2,'#ffffff')
       }
     }else if(chapter===5){
       for(let i=0;i<12;i++){
         const a=(age*9+i*21)%100;
         r(i*13%58-18+a*.31+5*sin(i+a*.2),a-55,1+(i%2),2,i%3?'#ffd2e2':'#ffffff')
       }
     }else if(chapter===6){
       for(let i=0;i<7;i++){
         const a=(age*7+i*5)%35;
         ctx.globalAlpha=.42*(1-a/35);
         oval(r,3+a*.6+sin(a*.2)*2,-38-a,2+floor(a*.15),2+floor(a*.09),'#fff9f0')
       }
     }else if(chapter===7){
       for(let i=0;i<5;i++){
         ctx.globalAlpha=.38;
         const a=4+18*sin(age*.46+i*8);
         r(a,-i*9,28,1,'#fff9e9');r(a+9,-i*9+2,31,1,'#fff9e9')
       }
     }else if(chapter===8){
       for(let i=0;i<10;i++){
         const b=(age*4+i*34)%112;
         r(i*31%65-19+5*sin(i+b*.15),b-84,1,2,'#f9ffff')
       }
     }else if(chapter===9){
       for(let i=0;i<4;i++){
         const a=age*.58+i*PI/2,dx=cos(a),dy=sin(a);
         line(r,0,-26,dx*18,dy*18-26,1,dark);
         line(r,dx*6,-26+dy*6,dx*17,-26+dy*17,3,dark);
         line(r,dx*6+1,-25+dy*6,dx*17+1,-25+dy*17,1,glow)
       }
       r(-1,-27,4,4,lit)
     }else if(chapter===10){
       const u=(age%5.5)/1.8;
       if(u<1){
         const a=w*.087,b=-g*.38;
         ctx.globalAlpha=.85*(1-u);
         for(let j=0;j<18;j++){
           const ang=j*PI/9,rad=(j%2?26:17)*Math.sqrt(u);
           r(a+rad*cos(ang),b+rad*sin(ang)+13*u*u,2,2,j%2?glow:'#ff80a4')
         }
       }
     }
     ctx.restore()
   }
   ctx.restore()
 }
 window.Scenery={paint,animate}
})();
