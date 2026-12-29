// Drawing helpers that several questions use. A helper for one question lives on that question's page.
const $=i=>document.getElementById(i);
const rnd=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const dots=(n,w,h,s)=>Array.from({length:n},(_,i)=>`<circle cx="${(rnd(i+s)*w).toFixed(1)}" cy="${(rnd(i+s+500)*h).toFixed(1)}" r="${(.7+rnd(i+s+900)*1.7).toFixed(1)}" opacity="${(.35+rnd(i+s+70)*.6).toFixed(2)}"/>`).join('');
const sky=s=>`<g fill="#ffeee2">${dots(45,600,360,s)}</g>`;
const hole=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r+7}" fill="#ff7a59"/><circle cx="${x}" cy="${y}" r="${r+2}" fill="#ffd2b0"/><circle cx="${x}" cy="${y}" r="${r}" fill="#050205"/>`;
// A black hole with a ring of bright gas (needs a glow called dkh in the page's <defs>): the far half of the ring goes behind it, the near half in front
const diskHole=(x,y,r,sec,inside='')=>{
  const F=.17,half=f=>[[1.3,1.55,'#fff0d8'],[1.55,1.85,'#ffc07a'],[1.85,2.2,'#ff8a5c'],[2.2,2.5,'#c4484e']].map(([a,b,c])=>`<path d="M${(-b*r).toFixed(1)} 0A${(b*r).toFixed(1)} ${(b*r*F).toFixed(1)} 0 0 ${f} ${(b*r).toFixed(1)} 0L${(a*r).toFixed(1)} 0A${(a*r).toFixed(1)} ${(a*r*F).toFixed(1)} 0 0 ${1-f} ${(-a*r).toFixed(1)} 0Z" fill="${c}" stroke="${c}"/>`).join('');
  const spots=front=>Array.from({length:26},(_,i)=>{const o=1.36+1.05*rnd(i+61900),a=rnd(i+61950)*6.283+sec*1.1/o**1.5;return Math.sin(a)>0===front?`<ellipse cx="${(o*r*Math.cos(a)).toFixed(1)}" cy="${(o*r*F*Math.sin(a)).toFixed(1)}" rx="${(r*.075).toFixed(1)}" ry="${(r*.014).toFixed(1)}" fill="#fff" opacity=".6"/>`:''}).join('');
  return`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="${(r*2.1).toFixed(1)}" fill="url(#dkh)"/>${half(1)}${spots(false)}<circle r="${(r*1.12).toFixed(1)}" fill="#ff9a6a"/><circle r="${(r*1.05).toFixed(1)}" fill="#ffe6c4"/><circle r="${r.toFixed(1)}" fill="#050205"/>${inside}${half(0)}${spots(true)}</g>`;
};
const ease=x=>x*x*(3-2*x);
// Animations start by themselves, unless the visitor's device asks for less motion
let wanted=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k;
const tint=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(mix(v,b[i],k))).join(' ')})`;
const glow=(id,...c)=>`<radialGradient id="${id}">${c.map(([o,k,a=1])=>`<stop offset="${o}" stop-color="${k}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
// Jupiter's stripes from top to bottom: height, thickness, color, how fast the wind blows there
const STRIPES=[[-100,34,'#c9a48c',9],[-66,18,'#f3dcc0',-14],[-48,26,'#b9764f',20],[-22,34,'#ffeedb',-30],[12,28,'#a8623f',26],[40,20,'#f3dcc0',-16],[60,16,'#c08a68',12],[76,30,'#cfae98',-8]].map(([y,h,c,wind],i)=>({y,h,wind,c:[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)),brown:i%2?[128,72,30]:[92,48,20]}));
// A round Earth that can turn and lean
const LANDS=[ // rough outlines of the continents: longitude, latitude
  [[-165,65],[-125,70],[-95,72],[-80,65],[-60,55],[-68,44],[-81,30],[-97,26],[-88,16],[-78,8],[-105,21],[-124,40],[-135,58]],
  [[-78,8],[-60,9],[-50,0],[-35,-7],[-48,-26],[-65,-42],[-70,-54],[-75,-45],[-71,-18],[-81,-5]],
  [[-17,15],[-6,35],[10,37],[32,31],[43,12],[51,11],[40,-5],[35,-24],[19,-34],[12,-17],[9,4],[-8,5]],
  [[-9,38],[0,49],[8,57],[20,70],[70,73],[110,76],[178,68],[160,60],[140,54],[122,38],[121,28],[107,11],[98,9],[90,22],[78,8],[70,22],[57,26],[44,13],[35,32],[27,40],[12,44]],
  [[114,-22],[130,-12],[142,-11],[153,-27],[146,-39],[130,-32],[116,-35]],
  [[-50,60],[-22,70],[-30,82],[-60,80],[-55,70]]
].map(l=>l.flatMap((p,i)=>{const q=l[(i+1)%l.length];return[0,1,2].map(k=>[mix(p[0],q[0],k/3),mix(p[1],q[1],k/3)])}));
const circleAt=lat=>Array.from({length:48},(_,i)=>[i*7.5,lat]);
// Draws lines of longitude and latitude as shapes on a globe. spin turns it, lean tips its north pole to the left, nod tips it toward us (all in radians)
const onGlobe=(list,{x=0,y=0,r=1,spin=0,lean=0,nod=0,flat=1})=>list.map(l=>{
  let seen=false;
  const d=l.map(([lon,lat])=>{
    const a=lon*Math.PI/180+spin,b=lat*Math.PI/180,X=Math.cos(b)*Math.sin(a),Z=Math.cos(b)*Math.cos(a),Y=Math.sin(b);
    const v=(Y*Math.cos(nod)-Z*Math.sin(nod))*flat,z=Y*Math.sin(nod)+Z*Math.cos(nod);let p=X,q=v;
    if(z>0)seen=true;else{const m=Math.hypot(p,q/flat)||1;p/=m;q/=m} // points on the far side slide to the edge
    return`${(x+r*(p*Math.cos(lean)-q*Math.sin(lean))).toFixed(1)} ${(y-r*(p*Math.sin(lean)+q*Math.cos(lean))).toFixed(1)}`;
  });
  return seen?`M${d.join('L')}Z`:'';
}).join('');
const landOn=o=>`<path d="${onGlobe(LANDS,o)}" fill="#69b36b"/>`;
// stops: [second, slider position], the last one is the length of the loop. rate: how fast things turn at each position
const player=(id,stops,draw,rate=()=>1)=>{
  const slider=$(id+'r'),button=$(id+'b'),group=$(id+'g'),end=stops[stops.length-1][0],full=stops.find(s=>s[1]===1)[0];
  const place=s=>{const i=Math.max(1,stops.findIndex(m=>m[0]>s)),[a,p]=stops[i-1],[e,q]=stops[i];return mix(p,q,(s-a)/(e-a))};
  let time=0,sec=0,turn=0,before=0,next=0,held=false,on=wanted;
  const step=now=>{
    const d=Math.min(.1,(now-before)/1000);before=now;sec+=d;
    if(!held){time=(time+d)%end;slider.value=place(time)*100}
    const t=held?slider.value/100:place(time);turn+=d*rate(t);
    draw(t,sec,turn);group.setAttribute('opacity',held?1:clamp(Math.min(time/.5,(end-time)/.5)));
    next=requestAnimationFrame(step);
  };
  const run=go=>{
    cancelAnimationFrame(next);next=0;
    if(go){before=performance.now();next=requestAnimationFrame(step)}
    button.textContent=go?'Pause':'Play';
  };
  button.addEventListener('click',()=>{on=!next;if(on)held=false;else group.setAttribute('opacity',1);run(on)});
  slider.addEventListener('input',()=>{
    held=true;const t=slider.value/100;
    time=0;while(time<full&&place(time)<t)time+=.05; // Play carries on from here
    group.setAttribute('opacity',1);draw(t,sec,turn);
  });
  draw();
  new IntersectionObserver(([e])=>{if(on)run(e.isIntersecting)},{threshold:.35}).observe($(id));
};
const tell=(id,msg)=>{if($(id).textContent!==msg)$(id).textContent=msg};
const DEG=Math.PI/180;
// The rings of Saturn, and of Earth when it gets some
const BANDS=[[1.24,1.52,[165,143,156]],[1.54,1.95,[255,240,222]],[2.03,2.27,[222,198,190]]]; // inner edge, outer edge (Earth's radius is 1), color
const TIPPED=.26,TX=412,TY=166,TR=100,YX=118,YY=160,YR=72; // TX, TY, TR: the big Earth; YX, YY, YR: the little map with the Sun
const moonFace=(x,y,r,far,id=`twm${r}`,dim='#3b2a44')=>{ // far: how far around from the Sun, in radians. 0 is a new Moon, pi a full one. id: a name of its own for each Moon on the page
  const c=Math.cos(far),grow=Math.sin(far)>=0?1:0;
  return`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r/20).toFixed(3)})"><circle r="20" fill="${dim}"/><clipPath id="${id}"><path d="M0-20A20 20 0 0 ${grow} 0 20A${(20*Math.abs(c)).toFixed(2)} 20 0 0 ${(c>0)===(grow===1)?0:1} 0-20Z"/></clipPath>
  <g clip-path="url(#${id})"><circle r="20" fill="#f3e4da"/><g fill="#c9b4bb"><circle cx="-6" cy="-7" r="5"/><circle cx="7" cy="3" r="6"/><circle cx="-6" cy="9" r="3.5"/></g></g></g>`;
};
const STARS=[[2700,[232,84,60]],[4000,[255,160,96]],[5500,[255,217,138]],[7600,[255,250,240]],[11300,[150,192,255]],[25000,[92,140,255]]]; // degrees Celsius and color. Real star colors are paler
const starColor=h=>{const i=Math.max(1,STARS.findIndex(s=>s[0]>=h)),[a,p]=STARS[i-1],[b,q]=STARS[i];return tint(p,q,clamp((h-a)/(b-a)))};
const STEAM=Array.from({length:26},(_,i)=>({a:rnd(i+21100)*6.283,o:Math.sqrt(rnd(i+21300)),r:6+rnd(i+21500)*9,v:.4+rnd(i+21700)*.7}));
const jove=(x,y,r,sec,turn=sec)=>{
  const wave=(h,p,a)=>Array.from({length:14},(_,k)=>{const q=-104+k*16;return`${q} ${(h+a*Math.sin(q*.07+p)).toFixed(1)}`}).join('L');
  const spot=turn*.6%(2*Math.PI),front=Math.cos(spot);
  return`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r/100).toFixed(4)})"><g clip-path="url(#jmk)"><circle r="100" fill="#c9a48c"/>${STRIPES.map((s,i)=>`<path d="M${wave(s.y,sec*s.wind*.02+i*2,i?3:0)}V104H-104Z" fill="rgb(${s.c.join(' ')})"/>`).join('')}
  ${front>0?`<ellipse cx="${(94*Math.sin(spot)).toFixed(1)}" cy="34" rx="${(21*front).toFixed(1)}" ry="11" fill="#d9583c" stroke="#ffe2c4" stroke-width="3"/>`:''}</g></g>`;
};
const BARE=.44,SIDE=.8,THIN=BANDS.flatMap(([a,b,c],i)=>{const n=[4,7,4][i];return Array.from({length:n},(_,k)=>[mix(a,b,k/n),mix(a,b,(k+1)/n)+.004,tint(c,[120,84,92],k%2*.22)])});
// keep: how much of a ring is left at each distance. between: drawings that sit behind and in front of the planet
const ringed=(x,y,r,F,tilt,keep,between=['',''])=>{
  const half=f=>THIN.map(([a,b,c])=>{const k=keep((a+b)/2);return k>.01?`<path d="M${(-b*r).toFixed(1)} 0A${(b*r).toFixed(1)} ${(b*r*F).toFixed(1)} 0 0 ${f} ${(b*r).toFixed(1)} 0L${(a*r).toFixed(1)} 0A${(a*r).toFixed(1)} ${(a*r*F).toFixed(1)} 0 0 ${1-f} ${(-a*r).toFixed(1)} 0Z" fill="${c}" opacity="${k.toFixed(2)}"/>`:''}).join('');
  return`<g transform="translate(${x} ${y}) rotate(${tilt})">${half(1)}${between[0]}<g transform="scale(${r/100})"><g clip-path="url(#lrk)"><rect x="-100" y="-100" width="200" height="200" fill="#f2bd7d"/>
  <g fill="none"><path d="M-104-62q104 34 208 0" stroke="#d9935c" stroke-width="14"/><path d="M-104-30q104 38 208 0" stroke="#ffdca8" stroke-width="22"/><path d="M-104 8q104 38 208 0" stroke="#d9935c" stroke-width="13"/><path d="M-104 36q104 36 208 0" stroke="#ffdca8" stroke-width="16"/><path d="M-104 64q104 30 208 0" stroke="#c98252" stroke-width="18"/>
  <path d="M-104-22q104 ${(150*F).toFixed(0)} 208 0" stroke="#7a4636" stroke-width="13" opacity="${(.6*keep(1.75)).toFixed(2)}"/></g></g></g>${half(0)}${between[1]}</g>`;
};
// Streaks of cloud on a globe. run: how far the wind has gone, in degrees
const windy=(o,run,lats,long,color,wide=2.6)=>`<path d="${lats.map((lat,i)=>[0,1,2,3].map(j=>{const from=j*90+i*37+run,pts=Array.from({length:9},(_,q)=>[from+q/8*long,lat+1.3*Math.sin(q*.8+i)]);return onGlobe([[...pts,...pts.map(([a,b],q)=>[a,b-wide*Math.sin(q/8*Math.PI)]).reverse()]],o)}).join('')).join('')}" fill="${color}"/>`;
// Venus is wrapped in yellow clouds
const cloudy=(x,y,r,sec)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r/80).toFixed(3)})"><circle r="80" fill="#e8c07a"/><g clip-path="url(#swe)" fill="none" stroke-linecap="round">${[[-56,'#f7dda6',15],[-30,'#cf9a56',10],[-6,'#f7dda6',18],[22,'#cf9a56',12],[46,'#f7dda6',15],[66,'#cf9a56',10]].map(([h,c,w],i)=>`<path d="M-90 ${h}Q${(-40+12*Math.sin(sec*.5+i)).toFixed(1)} ${h+18} 0 ${h+4}T90 ${h+8}" stroke="${c}" stroke-width="${w}"/>`).join('')}</g></g>`;
const thermo=(x,k,c)=>`<g transform="translate(${x} 78)"><rect x="-8" width="16" height="136" rx="8" fill="#3a1730" stroke="#ffeee2" stroke-width="2.5"/><rect x="-4" y="${(130*(1-k)).toFixed(1)}" width="8" height="${(130*k+16).toFixed(1)}" rx="4" fill="${c}"/><circle cy="146" r="15" fill="${c}" stroke="#ffeee2" stroke-width="2.5"/></g>`;
// Round edges for the planets that jove, ringed, cloudy and epNeptune draw. A page that uses one of those, or planet, puts this in its <defs>.
// The pages about these planets themselves have their own copy
const EDGES='<clipPath id="jmk"><circle r="100"/></clipPath><clipPath id="lrk"><ellipse rx="100" ry="92"/></clipPath><clipPath id="swe"><circle r="80"/></clipPath><clipPath id="epc"><circle r="100"/></clipPath>';
// Fades from one scene to the next: scenes are [where it starts, how to draw it]
const inTurn=(t,...scenes)=>scenes.map(([from,draw],i)=>{const next=scenes[i+1],k=Math.min(i?clamp((t-from+.015)/.03):1,next?1-clamp((t-next[0]+.015)/.03):1);return k>0?`<g opacity="${k.toFixed(2)}">${draw()}</g>`:''}).join('');
// A small person (with a glass helmet if air is missing) and a cut diamond
const kid=(x,y,s,color,helmet=0,turn=0)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${s})"><path d="M-6 0v-12M6 0v-12" stroke="${helmet?'#e8e3ea':'#4a3550'}" stroke-width="6" stroke-linecap="round"/><path d="M-9-22l-9 9M9-22l9 9" stroke="${helmet?'#e8e3ea':color}" stroke-width="5.5" stroke-linecap="round"/><path d="M-10-10v-10q0-9 10-9t10 9v10Z" fill="${color}"/><circle cy="-39" r="10" fill="#ffd2b0"/><path d="M-10-40a10 10 0 0 1 20 0q-10-7-20 0Z" fill="#6b3a2e"/><g fill="#2a0a10"><circle cx="-3.5" cy="-38" r="1.5"/><circle cx="3.5" cy="-38" r="1.5"/></g><path d="M-3.5-34q3.5 3.5 7 0" fill="none" stroke="#2a0a10" stroke-width="1.5" stroke-linecap="round"/>${helmet?'<circle cy="-39" r="15" fill="#bfe9ff" fill-opacity=".25" stroke="#ffeee2" stroke-width="2.5"/><path d="M-9-46q3-5 8-6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>':''}</g>`;
// A small robot. arms: how it holds them
const robot=(x,y,s,arms)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><path d="M-12 14V24M12 14V24" stroke="#e8e3ea" stroke-width="6" stroke-linecap="round"/><rect x="-22" y="-14" width="44" height="30" rx="9" fill="#e8e3ea"/><rect x="-18" y="-46" width="36" height="28" rx="9" fill="#e8e3ea"/><rect x="-13" y="-40" width="26" height="15" rx="7" fill="#2a0a10"/><circle cx="-5" cy="-32" r="3" fill="#6fd0c8"/><circle cx="6" cy="-32" r="3" fill="#6fd0c8"/><path d="M0-46v-10" stroke="#e8e3ea" stroke-width="3"/><circle cy="-59" r="4" fill="#ff7a59"/><path d="${arms}" fill="none" stroke="#e8e3ea" stroke-width="5" stroke-linecap="round"/></g>`;
const glint=(x,y,r,o=1,c='#fff')=>o>.02?`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${r.toFixed(2)})" d="M0-1Q.12-.12 1 0Q.12.12 0 1Q-.12.12-1 0Q-.12-.12 0-1Z" fill="${c}" opacity="${o.toFixed(2)}"/>`:'';
const EPCLOUDS=Array.from({length:26},(_,i)=>({x:-130+260*((i*.618)%1),y:-96+192*((i+.5)/26),w:26+34*rnd(i+66100),h:7+7*rnd(i+66300),at:rnd(i+66500)}));
const epNeptune=(x,y,r,sec,warm=0)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r/100).toFixed(3)})"><g clip-path="url(#epc)"><circle r="100" fill="${tint([74,123,224],[84,150,220],warm)}"/><path d="M-104-52Q0-28 104-52V-28Q0-4-104-28ZM-104 34Q0 58 104 34V52Q0 76-104 52Z" fill="#7fa6f5" opacity="${(1-warm*.5).toFixed(2)}"/><ellipse cx="${(-20+14*Math.sin(sec*.3)).toFixed(1)}" cy="10" rx="28" ry="11" fill="#2f58b8" opacity="${(1-warm).toFixed(2)}"/><path d="M12-72q26 8 50-3M-52 30q18 5 36 1" stroke="#eaf2ff" stroke-width="5" stroke-linecap="round" fill="none" opacity="${(1-clamp(warm*2)).toFixed(2)}"/>
  ${warm?`<g fill="#fff">${EPCLOUDS.map(c=>{const k=ease(clamp((warm-c.at*.6)/.4));return k?`<ellipse cx="${((c.x+sec*7+390)%260-130).toFixed(1)}" cy="${c.y.toFixed(1)}" rx="${(c.w*k).toFixed(1)}" ry="${(c.h*k).toFixed(1)}" opacity=".85"/>`:''}).join('')}</g>`:''}</g></g>`;
const planet=(n,x,y,r,sec=0,tilt=-14,F=.3)=>{
  const at=(body,s=100)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r/s).toFixed(4)})">${body}</g>`;
  return[
    ()=>at('<circle r="100" fill="#a99a9c"/><g fill="#7f7278"><circle cx="-38" cy="-34" r="19"/><circle cx="30" cy="-52" r="12"/><circle cx="42" cy="18" r="24"/><circle cx="-26" cy="42" r="15"/><circle cx="-68" cy="12" r="10"/><circle cx="16" cy="70" r="11"/></g>'),
    ()=>cloudy(x,y,r,sec),
    ()=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#2f8fb0"/>${landOn({x,y,r,spin:sec*.4,nod:.25})}`,
    ()=>at('<circle r="100" fill="#d9653f"/><path d="M-84-8q40-30 82-8t78-6q-10 34-60 30t-100-16Z" fill="#9c4430"/><path d="M-40 52q36-16 82 2-34 26-82-2Z" fill="#9c4430"/><path d="M-42-90Q0-66 42-90A100 100 0 0 0-42-90Z" fill="#fff0e6"/>'),
    ()=>jove(x,y,r,sec),
    ()=>ringed(x.toFixed(1),y.toFixed(1),r,F,tilt,()=>1),
    ()=>at('<circle r="100" fill="#9fe0e0"/><path d="M-94-34Q0-10 94-34L98-16Q0 10-98-16Z" fill="#c4f0ec"/><path d="M-90 44Q0 66 90 44L80 60Q0 82-80 60Z" fill="#7cc8cc"/>'),
    ()=>epNeptune(x,y,r,sec)
  ][n]();
};
const crown=(x,y,s)=>`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})" d="M-18 0L-22-22L-10-12L0-27L10-12L22-22L18 0Z" fill="#ffd98a" stroke="#c98a3a" stroke-width="2" stroke-linejoin="round"/>`;
// Night on the ground: a dark sky, hills and a child with a telescope
const nightHill=(x=96)=>`<rect width="600" height="360" fill="#1a1230" opacity=".7"/><path d="M0 300Q150 262 320 292T600 280V360H0Z" fill="#33304f"/><path d="M0 326Q170 300 340 320T600 312V360H0Z" fill="#26233f"/>${kid(x,306,1,'#ff7a59')}<g transform="translate(${x+34} 306)"><path d="M0-26L-10 4M0-26L10 4" stroke="#e0bfc0" stroke-width="4" stroke-linecap="round"/><path d="M-15-19L20-47" stroke="#6fd0c8" stroke-width="11" stroke-linecap="round"/></g>`;
const SZPUFF=Array.from({length:44},(_,i)=>({a:rnd(i+71100)*6.283,p:rnd(i+71300),v:.12+.1*rnd(i+71500),r:4+8*rnd(i+71700)}));
const jgPoof=(x,y,r,k)=>k>0&&k<1?`<g fill="#ffeee2" opacity="${(1-k).toFixed(2)}">${Array.from({length:14},(_,i)=>`<circle cx="${(x+r*(.7+k*.9)*Math.cos(i*.449)).toFixed(1)}" cy="${(y+r*(.7+k*.9)*Math.sin(i*.449)).toFixed(1)}" r="${(r*.24*(1-k*.6)).toFixed(1)}"/>`).join('')}</g>`:'';
const SSGAS=Array.from({length:150},(_,i)=>({a:rnd(i+71100)*6.283,o:1.24+1.03*rnd(i+71300),f:rnd(i+71500),r:2+4*rnd(i+71700),up:rnd(i+71900)-.5}));
