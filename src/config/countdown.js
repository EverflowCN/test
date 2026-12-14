// A planning estimate, not an announced examination date. Beijing time.
export const DEFAULT_EXAM_DATE='2027-12-25';
export function examTimestamp(date){
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
 const [y,m,d]=date.split('-').map(Number);
 if(y<2020||y>2100)return null;
 const t=Date.UTC(y,m-1,d,0,30);
 const check=new Date(t);
 return check.getUTCFullYear()===y&&check.getUTCMonth()===m-1&&check.getUTCDate()===d?t:null;
}
export function countdown(date,now=Date.now()){
 const target=examTimestamp(date)??examTimestamp(DEFAULT_EXAM_DATE);
 const seconds=Math.max(0,Math.ceil((target-now)/1000));
 return {days:Math.floor(seconds/86400),hours:Math.floor(seconds/3600)%24,minutes:Math.floor(seconds/60)%60,seconds:seconds%60,remaining:seconds,ended:seconds===0};
}
