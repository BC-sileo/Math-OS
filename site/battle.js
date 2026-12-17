const $=id=>document.getElementById(id);
const NS="http://www.w3.org/2000/svg";
const W=760,H=350,LEFT=58,RIGHT=720,TOP=28,BOTTOM=302;
const XMIN=-2*Math.PI,XMAX=2*Math.PI,YMIN=-1.35,YMAX=1.35;
const sx=x=>LEFT+(x-XMIN)/(XMAX-XMIN)*(RIGHT-LEFT);
const sy=y=>BOTTOM-(y-YMIN)/(YMAX-YMIN)*(BOTTOM-TOP);
const make=(tag,attrs,parent)=>{const el=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));parent.appendChild(el);return el;};
function drawGrid(){
 const g=$("grid-lines"),labels=$("axis-labels");
 for(let i=0;i<=16;i++){const x=LEFT+(RIGHT-LEFT)*i/16;make("line",{x1:x,y1:TOP,x2:x,y2:BOTTOM,class:"grid-line"},g);}
 for(let i=0;i<=6;i++){const y=TOP+(BOTTOM-TOP)*i/6;make("line",{x1:LEFT,y1:y,x2:RIGHT,y2:y,class:"grid-line"},g);}
 make("line",{x1:LEFT,y1:sy(0),x2:RIGHT,y2:sy(0),class:"axis-line"},g);
 make("line",{x1:sx(0),y1:TOP,x2:sx(0),y2:BOTTOM,class:"axis-line"},g);
 [[-2*Math.PI,"−2π"],[-Math.PI,"−π"],[0,"0"],[Math.PI,"π"],[2*Math.PI,"2π"]].forEach(([x,t])=>{make("text",{x:sx(x),y:sy(0)+19,"text-anchor":"middle",class:"axis-text"},labels).textContent=t;});
 [[-1,"−1"],[0,"0"],[1,"1"]].forEach(([y,t])=>{make("text",{x:sx(0)-12,y:sy(y)+4,"text-anchor":"end",class:"axis-text"},labels).textContent=t;});
 make("text",{x:RIGHT-3,y:sy(0)-9,"text-anchor":"end",class:"axis-title"},labels).textContent="x";
 make("text",{x:sx(0)+10,y:TOP+10,class:"axis-title"},labels).textContent="y";
}
function pathFor(fn){let d="";const n=220;for(let i=0;i<=n;i++){const x=XMIN+(XMAX-XMIN)*i/n,y=fn(x);d+=(i?"L":"M")+sx(x).toFixed(2)+","+sy(y).toFixed(2)+" ";}return d;}
const sinPath=pathFor(x=>Math.sin(x)),absPath=pathFor(x=>Math.abs(Math.sin(x)));
$("sin-curve").setAttribute("d",sinPath);$("abs-curve").setAttribute("d",absPath);
function makeReflections(){
 const g=$("reflection-lines");g.innerHTML="";
 for(let i=0;i<17;i++){const x=XMIN+(XMAX-XMIN)*(i+.5)/17,y=Math.sin(x);if(y<-.18){make("line",{x1:sx(x),y1:sy(y),x2:sx(x),y2:sy(-y),class:"reflect-line"},g);}}
}
drawGrid();makeReflections();
const MAX=100;let game,clock=null;
function fresh(){return {turn:0,active:false,over:false,next:"sin",sin:{hp:MAX,guard:false},abs:{hp:MAX,guard:false},logs:[]};}
game=fresh();
function log(msg){game.logs.unshift({turn:game.turn,msg});game.logs=game.logs.slice(0,24);}
function choose(id){
 const self=game[id],enemy=game[id==="sin"?"abs":"sin"];
 const attack=id==="sin"?18:16,guard=self.hp<=25?30:0;
 const candidates=[{name:"数学操作",score:attack},{name:"防御",score:guard}].sort((a,b)=>b.score-a.score);
 return {action:candidates[0].name==="防御"?"guard":"attack",candidates,reason:candidates[0].name==="防御"?`HPが${self.hp}まで減少。防御評価 ${guard} が攻撃評価 ${attack} を上回る。`:`攻撃評価 ${attack} が防御評価 ${guard} を上回るため、数学操作を選択。`};
}
function showDecision(id,d){
 $("decision").innerHTML=`<div class="decision-item ${id}"><b>${id.toUpperCase()} の選択：${d.action==="guard"?"防御":"数学操作"}</b><br>候補評価：${d.candidates.map(c=>c.name+" "+c.score).join(" / ")}<br>選択理由：${d.reason}</div>`;
}
function graphSin(){
 $("sin-curve").classList.remove("dim");$("abs-curve").classList.remove("reveal");$("reflection-lines").querySelectorAll("line").forEach(x=>x.classList.remove("show"));
 $("field-mode").textContent="正弦の波を展開";
 $("battle-caption").textContent="SIN：y = sin x。角度 x に応じて、正と負の値をもつ波形を座標平面に描く。";
 const pulse=$("wave-pulse");pulse.setAttribute("opacity","1");
 pulse.innerHTML='<animateMotion dur="1.05s" repeatCount="1"><mpath href="#sin-curve"></mpath></animateMotion>';
 setTimeout(()=>{pulse.setAttribute("opacity","0");pulse.innerHTML="";},1100);
 $("math-explain").textContent="SINの操作\ny = sin x\n各 x に対して、単位円上の y 座標に対応する値をとる。\nx軸より下にも波が現れる。\n※ x はラジアン。";
}
function graphAbs(){
 $("sin-curve").classList.add("dim");$("abs-curve").classList.remove("reveal");void $("abs-curve").getBoundingClientRect();$("abs-curve").classList.add("reveal");
 $("reflection-lines").querySelectorAll("line").forEach((x,i)=>setTimeout(()=>x.classList.add("show"),i*45));
 $("field-mode").textContent="絶対値変換";
 $("battle-caption").textContent="ABS：y = |sin x|。x軸より下にある波の部分を、x軸に関して上側へ折り返す。";
 $("math-explain").textContent="ABSの操作\ny = |sin x|\n|u| = u（u ≥ 0）、−u（u < 0）\nしたがって、sin x < 0 の部分だけを x軸対称に反転する。\n※ x はラジアン。";
}
function render(){
 ["sin","abs"].forEach(id=>{const u=game[id];$(id+"-hp").style.width=(u.hp/MAX*100)+"%";$(id+"-hp-label").textContent=u.hp+" / "+MAX+" HP";});
 $("battle-state").textContent=game.over?"BATTLE FINISHED":game.active?"AUTO PLAYING":"PAUSED";
 $("start").disabled=game.active||game.over;$("pause").disabled=!game.active;$("step").disabled=game.active||game.over;
 $("battle-log").innerHTML=game.logs.map(x=>`<p><time>T${x.turn}</time>${x.msg}</p>`).join("")||"<p>戦闘開始を待っています。</p>";
}
function endCheck(){
 if(game.sin.hp<=0||game.abs.hp<=0){game.over=true;game.active=false;if(clock){clearInterval(clock);clock=null;}const winner=game.sin.hp>0?"SIN":"ABS";$("winner").textContent=winner+" の勝利";log(winner+"が勝利した。");return true;}return false;
}
function turn(){
 if(game.over)return;game.turn++;
 const id=game.next,target=id==="sin"?"abs":"sin",decision=choose(id),self=game[id],enemy=game[target];
 showDecision(id,decision);
 if(decision.action==="guard"){
  self.guard=true;$("battle-caption").textContent=id.toUpperCase()+"は防御態勢。次に受けるゲーム上のダメージを半減する。";
  $("math-explain").textContent="防御ルール\nHP ≤ 25 のとき防御を選ぶ。\n次に受けるダメージを 1/2 にする。";
  log(id.toUpperCase()+"は防御態勢に入った。");
 }else{
  const base=id==="sin"?18:16,damage=enemy.guard?Math.ceil(base/2):base;enemy.hp=Math.max(0,enemy.hp-damage);enemy.guard=false;
  if(id==="sin"){graphSin();log("SINが y = sin x の波を展開。"+damage+" HPのダメージ（ゲーム設定）。");}
  else{graphAbs();log("ABSが y = |sin x| に変換。負の部分をx軸対称に反転し、"+damage+" HPのダメージ（ゲーム設定）。");}
 }
 if(endCheck()){render();return;}
 game.next=target;render();
}
function start(){if(game.active||game.over)return;game.active=true;render();clock=setInterval(()=>{if(game.active)turn();},1700);}
function pause(){game.active=false;if(clock){clearInterval(clock);clock=null;}render();}
function reset(){pause();game=fresh();$("decision").textContent="バトルを開始すると、候補と選択理由が表示されます。";$("math-explain").textContent="数学表示：待機中";$("field-mode").textContent="初期状態";$("battle-caption").textContent="戦闘開始を待っています。グラフ上で何が起こるか観察しよう。";$("winner").textContent="";$("sin-curve").classList.remove("dim");$("abs-curve").classList.remove("reveal");$("reflection-lines").querySelectorAll("line").forEach(x=>x.classList.remove("show"));render();}
$("start").addEventListener("click",start);$("pause").addEventListener("click",pause);$("step").addEventListener("click",turn);$("reset").addEventListener("click",reset);render();