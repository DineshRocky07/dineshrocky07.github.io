const $ = id => document.getElementById(id);
const coast = document.querySelector('.coast');
function landscape(show) {
  coast.querySelector('img').hidden = !show;
  $('motion').textContent = show ? 'Ⅱ' : '▶';
  $('motion').ariaLabel = (show ? 'Hide' : 'Show') + ' animated landscape';
}
landscape(!matchMedia('(prefers-reduced-motion: reduce)').matches);
$('motion').onclick = () => landscape(coast.querySelector('img').hidden);

const employees = [['Design','Chennai'],['Support','Kochi'],['Design','Kochi'],['Sales','Chennai'],['Sales','Chennai'],['Sales','Chennai']];
$('rows').textContent = employees.map(row => row.join(' / ')).join('\n');
const demos = [
  () => {
    const fields = {}, review = [];
    for (const key of ['Invoice','Vendor','Total','Currency']) {
      const lines = $('invoice').value.split('\n').filter(l => l.trim().toLowerCase().startsWith(key.toLowerCase()+':'));
      const value = lines.length === 1 ? lines[0].slice(lines[0].indexOf(':')+1).trim() : '';
      const valid = value && (key !== 'Total' || /^\d+(\.\d{1,2})?$/.test(value)) && (key !== 'Currency' || /^[A-Z]{3}$/.test(value));
      if (!valid) review.push(key);
      fields[key.toLowerCase()] = valid ? value : null;
    }
    return JSON.stringify(fields,null,2)+'\n\n'+(review.length ? 'Review → '+review.join(', ') : '✓ All four fields present');
  },
  () => {
    const i = $('query').selectedIndex, field = ['team','city'][i], groups = {};
    for (const row of employees) groups[row[i]] = (groups[row[i]] || 0)+1;
    return 'SELECT '+field+', COUNT(*) AS people\nFROM employees\nGROUP BY '+field+'\nORDER BY people DESC\n\n'+Object.entries(groups).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k.padEnd(10)+'▓'.repeat(v)+' '+v).join('\n');
  },
  () => {
    const n = Number($('chunks').value);
    $('count').textContent=n;
    return 'Summary calls per document\n\nInside loop    '+n+'\nOutside loop   1\nAvoided        '+(n-1)+'\n\nCheck that the summary uses the whole document and every chunk still reaches the output.';
  }
];
const tabs = document.querySelectorAll('.tabs button');
const panels = document.querySelectorAll('.lab article');
tabs.forEach((tab,i) => {
  const update = () => $('result').textContent = demos[i]();
  panels[i].oninput = update;
  tab.onclick = () => {
    panels.forEach((p,j) => {p.hidden=i!==j; tabs[j].setAttribute('aria-pressed',String(i===j));});
    update();
  };
});
tabs[0].click();

const work = [
 ['Affiliate automation','Offline tests','Checks campaign eligibility before previewing a Telegram post. The report documents 55 offline tests.','affiliate-automation-public/blob/main/VERIFICATION.md'],
 ['RockyLM','Experiment','A tiny Transformer trained from scratch. See how a change in wording breaks a memorized reply.','rockylm/tree/main/v5'],
 ['VoidLaw V2','Design','A legal search project exploring how to flag answers with insufficient evidence.','VoidLaw-V2'],
 ['VOID AI Assistant','In progress','Local conversation with Ollama, with tool routing and permission checks in development.','void-ai-assistant'],
 ['Cursor Agent Lab','Practice','Browser automation and a local tracker for job applications.','cursor-agent-lab'],
 ['Auto Analysis Log','Source','Explore a CSV file with interactive Plotly charts.','Auto-Analysis-Log'],
 ['Focus OS','Live site','A personal task tracker for planning daily work.','https://dineshrocky07.github.io/focus-os/']
];
const labs = [
 ['Legal RAG V1','Prototype','Retrieve passages from legal documents.','Rag_CHATBOT'],
 ['LangGraph','Lab','State, routing and agent loops.','langgraph-learning'],
 ['LangChain','Lab','Tool calls and retrieval.','LangChain--Agentic-AI'],
 ['MCP','Lab','Connecting models to tools.','mcp-learning-lab'],
 ['LiteLLM','Lab','Experimenting with model providers.','litellm-learning'],
 ['Apps Script','Lab','Build and deployment workflows.','apps-script-devops-lab'],
 ['First website','Live site','My early experiments with HTML and CSS.','https://dineshrocky07.github.io/first-web-memoriesfirst-web-memories/']
];
for (const [id,items] of [['list',work],['labs',labs]]) {
  for (const [title,status,description,path] of items) {
    const a = document.createElement('a');
    a.href = path.startsWith('https:') ? path : 'https://github.com/DineshRocky07/'+path;
    a.className = 'row';
    a.innerHTML = '<strong>'+title+'</strong><span>'+description+'</span><small>'+status+' ↗</small>';
    $(id).append(a);
  }
}
