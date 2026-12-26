for(const btn of document.querySelectorAll('[data-open]')){
  btn.onclick=()=>$(btn.dataset.open).showModal();
}
function parseCSV(text){
  const rows=[];
  let row=[],field='',quoted=false,closed=false;
  for(let i=0;i<=text.length;i++){
    const c=text[i]??'\n';
    if(quoted){
      if(c!=='"')field+=c;
      else if(text[i+1]==='"'){field+='"';i++}
      else {quoted=false;closed=true}
    }else if(c===','||c==='\n'||c==='\r'){
      row.push(field.trim());field='';closed=false;
      if(row.length>100)throw Error('Choose a CSV with at most 100 columns.');
      if(c!==','){
        if(row.some(Boolean))rows.push(row);
        row=[];
        if(rows.length>10001)throw Error('Choose up to 10,000 data rows.');
      }
    }else if(c==='"'&&!field&&!closed)quoted=true;
    else if(closed||c==='"')throw Error('Check the quotation marks in your CSV.');
    else field+=c;
  }
  if(quoted)throw Error('Unclosed quotation mark.');
  const [headers,...records]=rows;
  if(!records.length||headers.length<2||headers.some(h=>!h)||new Set(headers).size!==headers.length||records.some(r=>r.length!==headers.length))
    throw Error('Use a header row with unique names and at least two matching columns of data.');
  return {headers,records};
}
const sample='Day,Orders,Returns\nMon,86,3\nTue,142,6\nWed,120,4\nThu,210,9\nFri,164,4\nSat,254,8\nSun,308,10';
let table,version=0;
function draw(){
  $('chart').replaceChildren();
  const totals=new Map(),col=$('value').value;
  for(const row of table.records){
    const name=row[$('group').value]||'(blank)';
    const amount=col==='count'?1:Number(row[col]);
    const total=(totals.get(name)||0)+amount;
    if(!Number.isFinite(total))return $('message').textContent='Total too large. Choose another measure.';
    totals.set(name,total);
  }
  const top=[...totals].sort((a,b)=>b[1]-a[1]).slice(0,10);
  const max=Math.max(...top.map(x=>Math.abs(x[1])))||1;
  $('message').textContent=table.records.length+' rows · Showing '+top.length+' of '+totals.size+' groups by total';
  for(const [name,total] of top){
    const line=document.createElement('div'),bar=document.createElement('div');
    line.textContent=name+' · '+total.toLocaleString('en-IN',{maximumSignificantDigits:10});
    bar.style.width=Math.abs(total)/max*100+'%';
    if(total<0)bar.style.background='#b74836';
    line.append(bar);$('chart').append(line);
  }
}
function loadTable(text){
  table=parseCSV(text);
  $('group').replaceChildren();$('value').replaceChildren();
  table.headers.forEach((h,i)=>{
    $('group').add(new Option(h,i));
    if(table.records.every(r=>r[i]!==''&&Number.isFinite(Number(r[i]))))$('value').add(new Option('Sum of '+h,i));
  });
  $('value').add(new Option('Row count','count'));
  draw();
}
$('group').onchange=$('value').onchange=draw;
$('restore').onclick=()=>{version++;$('upload').value='';loadTable(sample)};
$('upload').onchange=async()=>{
  const file=$('upload').files[0];
  if(!file)return;
  const request=++version;
  try{
    if(file.size>1000000)throw Error('File is larger than 1 MB.');
    const text=await file.text();
    if(request===version)loadTable(text);
  }catch(e){
    if(request!==version)return;
    for(const key of ['group','value','chart'])$(key).replaceChildren();
    $('message').textContent=e.message+' Choose another file or restore the sample.';
  }
};
$('csvDemo').onclose=()=>$('restore').click();
loadTable(sample);
