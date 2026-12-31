'use strict';
const PI_2=Math.PI*2, PI_HALF=Math.PI*0.5, GRAVITY=0.9;
const COLOR={Red:'#ff0043',Green:'#14fc56',Blue:'#1e7fff',Purple:'#e60aff',Gold:'#ffbf36',White:'#ffffff'};
const INVISIBLE='_INVISIBLE_';
const COLOR_CODES=Object.keys(COLOR).map(k=>COLOR[k]);
const COLOR_CODES_W_INVIS=[...COLOR_CODES,INVISIBLE];
function randomColorSimple(){return COLOR_CODES[Math.random()*COLOR_CODES.length|0];}
let lastColor;
function randomColor(o){o=o||{};let c=randomColorSimple();if(o.limitWhite&&c===COLOR.White&&Math.random()<0.6)c=randomColorSimple();if(o.notSame){while(c===lastColor)c=randomColorSimple();}else if(o.notColor){while(c===o.notColor)c=randomColorSimple();}lastColor=c;return c;}
function whiteOrGold(){return Math.random()<0.5?COLOR.Gold:COLOR.White;}
function makePistilColor(sc){return(sc===COLOR.White||sc===COLOR.Gold)?randomColor({notColor:sc}):whiteOrGold();}
const MyMath={random(a,b){return a+Math.random()*(b-a);},pointDist(x1,y1,x2,y2){return Math.hypot(x2-x1,y2-y1);},pointAngle(x1,y1,x2,y2){return Math.atan2(x2-x1,y2-y1);}};
function createPC(){const c={};COLOR_CODES_W_INVIS.forEach(k=>c[k]=[]);return c;}
const Star={drawWidth:3,airDrag:0.98,airDragHeavy:0.992,active:createPC(),_pool:[],add(x,y,color,angle,speed,life,sox,soy){const i=this._pool.pop()||{};i.visible=true;i.heavy=false;i.x=x;i.y=y;i.prevX=x;i.prevY=y;i.color=color;i.speedX=Math.sin(angle)*speed+(sox||0);i.speedY=Math.cos(angle)*speed+(soy||0);i.life=life;i.fullLife=life;i.spinAngle=Math.random()*PI_2;i.spinSpeed=0.8;i.spinRadius=0;i.sparkFreq=0;i.sparkSpeed=1;i.sparkTimer=0;i.sparkColor=color;i.sparkLife=750;i.sparkLifeVariation=0.25;i.strobe=false;i.onDeath=null;i.secondColor=null;i.transitionTime=0;i.colorChanged=false;this.active[color].push(i);return i;},returnInstance(i){i.onDeath&&i.onDeath(i);this._pool.push(i);}};
const Spark={drawWidth:2,airDrag:0.9,active:createPC(),_pool:[],add(x,y,color,angle,speed,life){const i=this._pool.pop()||{};i.x=x;i.y=y;i.prevX=x;i.prevY=y;i.color=color;i.speedX=Math.sin(angle)*speed;i.speedY=Math.cos(angle)*speed;i.life=life;this.active[color].push(i);return i;},returnInstance(i){this._pool.push(i);}};
const BurstFlash={active:[],_pool:[],add(x,y,r){const i=this._pool.pop()||{};i.x=x;i.y=y;i.radius=r;this.active.push(i);return i;},returnInstance(i){this._pool.push(i);}};
function createArc(start,len,count,rand,fact){const d=len/count;const end=start+len-d*0.5;const dir=end>start?1:-1;for(let a=start;dir>0?a<end:a>end;a+=d*dir)fact(a+Math.random()*d*rand);}
function createBurst(count,fact,sa,al){sa=sa||0;al=al||PI_2;const R=0.5*Math.sqrt(count/Math.PI),C=2*R*Math.PI,CH=C/2;for(let i=0;i<=CH;i++){const ra=i/CH*PI_HALF,rs=Math.cos(ra),pr=C*rs,pa=pr*(al/PI_2),ai=PI_2/pr,ao=Math.random()*ai+sa,mo=ai*0.33;for(let j=0;j<pa;j++)fact(ai*j+ao+Math.random()*mo,rs);}}
function xette(s){createArc(Math.random()*PI_HALF,PI_2,4,0.5,a=>Star.add(s.x,s.y,s.color,a,Math.random()*0.6+0.75,600));}
function floral(s){createBurst(12,(a,sm)=>Star.add(s.x,s.y,s.color,a,sm*2.4,1000+Math.random()*300,s.speedX,s.speedY));BurstFlash.add(s.x,s.y,46);}
function fallLeaf(s){createBurst(7,(a,sm)=>{const n=Star.add(s.x,s.y,INVISIBLE,a,sm*2.4,2400+Math.random()*600,s.speedX,s.speedY);n.sparkColor=COLOR.Gold;n.sparkFreq=144;n.sparkSpeed=0.28;n.sparkLife=750;n.sparkLifeVariation=3.2;});BurstFlash.add(s.x,s.y,46);}
function crackle(s){const cc=s.crackleColor||COLOR.Gold,arr=Array.isArray(cc)?cc:[cc];createArc(0,PI_2,24,1.8,a=>Spark.add(s.x,s.y,arr[Math.random()*arr.length|0],a,Math.pow(Math.random(),0.45)*2.4,300+Math.random()*200));}
let stageW=800,stageH=600,currentFrame=0;
class Shell{
	constructor(opt){Object.assign(this,opt);this.starLifeVariation=opt.starLifeVariation||0.125;this.color=opt.color||randomColor();this.glitterColor=opt.glitterColor||this.color;if(!this.starCount){const d=opt.starDensity||1,ss=this.spreadSize/54;this.starCount=Math.max(6,ss*ss*d);}}
	launch(pos,lh){const W=stageW,H=stageH,hpad=60,vpad=50,minHP=this.minHP||0.45;const minH=H-H*minHP;const lx=pos*(W-hpad*2)+hpad,ly=H,by=minH-(lh*(minH-vpad)),ld=ly-by,lv=Math.pow(ld*0.04,0.64);const c=this.comet=Star.add(lx,ly,typeof this.color==='string'&&this.color!=='random'?this.color:COLOR.White,Math.PI,lv*(this.horsetail?1.2:1),lv*(this.horsetail?100:400));c.heavy=true;c.spinRadius=MyMath.random(0.32,0.85);c.sparkFreq=20;c.sparkLife=320;c.sparkLifeVariation=3;if(this.glitter==='willow'||this.fallingLeaves){c.sparkFreq=15;c.sparkSpeed=0.5;c.sparkLife=500;}if(this.color===INVISIBLE)c.sparkColor=COLOR.Gold;if(Math.random()>0.4&&!this.horsetail&&!this.keepComet){c.secondColor=INVISIBLE;c.transitionTime=Math.pow(Math.random(),1.5)*700+500;}c.onDeath=cc=>this.burst(cc.x,cc.y);}
	burst(x,y){
		if(this.shape){this.burstShape(x,y);return;}
		const sp=this.spreadSize/96;let color,onDeath,sf,ss,sl,slv=0.25;
		if(this.crossette)onDeath=xette;if(this.crackle)onDeath=crackle;if(this.floral)onDeath=floral;if(this.fallingLeaves)onDeath=fallLeaf;
		if(this.glitter==='light'){sf=400;ss=0.3;sl=300;slv=2;}else if(this.glitter==='medium'){sf=200;ss=0.44;sl=700;slv=2;}else if(this.glitter==='heavy'){sf=80;ss=0.8;sl=1400;slv=2;}else if(this.glitter==='thick'){sf=16;ss=1.5;sl=1400;slv=3;}else if(this.glitter==='streamer'){sf=32;ss=1.05;sl=620;slv=2;}else if(this.glitter==='willow'){sf=60;ss=0.9;sl=2500;slv=3;}
		const sis=this.spreadSize/1800;
		const fac=(angle,sm)=>{const s=Star.add(x,y,color||randomColor(),angle,sm*sp,this.starLife+Math.random()*this.starLife*this.starLifeVariation,this.horsetail?(this.comet&&this.comet.speedX):0,this.horsetail?(this.comet&&this.comet.speedY):-sis);if(this.secondColor){s.transitionTime=this.starLife*(Math.random()*0.05+0.32);s.secondColor=this.secondColor;}if(this.strobe){s.transitionTime=this.starLife*(Math.random()*0.08+0.46);s.strobe=true;s.strobeFreq=Math.random()*20+40;if(this.strobeColor)s.secondColor=this.strobeColor;}s.onDeath=onDeath;if(this.glitter){s.sparkFreq=sf;s.sparkSpeed=ss;s.sparkLife=sl;s.sparkLifeVariation=slv;s.sparkColor=this.glitterColor;s.sparkTimer=Math.random()*sf;}};
		if(typeof this.color==='string'){color=this.color==='random'?null:this.color;if(this.ring){const rs=Math.random()*Math.PI,rsq=Math.pow(Math.random(),2)*0.85+0.15;createArc(0,PI_2,this.starCount,0,a=>{const ix=Math.sin(a)*sp*rsq,iy=Math.cos(a)*sp,ns=MyMath.pointDist(0,0,ix,iy),na=MyMath.pointAngle(0,0,ix,iy)+rs;const s=Star.add(x,y,color,na,ns,this.starLife+Math.random()*this.starLife*this.starLifeVariation);if(this.glitter){s.sparkFreq=sf;s.sparkSpeed=ss;s.sparkLife=sl;s.sparkLifeVariation=slv;s.sparkColor=this.glitterColor;s.sparkTimer=Math.random()*sf;}});}else createBurst(this.starCount,fac);}else if(Array.isArray(this.color)){color=this.color[0];createBurst(this.starCount/2,fac);color=this.color[1];createBurst(this.starCount/2,fac);}
		if(this.pistil){const inner=new Shell({spreadSize:this.spreadSize*0.5,starLife:this.starLife*0.6,starLifeVariation:this.starLifeVariation,starDensity:1.4,color:this.pistilColor,glitter:'light',glitterColor:this.pistilColor===COLOR.Gold?COLOR.Gold:COLOR.White});inner.burst(x,y);}
		if(this.streamers){const inner=new Shell({spreadSize:this.spreadSize*0.9,starLife:this.starLife*0.8,starLifeVariation:this.starLifeVariation,starCount:Math.floor(Math.max(6,this.spreadSize/45)),color:COLOR.White,glitter:'streamer'});inner.burst(x,y);}
		BurstFlash.add(x,y,this.spreadSize/4);
	}
	burstShape(x,y){
		const k=this.spreadSize/96*(this.shapeScale||1);let sf,ss,sl,slv=0.25;
		if(this.glitter==='light'){sf=400;ss=0.3;sl=300;slv=2;}else if(this.glitter==='medium'){sf=200;ss=0.44;sl=700;slv=2;}else if(this.glitter==='heavy'){sf=80;ss=0.8;sl=1400;slv=2;}else if(this.glitter==='thick'){sf=16;ss=1.5;sl=1400;slv=3;}else if(this.glitter==='streamer'){sf=32;ss=1.05;sl=620;slv=2;}else if(this.glitter==='willow'){sf=60;ss=0.9;sl=2500;slv=3;}
		const soy=this.shapeSoy||0,lifeVar=this.starLifeVariation||0;
		for(let i=0;i<this.shape.length;i++){const p=this.shape[i],px=p[0],py=p[1],dist=Math.sqrt(px*px+py*py);const s=Star.add(x,y,p[2]||this.color,Math.atan2(px,py),dist*k,this.starLife*(p[3]||1)*(1+Math.random()*lifeVar),0,soy);if(p[4]){s.onDeath=crackle;s.crackleColor=p[4];}if(this.glitter){s.sparkFreq=sf;s.sparkSpeed=ss;s.sparkLife=sl;s.sparkLifeVariation=slv;s.sparkColor=p[2]===COLOR.White?COLOR.Gold:(this.glitterColor&&this.glitterColor!==this.color?this.glitterColor:(p[2]||this.color));s.sparkTimer=Math.random()*sf;}}
		BurstFlash.add(x,y,this.spreadSize/4);
	}
}
function startFireworks(cid,sf,ai){
	const tc=document.getElementById('trails-canvas'),mc=document.getElementById(cid);
	const tx=tc.getContext('2d'),mx=mc.getContext('2d');let dpr=1,mxDirty=null;
	function rs(){stageW=window.innerWidth;stageH=window.innerHeight;const maxPixels=1600000;dpr=Math.max(0.5,Math.min(window.devicePixelRatio||1,1920/stageW,Math.sqrt(maxPixels/(stageW*stageH))));[tc,mc].forEach(c=>{c.width=Math.max(1,Math.round(stageW*dpr));c.height=Math.max(1,Math.round(stageH*dpr));c.style.width=stageW+'px';c.style.height=stageH+'px';});mxDirty=null;}
	rs();window.addEventListener('resize',rs);
	if(!Star._pool.length){for(let i=0;i<1800;i++)Star._pool.push({});for(let i=0;i<3200;i++)Spark._pool.push({});}
	function lch(){const s=new Shell(sf(3));s.launch(0.2+Math.random()*0.6,0.3+Math.random()*0.4);}
	setInterval(lch,ai||1200);setTimeout(lch,300);
	let last=performance.now();
	function loop(now){
		const ft=Math.min(Math.max(now-last,0),50);last=now;if(ft<=0)return;currentFrame++;
		const sp=ft/16.6667,ts=ft,sd=1-(1-Star.airDrag)*sp,sdh=1-(1-Star.airDragHeavy)*sp,spd=1-(1-Spark.airDrag)*sp,g=ts/1000*GRAVITY;
		COLOR_CODES_W_INVIS.forEach(col=>{
			const stars=Star.active[col];
			for(let i=stars.length-1;i>=0;i--){const s=stars[i];if(s.updateFrame===currentFrame)continue;s.updateFrame=currentFrame;s.life-=ts;if(s.life<=0){stars.splice(i,1);Star.returnInstance(s);}else{const br=Math.sqrt(s.life/s.fullLife),bri=1-br;s.prevX=s.x;s.prevY=s.y;s.x+=s.speedX*sp;s.y+=s.speedY*sp;if(!s.heavy){s.speedX*=sd;s.speedY*=sd;}else{s.speedX*=sdh;s.speedY*=sdh;}s.speedY+=g;if(s.spinRadius){s.spinAngle+=s.spinSpeed*sp;s.x+=Math.sin(s.spinAngle)*s.spinRadius*sp;s.y+=Math.cos(s.spinAngle)*s.spinRadius*sp;}if(s.sparkFreq){s.sparkTimer-=ts;while(s.sparkTimer<0){s.sparkTimer+=s.sparkFreq*0.75+s.sparkFreq*bri*4;Spark.add(s.x,s.y,s.sparkColor,Math.random()*PI_2,Math.random()*s.sparkSpeed*br,s.sparkLife*0.8+Math.random()*s.sparkLifeVariation*s.sparkLife);}}if(s.life<s.transitionTime){if(s.secondColor&&!s.colorChanged){s.colorChanged=true;s.color=s.secondColor;stars.splice(i,1);Star.active[s.secondColor].push(s);if(s.secondColor===INVISIBLE)s.sparkFreq=0;}if(s.strobe)s.visible=Math.floor(s.life/s.strobeFreq)%3===0;}}}
			const spks=Spark.active[col];
			for(let i=spks.length-1;i>=0;i--){const p=spks[i];p.life-=ts;if(p.life<=0){spks.splice(i,1);Spark.returnInstance(p);}else{p.prevX=p.x;p.prevY=p.y;p.x+=p.speedX*sp;p.y+=p.speedY*sp;p.speedX*=spd;p.speedY*=spd;p.speedY+=g;}}
		});
		tx.scale(dpr,dpr);mx.scale(dpr,dpr);
		tx.globalCompositeOperation='source-over';
		tx.fillStyle='rgba(0,0,0,'+(1-Math.pow(0.825,sp))+')';tx.fillRect(0,0,stageW,stageH);
		if(mxDirty)mx.clearRect(mxDirty.x0,mxDirty.y0,mxDirty.x1-mxDirty.x0,mxDirty.y1-mxDirty.y0);
		while(BurstFlash.active.length){const bf=BurstFlash.active.pop();const gr=tx.createRadialGradient(bf.x,bf.y,0,bf.x,bf.y,bf.radius);gr.addColorStop(0.024,'rgba(255,255,255,1)');gr.addColorStop(0.125,'rgba(255,160,20,0.2)');gr.addColorStop(0.32,'rgba(255,140,20,0.11)');gr.addColorStop(1,'rgba(255,120,20,0)');tx.fillStyle=gr;tx.fillRect(bf.x-bf.radius,bf.y-bf.radius,bf.radius*2,bf.radius*2);BurstFlash.returnInstance(bf);}
		tx.globalCompositeOperation='lighten';
		tx.lineWidth=Star.drawWidth;tx.lineCap='round';
		mx.strokeStyle='#fff';mx.lineWidth=1;mx.beginPath();
		let bx0=Infinity,by0=Infinity,bx1=-Infinity,by1=-Infinity;
		COLOR_CODES.forEach(col=>{tx.strokeStyle=col;tx.beginPath();Star.active[col].forEach(s=>{if(s.visible){tx.moveTo(s.x,s.y);tx.lineTo(s.prevX,s.prevY);const ex=s.x-s.speedX*1.6,ey=s.y-s.speedY*1.6;mx.moveTo(s.x,s.y);mx.lineTo(ex,ey);if(s.x<bx0)bx0=s.x;if(s.y<by0)by0=s.y;if(s.x>bx1)bx1=s.x;if(s.y>by1)by1=s.y;if(ex<bx0)bx0=ex;if(ey<by0)by0=ey;if(ex>bx1)bx1=ex;if(ey>by1)by1=ey;}});tx.stroke();});
		mx.stroke();
		mxDirty=bx0<Infinity?{x0:bx0-2,y0:by0-2,x1:bx1+2,y1:by1+2}:null;
		tx.lineWidth=Spark.drawWidth;tx.lineCap='butt';
		COLOR_CODES.forEach(col=>{tx.strokeStyle=col;tx.beginPath();Spark.active[col].forEach(p=>{tx.moveTo(p.x,p.y);tx.lineTo(p.prevX,p.prevY);});tx.stroke();});
		tx.setTransform(1,0,0,1,0,0);mx.setTransform(1,0,0,1,0,0);
	}
	const raf=window.requestAnimationFrame?window.requestAnimationFrame.bind(window):cb=>setTimeout(()=>cb(performance.now()),16);
	let lastTick=0,lastDraw=0,refreshEst=16.67;
	function tick(now){
		if(lastTick){const d=now-lastTick;if(d>2&&d<25)refreshEst+=(d-refreshEst)*0.12;}
		lastTick=now;
		const every=Math.max(1,Math.floor((1000/refreshEst)/60+0.001));
		if(now-lastDraw>=refreshEst*every*0.86){lastDraw=now;loop(now);}
		raf(tick);
	}
	raf(tick);
}