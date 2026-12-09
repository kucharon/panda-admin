
  (() => {
    'use strict';
    const fixture = JSON.parse(document.getElementById('mockData').textContent);
    const accounts = new Map(fixture.accounts.map(account => [account.uid, account]));
    const $ = id => document.getElementById(id);
    const state = {criteria:null,records:[],page:1,pageSize:20,view:'list',record:null,workspaceScroll:0,tableScroll:0,request:0,loading:false,kind:'initial'};
    const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
    const esc = text => String(text ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    const badge = value => '<span class="badge '+(value?'yes':'no')+'">'+(value?'是':'否')+'</span>';
    const copy = value => '<button type="button" class="copy-button" data-copy="'+esc(value)+'" title="复制 '+esc(value)+'"><span>'+esc(value)+'</span>'+icon('copy')+'</button>';
    const duration = seconds => {const n = Math.floor(seconds); const h = Math.floor(n/3600); const m = Math.floor((n%3600)/60); const s = n%60; return (h?h+'小时':'')+(h||m?m+'分':'')+String(s).padStart(h||m?2:1,'0')+'秒';};
    const rangeText = c => !c?.start ? '全部时间' : c.start === c.end ? c.start : c.start+' 至 '+c.end;
    function emptyArt(){return '<svg class="empty-art" viewBox="0 0 90 78" fill="none" aria-hidden="true"><ellipse cx="45" cy="72" rx="32" ry="4" fill="#f0f4f9"/><rect x="22" y="10" width="43" height="53" rx="4" fill="#f6f8fc" stroke="#d8e1ed"/><path d="M31 24h23M31 32h23M31 40h15" stroke="#ccd8e8" stroke-width="2" stroke-linecap="round"/><circle cx="64" cy="49" r="13" fill="#eef4fc" stroke="#c4d4e9"/><path d="m73 58 8 8" stroke="#bdcde3" stroke-width="4" stroke-linecap="round"/><path d="M64 43v6l4 2" stroke="#b9cae1" stroke-width="1.7" stroke-linecap="round"/></svg>';}
    function empty(title,sub,detail=false){return '<div class="empty-panel '+(detail?'detail-empty':'')+'">'+emptyArt()+'<p class="empty-title">'+esc(title)+'</p><p class="empty-subtitle">'+esc(sub)+'</p></div>';}
    function showError(message){$('formError').hidden=!message;$('formError').querySelector('span').textContent=message;}
    function setLoading(value){state.loading=value;$('queryButton').disabled=value;$('queryButton').classList.toggle('is-loading',value);$('queryButton').querySelector('span').textContent=value?'查询中':'查询';$('recordsCard').setAttribute('aria-busy',String(value));}
    function updateDemo(){document.querySelectorAll('[data-demo]').forEach(button => button.classList.toggle('selected',button.dataset.demo===state.criteria?.uid));}
    function renderList(){
      const queried=state.criteria!==null; const count=state.records.length; const pages=Math.max(1,Math.ceil(count/state.pageSize)); state.page=Math.min(Math.max(1,state.page),pages);
      $('resultContext').innerHTML=queried?'UID <b>'+esc(state.criteria.uid)+'</b><span class="context-divider">|</span><span>'+esc(rangeText(state.criteria))+'</span>':'';
      $('monitorTable').hidden=!count;
      $('monitorEmpty').hidden=!!count;
      if(!count){const messages=state.kind==='unknown'?['未找到该用户','请检查输入的用户UID']:queried?['所选条件下暂无监测记录','可调整监测时间后重新查询，查不到记录不代表未使用']:['查询用户的睡眠监测记录','输入UID，或点击上方模拟账号查看数据'];$('monitorEmpty').innerHTML=empty(...messages);}
      $('monitorBody').innerHTML=state.records.slice((state.page-1)*state.pageSize,state.page*state.pageSize).map(record => {
        const audio=record.audioCollected?(record.audios.length?icon('music')+record.audios.length+'条播放记录':'<span class="muted">未播放音频</span>'):'<span class="muted">音频数据未采集</span>';
        return '<tr><td class="mono">'+copy(record.id)+'</td><td class="numeric">'+copy(record.uid)+'</td><td class="numeric">'+esc(record.start)+'</td><td class="numeric">'+(record.end?esc(record.end):'<span class="missing-end" title="异常中断，真实结束时间未采集">—</span>')+'</td><td>'+badge(record.interrupted)+'</td><td><span class="audio-summary">'+audio+'</span></td><td class="numeric">'+esc(record.updatedAt)+'</td><td><button class="link-button" data-detail="'+esc(record.id)+'">查看详情</button></td></tr>';
      }).join('');
      const pageNumbers=[];let first=Math.max(1,state.page-2);let last=Math.min(pages,first+4);first=Math.max(1,last-4);for(let n=first;n<=last;n++)pageNumbers.push(n);
      $('pagination').innerHTML='<span>共 <span class="numeric">'+count+'</span> 条记录</span><div class="pagination-controls"><select class="page-size" id="pageSize" aria-label="每页记录数">'+[20,50,100].map(n=>'<option value="'+n+'" '+(n===state.pageSize?'selected':'')+'>'+n+'条 / 页</option>').join('')+'</select><button class="page-button" data-page="'+(state.page-1)+'" '+(state.page===1?'disabled':'')+' aria-label="上一页">'+icon('left')+'</button>'+pageNumbers.map(n=>'<button class="page-button '+(n===state.page?'current':'')+'" data-page="'+n+'" '+(n===state.page?'aria-current="page"':'')+'>'+n+'</button>').join('')+'<button class="page-button" data-page="'+(state.page+1)+'" '+(state.page>=pages?'disabled':'')+' aria-label="下一页">'+icon('right')+'</button><span class="jump-label" style="margin-left:9px">前往</span><input class="jump-input" id="jumpPage" value="'+state.page+'" aria-label="跳转页码" inputmode="numeric"><span class="jump-label">页</span></div>';
      updateDemo();
    }
    function query(){
      const ticket=++state.request;const uid=$('uidInput').value.trim();const start=$('startDate').value;const end=$('endDate').value;
      $('uidInput').value=uid;setLoading(false);showError('');
      if(!uid){showError('请输入用户UID');$('uidInput').focus();return;}
      if(!/^\d+$/.test(uid)){showError('用户UID格式错误，请输入数字UID');$('uidInput').focus();return;}
      if(Boolean(start)!==Boolean(end)){showError('请补全监测时间的起止日期');(!start?$('startDate'):$('endDate')).focus();return;}
      if(start&&start>end){showError('监测时间的起始日期不能晚于结束日期');$('startDate').focus();return;}
      const criteria={uid,start,end};setLoading(true);
      window.setTimeout(()=>{
        if(ticket!==state.request)return;setLoading(false);state.page=1;state.criteria=criteria;state.kind=accounts.has(uid)?'queried':'unknown';
        state.records=(accounts.get(uid)?.records||[]).filter(record=>!start||(record.start.slice(0,10)>=start&&record.start.slice(0,10)<=end)).slice().sort((a,b)=>b.start.localeCompare(a.start)||b.id.localeCompare(a.id));
        if(state.kind==='unknown')showError('用户不存在，请检查UID');
        renderList();$('monitorScroll').scrollTop=0;
      },240);
    }
    function reset(){state.request++;setLoading(false);showError('');$('queryForm').reset();state.criteria=null;state.records=[];state.page=1;state.pageSize=20;state.kind='initial';renderList();$('monitorScroll').scrollTop=0;$('uidInput').focus();}
    function openDetail(id){
      const record=state.records.find(item=>item.id===id);if(!record)return;
      state.workspaceScroll=$('workspace').scrollTop;state.tableScroll=$('monitorScroll').scrollTop;state.view='detail';state.record=record;
      $('listView').hidden=true;$('detailView').hidden=false;$('workspace').scrollTop=0;
      $('detailSubtitle').textContent='监测记录 '+record.id;
      const fields=[['用户 UID',copy(record.uid)],['监测记录 ID',copy(record.id)],['是否异常中断',badge(record.interrupted)],['开始时间',esc(record.start)],['结束时间',record.end?esc(record.end):'<span>—</span><span class="explain">真实结束时间未采集</span>'],['最后数据更新时间',esc(record.updatedAt)]];
      $('detailGrid').innerHTML=fields.map(([name,value])=>'<div><dt>'+name+'</dt><dd class="numeric">'+value+'</dd></div>').join('');
      $('interruptionNote').innerHTML='<div class="interruption-note '+(record.interrupted?'alert':'')+'">'+icon('info')+'<div>'+(record.interrupted?'<strong>异常中断说明</strong>':'')+esc(record.interruptionReason)+'</div></div>';
      const audios=record.audios.slice().sort((a,b)=>a.start.localeCompare(b.start)||a.id.localeCompare(b.id));
      $('audioCount').textContent=record.audioCollected?'共 '+audios.length+' 条播放记录':'';
      $('audioTable').hidden=!audios.length;$('audioEmpty').hidden=!!audios.length;
      if(!audios.length)$('audioEmpty').innerHTML=record.audioCollected?empty('本次监测期间未播放音频','已确认本次监测没有实际播放记录',true):empty('音频数据未采集','当前未采集到本次监测的音频数据，不能据此判断未播放',true);
      $('audioBody').innerHTML=audios.map(audio=>'<tr><td class="mono">'+esc(audio.id)+'</td><td class="mono">'+esc(audio.audioId)+'</td><td class="audio-name" title="'+esc(audio.name)+'">'+icon('music')+esc(audio.name)+'</td><td class="numeric">'+esc(audio.start)+'</td><td class="numeric">'+(audio.end?esc(audio.end):'<span class="missing-end">—</span>')+'</td><td>'+(audio.partial?'<span class="partial-time">已采集部分：'+duration(audio.seconds)+'</span>':'<span class="numeric">'+duration(audio.seconds)+'</span>')+'</td></tr>').join('');
      $('backButton').focus({preventScroll:true});
    }
    function back(){if(state.view!=='detail')return;state.view='list';state.record=null;$('detailView').hidden=true;$('listView').hidden=false;$('workspace').scrollTop=state.workspaceScroll;$('monitorScroll').scrollTop=state.tableScroll;}
    let toastTimer;
    function toast(message){window.clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;toastTimer=window.setTimeout(()=>$('toast').hidden=true,1800);}
    async function copyText(text){try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);}else{throw new Error('fallback');}toast('已复制 '+text);}catch{const area=document.createElement('textarea');area.value=text;area.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(area);area.select();const copied=document.execCommand('copy');area.remove();toast(copied?'已复制 '+text:'复制未成功，请选中文本复制');}}
    $('demoAccounts').insertAdjacentHTML('beforeend',fixture.accounts.map(account=>'<button type="button" class="demo-chip" data-demo="'+esc(account.uid)+'" title="'+esc(account.note)+'"><strong>'+esc(account.uid)+'</strong>'+esc(account.label)+'</button>').join(''));
    $('queryForm').addEventListener('submit',event=>{event.preventDefault();query();});$('resetButton').addEventListener('click',reset);
    document.addEventListener('click',event=>{
      const demo=event.target.closest('[data-demo]');if(demo){$('uidInput').value=demo.dataset.demo;$('startDate').value='';$('endDate').value='';query();return;}
      const detail=event.target.closest('[data-detail]');if(detail){openDetail(detail.dataset.detail);return;}
      const page=event.target.closest('[data-page]');if(page&&!page.disabled){state.page=Number(page.dataset.page);renderList();$('monitorScroll').scrollTop=0;return;}
      const copyButton=event.target.closest('[data-copy]');if(copyButton)copyText(copyButton.dataset.copy);
    });
    $('pagination').addEventListener('change',event=>{if(event.target.id==='pageSize'){state.pageSize=Number(event.target.value);state.page=1;renderList();$('monitorScroll').scrollTop=0;}});
    $('pagination').addEventListener('keydown',event=>{if(event.target.id==='jumpPage'&&event.key==='Enter'){event.preventDefault();const n=Number(event.target.value);if(Number.isInteger(n)&&n>=1&&n<=Math.max(1,Math.ceil(state.records.length/state.pageSize))){state.page=n;renderList();$('monitorScroll').scrollTop=0;}else{toast('请输入有效页码');event.target.value=state.page;}}});
    $('backButton').addEventListener('click',back);$('navSleep').addEventListener('click',back);
    $('collapseMenu').addEventListener('click',()=>{const collapsed=document.body.classList.toggle('collapsed');$('collapseMenu').setAttribute('aria-label',collapsed?'展开侧边菜单':'收起侧边菜单');$('collapseMenu').title=collapsed?'展开侧边菜单':'收起侧边菜单';});
    $('userGroup').addEventListener('click',()=>{const expanded=$('userGroup').getAttribute('aria-expanded')!=='true';$('userGroup').setAttribute('aria-expanded',String(expanded));$('userSubmenu').hidden=!expanded;$('groupChevron').style.transform=expanded?'rotate(180deg)':'rotate(0deg)';});
    for(const id of ['uidInput','startDate','endDate'])$(id).addEventListener('input',()=>{if(state.loading){state.request++;setLoading(false);}showError('');});
    renderList();
  })();
  