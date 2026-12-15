function updateReport(dates,sums,total,weight,year,month,daysInMonth) {
  el('worked').textContent = '작업한 날만 보기 ('+dates.length+')';
  el('allDays').textContent = '전체 날짜 ('+daysInMonth+')';
  const previous = month === 1 ? monthKey(year-1,12) : monthKey(year,month-1);
  const priorDays = Object.keys(data.days).filter(date => date.startsWith(previous+'-'));
  const prior = Math.round(priorDays.reduce((sum,date) => sum+dailyAmount(date),0));
  const delta = Math.round(total)-prior;
  const sign = delta > 0 ? '+' : '';
  const badge = el('comparison');
  badge.hidden = !priorDays.length;
  badge.textContent = '전월 대비 '+sign+won.format(delta)+'원'+(prior ? ' ('+sign+(delta*100/prior).toFixed(1)+'%)' : ' · 전월 0원');
  badge.className = delta < 0 ? 'down' : '';
  const target = el('targetDays');
  const preference = 'work-ledger-target-'+selectedMonth;
  target.replaceChildren();
  for (let n=1;n<=daysInMonth;n++) target.add(new Option(n+'일',n));
  target.value = '25';
  try { target.value = localStorage.getItem(preference) || '25'; } catch {}
  if (!target.value) target.value = '25';
  function forecast() {
    el('estimate').textContent = won.format(dates.length ? total/dates.length*Number(target.value) : 0)+'원';
  }
  target.onchange = () => {
    forecast();
    try { localStorage.setItem(preference,target.value); } catch {}
  };
  forecast();
  const average = dates.length ? weight/dates.length : 0;
  el('mean').textContent = '평균 '+format.format(average)+' kg';
  const weights = dates.map(date => data.days[date].reduce((a,b) => a+b,0));
  const max = Math.max(...weights,0.01);
  const plot = document.createElement('div');
  plot.className = 'plot';
  plot.style.setProperty('--mean',average/max*76+'px');
  dates.forEach((date,i) => {
    const column = document.createElement('div');
    column.className = 'column';
    column.style.setProperty('--height',weights[i]/max*76+'px');
    column.innerHTML = '<b>'+format.format(weights[i])+'</b><i></i><span>'+month+'/'+Number(date.slice(8))+'</span>';
    plot.append(column);
  });
  el('chart').replaceChildren(plot);
  if (!dates.length) el('chart').textContent = '작업량을 입력하면 그래프가 보여요.';
  const summary = [year+'년 '+month+'월 정산 요약','작업일수 '+dates.length+'일',
    ...items.map((item,i) => item+' '+format.format(sums[i])+' kg'),
    '총 중량 '+format.format(weight)+' kg','총 금액 '+won.format(total)+'원'].join('\n');
  el('manualCopy').hidden = true;
  el('imageStatus').textContent = '';
  el('copySummary').onclick = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      el('imageStatus').textContent = '복사했어요. 카톡 대화창에 붙여넣으세요.';
    } catch {
      const field = el('manualCopy');
      field.hidden = false;
      field.value = summary;
      field.select();
      el('imageStatus').textContent = '아래 글을 길게 눌러 복사하세요.';
    }
  };
}
async function shareLedger(canvas,filename) {
  const preview = el('photoPreview');
  const image = el('photo');
  image.src = canvas.toDataURL('image/png');
  el('downloadPhoto').href = image.src;
  el('downloadPhoto').download = filename;
  preview.showModal();
  try {
    const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/png'));
    if (!blob || !preview.open) return;
    const file = new File([blob],filename,{type:'image/png'});
    if (navigator.canShare?.({files:[file]})) await navigator.share({files:[file]});
  } catch { /* The preview remains available after cancellation. */ }
}

// Korean lunar 1/1, 4/8 and 8/15 from ICU Dangi, Asia/Seoul.
const lunarDates = {
 "2000": [
  "02-05",
  "05-11",
  "09-12"
 ],
 "2001": [
  "01-24",
  "05-01",
  "10-01"
 ],
 "2002": [
  "02-12",
  "05-19",
  "09-21"
 ],
 "2003": [
  "02-01",
  "05-08",
  "09-11"
 ],
 "2004": [
  "01-22",
  "05-26",
  "09-28"
 ],
 "2005": [
  "02-09",
  "05-15",
  "09-18"
 ],
 "2006": [
  "01-29",
  "05-05",
  "10-06"
 ],
 "2007": [
  "02-18",
  "05-24",
  "09-25"
 ],
 "2008": [
  "02-07",
  "05-12",
  "09-14"
 ],
 "2009": [
  "01-26",
  "05-02",
  "10-03"
 ],
 "2010": [
  "02-14",
  "05-21",
  "09-22"
 ],
 "2011": [
  "02-03",
  "05-10",
  "09-12"
 ],
 "2012": [
  "01-23",
  "05-28",
  "09-30"
 ],
 "2013": [
  "02-10",
  "05-17",
  "09-19"
 ],
 "2014": [
  "01-31",
  "05-06",
  "09-08"
 ],
 "2015": [
  "02-19",
  "05-25",
  "09-27"
 ],
 "2016": [
  "02-08",
  "05-14",
  "09-15"
 ],
 "2017": [
  "01-28",
  "05-03",
  "10-04"
 ],
 "2018": [
  "02-16",
  "05-22",
  "09-24"
 ],
 "2019": [
  "02-05",
  "05-12",
  "09-13"
 ],
 "2020": [
  "01-25",
  "04-30",
  "10-01"
 ],
 "2021": [
  "02-12",
  "05-19",
  "09-21"
 ],
 "2022": [
  "02-01",
  "05-08",
  "09-10"
 ],
 "2023": [
  "01-22",
  "05-27",
  "09-29"
 ],
 "2024": [
  "02-10",
  "05-15",
  "09-17"
 ],
 "2025": [
  "01-29",
  "05-05",
  "10-06"
 ],
 "2026": [
  "02-17",
  "05-24",
  "09-25"
 ],
 "2027": [
  "02-07",
  "05-13",
  "09-15"
 ],
 "2028": [
  "01-27",
  "05-02",
  "10-03"
 ],
 "2029": [
  "02-13",
  "05-20",
  "09-22"
 ],
 "2030": [
  "02-03",
  "05-09",
  "09-12"
 ],
 "2031": [
  "01-23",
  "05-28",
  "10-01"
 ],
 "2032": [
  "02-11",
  "05-16",
  "09-19"
 ],
 "2033": [
  "01-31",
  "05-06",
  "09-08"
 ],
 "2034": [
  "02-19",
  "05-25",
  "09-27"
 ],
 "2035": [
  "02-08",
  "05-15",
  "09-16"
 ],
 "2036": [
  "01-28",
  "05-03",
  "10-04"
 ],
 "2037": [
  "02-15",
  "05-22",
  "09-24"
 ],
 "2038": [
  "02-04",
  "05-11",
  "09-13"
 ],
 "2039": [
  "01-24",
  "04-30",
  "10-02"
 ],
 "2040": [
  "02-12",
  "05-18",
  "09-21"
 ],
 "2041": [
  "02-01",
  "05-07",
  "09-10"
 ],
 "2042": [
  "01-22",
  "05-26",
  "09-28"
 ],
 "2043": [
  "02-10",
  "05-16",
  "09-17"
 ],
 "2044": [
  "01-30",
  "05-05",
  "10-05"
 ],
 "2045": [
  "02-17",
  "05-24",
  "09-25"
 ],
 "2046": [
  "02-06",
  "05-13",
  "09-15"
 ],
 "2047": [
  "01-26",
  "05-02",
  "10-04"
 ],
 "2048": [
  "02-14",
  "05-20",
  "09-22"
 ],
 "2049": [
  "02-02",
  "05-09",
  "09-11"
 ],
 "2050": [
  "01-23",
  "05-28",
  "09-30"
 ],
 "2051": [
  "02-11",
  "05-17",
  "09-19"
 ],
 "2052": [
  "02-01",
  "05-06",
  "09-07"
 ],
 "2053": [
  "02-19",
  "05-25",
  "09-26"
 ],
 "2054": [
  "02-08",
  "05-15",
  "09-16"
 ],
 "2055": [
  "01-28",
  "05-04",
  "10-05"
 ],
 "2056": [
  "02-15",
  "05-22",
  "09-24"
 ],
 "2057": [
  "02-04",
  "05-11",
  "09-13"
 ],
 "2058": [
  "01-24",
  "04-30",
  "10-02"
 ],
 "2059": [
  "02-12",
  "05-19",
  "09-21"
 ],
 "2060": [
  "02-02",
  "05-07",
  "09-09"
 ],
 "2061": [
  "01-22",
  "05-26",
  "09-28"
 ],
 "2062": [
  "02-09",
  "05-16",
  "09-17"
 ],
 "2063": [
  "01-29",
  "05-05",
  "10-06"
 ],
 "2064": [
  "02-17",
  "05-23",
  "09-25"
 ],
 "2065": [
  "02-05",
  "05-12",
  "09-15"
 ],
 "2066": [
  "01-26",
  "05-01",
  "10-03"
 ],
 "2067": [
  "02-14",
  "05-20",
  "09-23"
 ],
 "2068": [
  "02-03",
  "05-09",
  "09-11"
 ],
 "2069": [
  "01-23",
  "04-28",
  "09-29"
 ],
 "2070": [
  "02-11",
  "05-17",
  "09-19"
 ],
 "2071": [
  "01-31",
  "05-07",
  "09-08"
 ],
 "2072": [
  "02-19",
  "05-25",
  "09-26"
 ],
 "2073": [
  "02-07",
  "05-14",
  "09-16"
 ],
 "2074": [
  "01-27",
  "05-03",
  "10-05"
 ],
 "2075": [
  "02-15",
  "05-22",
  "09-24"
 ],
 "2076": [
  "02-05",
  "05-10",
  "09-12"
 ],
 "2077": [
  "01-24",
  "04-30",
  "10-01"
 ],
 "2078": [
  "02-12",
  "05-19",
  "09-20"
 ],
 "2079": [
  "02-02",
  "05-08",
  "09-10"
 ],
 "2080": [
  "01-22",
  "05-26",
  "09-28"
 ],
 "2081": [
  "02-09",
  "05-16",
  "09-17"
 ],
 "2082": [
  "01-29",
  "05-05",
  "10-06"
 ],
 "2083": [
  "02-17",
  "05-24",
  "09-26"
 ],
 "2084": [
  "02-06",
  "05-12",
  "09-14"
 ],
 "2085": [
  "01-26",
  "05-01",
  "10-03"
 ],
 "2086": [
  "02-14",
  "05-20",
  "09-22"
 ],
 "2087": [
  "02-03",
  "05-10",
  "09-11"
 ],
 "2088": [
  "01-24",
  "04-28",
  "09-29"
 ],
 "2089": [
  "02-11",
  "05-17",
  "09-19"
 ],
 "2090": [
  "01-30",
  "05-07",
  "09-08"
 ],
 "2091": [
  "02-18",
  "05-25",
  "09-27"
 ],
 "2092": [
  "02-08",
  "05-13",
  "09-16"
 ],
 "2093": [
  "01-27",
  "05-03",
  "10-05"
 ],
 "2094": [
  "02-15",
  "05-21",
  "09-24"
 ],
 "2095": [
  "02-05",
  "05-11",
  "09-13"
 ],
 "2096": [
  "01-25",
  "04-30",
  "10-01"
 ],
 "2097": [
  "02-12",
  "05-19",
  "09-20"
 ],
 "2098": [
  "02-01",
  "05-08",
  "09-10"
 ],
 "2099": [
  "01-21",
  "05-27",
  "09-29"
 ],
 "2100": [
  "02-09",
  "05-16",
  "09-18"
 ]
};
const calendars = new Map();
function koreanHolidays(year) {
  if (calendars.has(year)) return calendars.get(year);
  const result = {...fixedHolidays};
  if (year < 2026) {
    delete result['05-01'];
    delete result['07-17'];
  }
  const substitutes = new Set();
  const shift = (day,n) => new Date(Date.parse(year+'-'+day+'T00:00:00Z')+n*86400000).toISOString().slice(5,10);
  const weekday = day => new Date(year+'-'+day+'T00:00:00Z').getUTCDay();
  function add(day,name) {
    if (result[day]) {
      result[day] += ' · '+name;
      if (weekday(day) % 6) substitutes.add(day);
    } else result[day] = name;
  }
  if (lunarDates[year]) {
    const [newYear,buddha,harvest] = lunarDates[year];
    add(buddha,'부처님오신날');
    for (const [day,name] of [[newYear,'설날'],[harvest,'추석']]) {
      for (const offset of [-1,0,1]) {
        const date = shift(day,offset);
        add(date,offset ? name+' 연휴' : name);
        if (year >= 2014 && weekday(date) === 0) substitutes.add(date);
      }
    }
    if (year >= 2023 && weekday(buddha)%6 === 0) substitutes.add(buddha);
  }
  for (const day of Object.keys(fixedHolidays)) {
    if (!result[day] || ['01-01','06-06'].includes(day)) continue;
    const start = day === '05-05' ? 2014 : day === '12-25' ? 2023 : day === '03-01' ? 2022 : 2021;
    if (year >= start && weekday(day)%6 === 0) substitutes.add(day);
  }
  if (year === 2026) result['06-03'] = '지방선거';
  for (const day of [...substitutes].sort()) {
    let next = shift(day,1);
    while (result[next] || weekday(next)%6 === 0) next = shift(next,1);
    result[next] = '대체공휴일';
  }
  calendars.set(year,result);
  return result;
}
