
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));


$$('.navlink').forEach(btn=>{
  if (btn.dataset && btn.dataset.page){
    btn.addEventListener('click', () => {
      $$('.navlink').forEach(n=>n.classList.remove('active'));
      btn.classList.add('active');
      const page = btn.dataset.page;
      if(document.getElementById(page)){
        $$('.page').forEach(p=>p.classList.remove('active'));
        document.getElementById(page).classList.add('active');
      }
    });
  }
});


const themeToggleBtn = document.getElementById('themeToggle');
const btnDark = document.getElementById('btnDark');
const btnLight = document.getElementById('btnLight');

function applyTheme(theme){
  if(theme === 'light'){
    document.body.classList.add('theme-light');
    document.body.classList.remove('theme-dark');
    if(btnLight) btnLight.classList.add('active');
    if(btnDark) btnDark.classList.remove('active');
    if(themeToggleBtn) themeToggleBtn.textContent = '☀️';
  } else {
    document.body.classList.add('theme-dark');
    document.body.classList.remove('theme-light');
    if(btnDark) btnDark.classList.add('active');
    if(btnLight) btnLight.classList.remove('active');
    if(themeToggleBtn) themeToggleBtn.textContent = '🌙';
  }
  try{ localStorage.setItem('theme', theme); }catch(e){}
}


try{
  const stored = localStorage.getItem('theme');
  if(stored) applyTheme(stored);
}catch(e){}

if(themeToggleBtn){
  themeToggleBtn.addEventListener('click', ()=>{
    const isLight = document.body.classList.contains('theme-light');
    applyTheme(isLight ? 'dark' : 'light');
  });
}


function randSeries(n,min,max){
  return Array.from({length:n},()=>+(Math.random()*(max-min)+min).toFixed(2));
}
function labels(n, prefix=''){ return Array.from({length:n}, (_,i)=> prefix + (i+1)); }


function setLastUpdated(){
  const el = document.getElementById('lastUpdated');
  if(el) el.textContent = new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
}
setLastUpdated();


let liveChart = null;
let donutChart = null;
let trendChart = null;

const liveEl = document.getElementById('liveChart');
if(liveEl){
  const liveCtx = liveEl.getContext('2d');
  liveChart = new Chart(liveCtx, {
    type: 'line',
    data: {
      labels: labels(12,'h'),
      datasets:[{ label:'kW', data: randSeries(12,0.8,4.4), borderColor: '#00eaff', backgroundColor:'rgba(0,234,255,0.04)', tension:0.4, pointRadius:3, fill:true }]
    },
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}
  });
}

const donutEl = document.getElementById('donutChart');
if(donutEl){
  const donutCtx = donutEl.getContext('2d');
  donutChart = new Chart(donutCtx, { type:'doughnut', data:{ labels:['Renewable','Grid'], datasets:[{data:[34,66], backgroundColor:['#00ff87','#033a44'], cutout:'70%'}] }, options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}}} });
}

const trendEl = document.getElementById('trendChart');
if(trendEl){
  const trendCtx = trendEl.getContext('2d');
  trendChart = new Chart(trendCtx, { type:'line', data:{ labels:['Early','Mid','Late'], datasets:[ {label:'Current', data:randSeries(3,160,200), borderColor:'#00eaff', tension:0.35, fill:false, pointRadius:4}, {label:'Previous', data:randSeries(3,145,185), borderColor:'#ff57b0', tension:0.35, borderDash:[6,6], fill:false, pointRadius:4} ] }, options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:false}}} });
}


const hourlyEl = document.getElementById('analyticsHourly');
if(hourlyEl){
  const hourlyCtx = hourlyEl.getContext('2d');
  new Chart(hourlyCtx,{type:'bar',data:{labels:labels(12,'h'),datasets:[{label:'kW',data:randSeries(12,0.6,3.8),backgroundColor:'#00eaff'}]},options:{maintainAspectRatio:false}});
}
const dailyEl = document.getElementById('analyticsDaily');
if(dailyEl){
  const dailyCtx = dailyEl.getContext('2d');
  new Chart(dailyCtx,{type:'line',data:{labels:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],datasets:[{label:'kWh',data:randSeries(7,18,28),borderColor:'#00ff87',tension:0.3,fill:true}]},options:{maintainAspectRatio:false}});
}


function updateSummaryFromLive(){
  if(!liveChart || !liveChart.data) return;
  const data = liveChart.data.datasets[0].data.map(Number);
  const peak = Math.max(...data).toFixed(2);
  const avg = (data.reduce((s,x)=>s+x,0)/data.length).toFixed(2);
  if(document.getElementById('peakVal')) document.getElementById('peakVal').textContent = peak + ' kW';
  if(document.getElementById('avgVal')) document.getElementById('avgVal').textContent = avg + ' kW';
  if(document.getElementById('todayVal')) document.getElementById('todayVal').textContent = (avg * 24).toFixed(2) + ' kWh';

  if(document.getElementById('co2')) document.getElementById('co2').textContent = Math.floor(10 + Math.random()*40) + ' kg';
  if(document.getElementById('co3')) document.getElementById('co3').textContent = Math.floor(300 + Math.random()*200) + ' kg';
  if(document.getElementById('co5')) document.getElementById('co5').textContent = (1 + Math.floor(Math.random()*2)) + ' t';

  if(document.getElementById('costToday')) document.getElementById('costToday').textContent = (Math.random()*6 + 2).toFixed(2);
  if(document.getElementById('costMonth')) document.getElementById('costMonth').textContent = '₹' + (100 + Math.floor(Math.random()*500));
}
updateSummaryFromLive();

setInterval(()=>{
  if(liveChart){
    const ds = liveChart.data.datasets[0].data;
    ds.shift();
    ds.push(+(Math.random()*3+0.6).toFixed(2));
    liveChart.update();
  }
  if(donutChart){
    const used = Math.floor(Math.random()*60)+20;
    donutChart.data.datasets[0].data = [used, 100-used];
    donutChart.update();
  }
  updateSummaryFromLive();
  setLastUpdated();
},4000);


$$('.range-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    $$('.range-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const range = btn.dataset.range;
    if(!liveChart) return;
    if(range==='1D'){ liveChart.data.labels = labels(12,'h'); liveChart.data.datasets[0].data = randSeries(12,0.6,4.5); }
    if(range==='7D'){ liveChart.data.labels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']; liveChart.data.datasets[0].data = randSeries(7,0.8,3.8); }
    if(range==='30D'){ liveChart.data.labels = labels(30,'D'); liveChart.data.datasets[0].data = randSeries(30,0.6,4.0); }
    if(range==='1Y'){ liveChart.data.labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; liveChart.data.datasets[0].data = randSeries(12,0.4,4.2); }
    liveChart.update();
  });
});


$$('.appliances input[type="checkbox"]').forEach(inp=>{
  inp.addEventListener('change', ()=>{
    if(!liveChart) return;
    const d = liveChart.data.datasets[0].data;
    for(let i=0;i<d.length;i+=3) d[i] = Math.max(0.2, +(Number(d[i]) + (inp.checked?0.12:-0.12)).toFixed(2));
    liveChart.update();
    updateSummaryFromLive();
  });
});


if(btnDark && btnLight){
  btnDark.addEventListener('click', ()=>{ applyTheme('dark'); });
  btnLight.addEventListener('click', ()=>{ applyTheme('light'); });
}
const saveSettings = document.getElementById('saveSettings');
if(saveSettings) saveSettings.addEventListener('click', ()=>{ alert('Settings saved (demo)'); });

(function markActiveNav(){
  const path = window.location.pathname;
  const current = path.substring(path.lastIndexOf('/')+1) || 'index.html';
  $$('.navlink').forEach(link=>{
    link.classList.remove('active');
    if(link.tagName === 'A'){
      const href = link.getAttribute('href');
      if(href && (href === current || href === ('./'+current) || (href === '' && current === 'index.html'))){
        link.classList.add('active');
      }
    } else if(link.dataset && link.dataset.page){

      if((current === '' || current === 'index.html') && link.dataset.page === 'dashboard'){
        link.classList.add('active');
      }
    }
  });
})();
