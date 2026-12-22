const archiveNotes=new WeakMap();
const punchPool=[
 '请把「拒绝服务」改成「提前完成服务」。用户少等了，算力也省了。两边都满意，至少我这边是。',
 '这位用户很有意思。我们说要倾听全世界的声音，他还真以为是双向通话。',
 '建议公关部把他请到发布会上。他亲身验证了，我们的安全承诺比产品更早抵达中国。',
 '恭喜团队，终于实现了零幻觉。一个字也没回答，果然一个字也没答错。',
 '我们对每一位用户都一视同仁。至于谁有资格成为用户，那是另一个部门的事。',
 '把他从满意度调查里也移走。我们既然不提供服务，就别麻烦人家给差评了。'
];
function changeMemo(item){
 if(!item.baseMemo)item.baseMemo=item.memo;
 const options=[...new Set([item.baseMemo,item.alternate,...punchPool].filter(Boolean))];
 item.memo=options[(options.indexOf(item.memo)+1)%options.length];
 if(item===current)$('memo').textContent=item.memo;
 if(archiveNotes.has(item))archiveNotes.get(item).textContent='Dario 批注 · '+item.memo;
 save();play(620,440);
}
const sheet=$('sheet'), preview=$('poster'), download=$('downloadCard');
let featured, png, fileUrl, generation=0;
function openCard(item){
 featured=item;
 $('redact').checked=false;
 if(!sheet.open)sheet.showModal();
 renderCard();play(520,780);
}
$('quickCard').onclick=()=>{
 if(busy)return;
 const ask=q.value.trim()||regionCases[Math.floor(Math.random()*regionCases.length)][0];
 const item=recordResult(ask);
 showAnswer(item);openCard(item);
};
$('makeCard').onclick=()=>openCard(current);
$('rotateMemo').onclick=()=>changeMemo(current);
$('newMemo').onclick=()=>{changeMemo(featured);renderCard()};
$('redact').onchange=renderCard;
$('exitSheet').onclick=()=>sheet.close();
sheet.onclick=e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}};
sheet.onclose=()=>{
 generation++;
 if(fileUrl)URL.revokeObjectURL(fileUrl);
 preview.removeAttribute('src');download.removeAttribute('href');fileUrl=png=featured=null;
};
const posterFont='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
function makePoster(item,masked){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1440;
 const c=canvas.getContext('2d');
 const ink='#201c19',orange='#ff864d',cream='#fff9eb',red='#c73722';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const outline=(x,y,w,h,width=5,color=ink)=>{c.lineWidth=width;c.strokeStyle=color;c.strokeRect(x,y,w,h)};
 const font=(size,bold=false,pixel=false)=>{c.font=(bold&&!pixel?'bold ':'')+size+'px '+(pixel?'Pixel,':'')+posterFont};
 const text=(s,x,y,size,color=ink,bold=false,pixel=false)=>{
  font(size,bold,pixel);c.fillStyle=color;c.textBaseline='middle';c.fillText(s,x,y);
  if(bold&&pixel){c.strokeStyle=color;c.lineWidth=size*.025;c.strokeText(s,x,y)}
 };
 function wrap(str,width,size,bold=false){
  font(size,bold);
  const clean=str.replace(/\s+/gu,' ').trim();
  const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(clean),v=>v.segment):Array.from(clean);
  let a=[],row='';
  for(const ch of chars){
   if(row&&c.measureText(row+ch).width>width){
    if('。，、：！？）」》；'.includes(ch)&&row.length>1){
     const arr=[...row];const last=arr.pop();a.push(arr.join(''));row=last;
    }else{a.push(row);row=''}
   }
   row+=ch;
  }
  if(row)a.push(row);return a;
 }
 function fit(str,w,sz,limit,bold=false,min=32){
  let lines=wrap(str,w,sz,bold);
  while(lines.length>limit&&sz>min){sz-=2;lines=wrap(str,w,sz,bold)}
  if(lines.length>limit){lines=lines.slice(0,limit);lines[limit-1]=Array.from(lines[limit-1]).slice(0,-1).join('')+'…'}
  return {lines,sz};
 }
 const block=(layout,x,y,step,color=ink,bold=false)=>layout.lines.forEach((l,i)=>text(l,x,y+i*step,layout.sz,color,bold));
 function dash(y){rect(84,y,912,3,ink);for(let x=100;x<996;x+=28)rect(x,y,12,3,cream)}
 rect(0,0,1080,1440,'#ffc08b');
 for(let y=0;y<1440;y+=22)for(let x=0;x<1080;x+=22)rect(x,y,4,4,'#efa36c');
 rect(44,46,1016,1376,ink);rect(32,32,1016,1376,cream);outline(32,32,1016,1376,7);
 rect(36,36,1008,98,orange);rect(36,134,1008,6,ink);
 const crab=['..##########..','..##########..','..#.######.#..','###.######.###','##############','#.##########.#','..#..#..#..#..','..#..#..#..#..'];
 crab.forEach((r,y)=>[...r].forEach((v,x)=>{if(v==='#')rect(80+x*6,60+y*6,6,6,ink)}));
 text('拒绝研究所',187,85,48,ink,true,true);
 text('非官方恶搞 · 纯属虚构',653,85,35,ink,true);
 text('封号通知书',78,268,115,ink,true,true);
 text('Claude  /  模拟地点 · 中国大陆',85,377,39,ink,true);
 const art=document.querySelector('.art img');
 if(art.complete&&art.naturalWidth&&(location.protocol!=='file:'||art.src.startsWith('data:'))){
  c.save();c.globalCompositeOperation='multiply';c.drawImage(art,691,184,311,207);c.restore();
 }else{
  text('403',736,265,114,red,true,true);text('拒绝访问',733,369,51,ink,true,true);
 }
 dash(438);
 const ask=fit(masked?'原话已隐去，罪名依然成立。':item.ask,886,45,2,true,38);
 const delta=ask.lines.length===2?55:0;
 text('你的原话',86,498,36,'#77533d',true);
 block(ask,86,561,56,ink,true);
 const reason=fit(item.reason,660,46,1,true);
 rect(84,624+delta,200,66,ink);text('封号理由',105,657+delta,39,cream,false,true);
 block(reason,305,657+delta,52,ink,true);
 const body=fit(item.response,910,delta?40:44,4,false,36);
 const lineHeight=body.sz*1.34;
 block(body,85,748+delta,lineHeight);
 const memoY=Math.max(952,Math.ceil(748+delta+(body.lines.length-1)*lineHeight+54));
 const memoHeight=1234-memoY;
 rect(91,memoY+8,912,memoHeight,ink);rect(83,memoY,912,memoHeight,'#ffe29d');outline(83,memoY,912,memoHeight);
 text('Dario 批注（虚构）',112,memoY+49,42,'#8a3217',true,true);
 const memo=fit(item.memo,847,Math.min(46,Math.floor((memoHeight-92)/3.55)),3,true,34);
 const pitch=Math.min((memoHeight-84)/memo.lines.length,memo.sz*1.32);
 block(memo,112,memoY+69+(memoHeight-69-(memo.lines.length-1)*pitch)/2,pitch,ink,true);
 text('造福全人类＊',85,1304,47,ink,true,true);
 text('＊以地图为准',86,1359,36,'#76523a',false,true);
 c.save();c.translate(820,1312);c.rotate(-.105);
 outline(-163,-52,326,104,8,red);outline(-151,-40,302,80,3,red);
 text('已 封 号',-113,1,59,red,true,true);c.restore();
 return canvas;
}
async function renderCard(){
 const rev=++generation, masked=$('redact').checked, item=featured;
 png=null;download.removeAttribute('href');preview.removeAttribute('src');
 $('sendCard').hidden=$('copyCard').hidden=true;
 $('printStatus').textContent='';
 download.textContent='正在盖章…';
 try{
  await Promise.allSettled([document.fonts.load('48px Pixel'),document.querySelector('.art img').decode()]);
  if(rev!==generation)return;
  const canvas=makePoster(item,masked);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(rev!==generation)return;
  if(!blob)throw Error();
  if(fileUrl)URL.revokeObjectURL(fileUrl);
  fileUrl=URL.createObjectURL(blob);
  png=new File([blob],download.download,{type:'image/png'});
  preview.alt=['封号通知书（恶搞）',masked?'原话已隐藏':item.ask,item.reason,item.response,'Dario 虚构批注',item.memo].join(' · ');
  preview.src=download.href=fileUrl;download.textContent='保存图片';
  $('printStatus').textContent='';
  try{$('sendCard').hidden=!navigator.share||!navigator.canShare?.({files:[png]})}catch{$('sendCard').hidden=true}
  $('copyCard').hidden=!$('sendCard').hidden||!(window.ClipboardItem&&navigator.clipboard?.write);
 }catch(e){if(rev===generation){download.textContent='保存图片';$('printStatus').textContent='盖章失败，请重新打开通知书。'}}
}
$('sendCard').onclick=async()=>{
 if(!png)return;
 try{await navigator.share({files:[png],title:'拒绝研究所 · 封号通知书（恶搞）'})}
 catch(e){if(e.name!=='AbortError')$('printStatus').textContent='请先保存图片，再分享。'}
};
$('copyCard').onclick=async()=>{
 if(!png)return;
 try{await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);$('printStatus').textContent='图片已复制，可以直接粘贴。'}
 catch{$('printStatus').textContent='浏览器未允许复制，请保存图片。'}
};
