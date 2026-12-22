'use strict';
const el = id => document.getElementById(id);
const examples = [
  [[['Notebook',2,120,2,130],['Black pen',3,20,4,20],['Desk file',1,85,1,85]],[15,20,380],[15,10,430]],
  [[['Rice',2,75,2,75],['Tea',1,125,1,125]],[0,5,270],[0,5,270]],
  [[['Coffee',1,300,2,150],['Biscuits',2,40,2,40]],[0,0,380],[0,0,380]],
  [[['',1,0,1,0]],[0,0,0],[0,0,0]]
];
let current, dirty=false, selected=0;
function node(parent,tag,content,cls){
  const child=document.createElement(tag);
  if(cls) child.className=cls;
  if(content!==undefined) child.textContent=content;
  parent.append(child);
  return child;
}
function field(parent,name,value,cls){
  const input=node(parent,'input',undefined,cls);
  input.value=value;
  input.setAttribute('aria-label',name);
  if(cls==='item') {input.placeholder='Item name';input.maxLength=64;}
  else input.inputMode='decimal';
  return input;
}
function addRow(data){
  const row=node(el('rows'),'div',undefined,'grid row');
  field(row,'Item name',data[0],'item');
  ['Invoice','Receipt'].forEach((side,i)=>{
    const group=node(row,'div',undefined,'group');
    ['Qty','Unit ₹'].forEach((label,j)=>{
      const wrap=node(group,'label');
      if(j===0) node(wrap,'span',side+' ','mobile');
      wrap.append(label);
      field(wrap,side+' '+label,data[1+i*2+j]);
    });
  });
  const remove=node(row,'button','×','remove');
  remove.setAttribute('aria-label','Remove item');
  remove.onclick=()=>{row.remove();dirty=true;refresh()};
}
function loadExample(index){
  const [rows,a,b]=examples[index];
  el('rows').replaceChildren();
  rows.forEach(addRow);
  el('adjust').querySelectorAll('input').forEach((input,i)=>input.value=(i%2?b:a)[Math.floor(i/2)]);
  selected=index;dirty=false;refresh();
}
function refresh(){
  const panel=el('summary');
  panel.replaceChildren();
  el('add').disabled=el('rows').childElementCount>=100;
  const values=parent=>Array.from(parent.querySelectorAll('input'),i=>i.value);
  const rows=Array.from(el('rows').children,(row,i)=>{
    row.setAttribute('role','group');
    row.setAttribute('aria-label','Item '+(i+1));
    return values(row);
  });
  const [at,bt,ad,bd,ap,bp]=values(el('adjust'));
  try { current=compare(rows,[at,ad,ap],[bt,bd,bp]); }
  catch(err){current=null;el('save').disabled=true;node(panel,'p',err.message);return;}
  el('save').disabled=false;
  const {a,b,diff,changes}=current;
  node(panel,'h2','Receipt minus invoice');
  node(panel,'h3',format(diff,true));
  node(panel,'p',diff>0?'Receipt is higher':diff<0?'Receipt is lower':changes.length?'Same total · review items':'All matched');
  function pair(name,value,signed=false){
    const line=node(panel,'div',undefined,'pair');
    node(line,'span',name);node(line,'b',format(value,signed));
  }
  pair('Invoice total',a.printed);pair('Receipt total',b.printed);
  if(changes.length){
    node(panel,'hr');node(panel,'h2','What changed');
    changes.forEach(([label,n])=>pair(label,n,true));
  }
  if(a.gap || b.gap){
    node(panel,'hr');node(panel,'h2','Check the printed math');
    if(a.gap)pair('Calculated invoice',a.expected);
    if(b.gap)pair('Calculated receipt',b.expected);
  }
}
['Tax','Discount','Total'].forEach(label=>{
  node(el('adjust'),'label',label);
  for(const side of ['Invoice','Receipt'])field(el('adjust'),side+' '+label,0);
});
el('sample').onchange=e=>{
  if(dirty&&!confirm('Replace the current comparison?')){e.target.selectedIndex=selected;return;}
  loadExample(e.target.selectedIndex);
};
el('add').onclick=()=>{
  addRow(['',1,0,1,0]);dirty=true;refresh();el('rows').lastChild.firstChild.focus();
};
document.querySelector('.sheet').oninput=()=>{dirty=true;refresh()};
el('save').onclick=()=>{
  if(!current)return;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([report(current)],{type:'text/plain;charset=utf-8'}));
  link.download='SlipCheck-report.txt';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
loadExample(0);
