// Camera sheet. Cut points are expressed in 30 Hz editorial frames. The 144 bpm score uses exactly 50 frames per bar.
export const bosses={lawn:'bossdeluxe',jam:'marzipan',shop:'checkout',coast:'breaker',dusk:'solstice',storm:'monsoon'};
export const duration=2500;
const rows=[
  [0,'dew','第一滴露水','dawn','p','',.44,144],
  [88,'pilot','后视镜','lawn','p','',.56,92],
  [125,'rev','松开离合','lawn','p','',.46,80],
  [163,'run','车尾花园','lawn','p','sea',.52,68],
  [225,'notice','后方有动静','lawn','p','sea',.43,92],
  [263,'swarm','从第三个街口追来','lawn','','sea',.48,84],
  [325,'dive','冲下街角','lawn','','sea',.44,72],
  [387,'volley','三连发','lawn','p','sea',.39,70],
  [463,'skate','擦肩','lawn','','sea',.44,90],
  [500,'bristles','钢刷','lawn','b','flank',.36,70],
  [538,'captain','扫街队长','lawn','b','flank',.46,56],
  [600,'return','长弓回击','lawn','pb','flank',.413,64],
  [663,'crash','街道大扫除','lawn','b','flank',.435,58],
  [750,'kettle','果酱厂长','jam','b','flank',.46,56],
  [813,'strawberry','果酱瀑布','jam','pb','flank',.481,62],
  [900,'boost','大篮子广场','shop','b','flank',.422,58],
  [950,'chase','收银飞车','shop','pb','flank',.414,58],
  [1000,'swell','造浪经理','coast','b','flank',.441,56],
  [1062,'surf','人工海啸','coast','pb','flank',.432,64],
  [1150,'fiesta','金盏花游行','dusk','b','flank',.513,54],
  [1225,'brass','花车领队','dusk','b','flank',.46,58],
  [1275,'bow','反拍','dusk','pb','flank',.455,56],
  [1350,'salute','谢幕再来一遍','dusk','b','flank',.49,64],
  [1400,'brake','转入雨夜','storm','p','',.491,76],
  [1450,'valve','阀门','storm','b','',.41,94],
  [1500,'thunder','水塔值班长','storm','b','storm',.48,62],
  [1600,'pressure','升压','storm','b','storm',.446,72],
  [1650,'flood','双管齐发','storm','pb','storm',.397,58],
  [1700,'frost','冰晶生长','storm','pb','storm',.48,72],
  [1750,'clash','破浪冰墙','storm','pb','storm',.412,60],
  [1830,'splinter','破冰','storm','pb','storm',.447,64],
  [1887,'charge','最后一滴','storm','p','',.42,88],
  [1950,'draw','满弓','storm','pb','storm',.378,68],
  [1988,'needle','穿过洪流','storm','pb','storm',.353,72],
  [2040,'crown','击中花冠','storm','b','storm',.407,62],
  [2088,'bloom','给全镇浇水','storm','b','storm',.48,68],
  [2175,'wish','雨后的第一朵花','dawn','','friend',.5,82],
  [2263,'home','雨过天晴','dawn','p','',.466,72],
  [2338,'gift','种子发芽','dawn','p','',.44,140],
  [2390,'title','TAILGATE GARDEN · THE LAST DROP','dawn','p','',.551,80]
];
export const cuts=rows.map(([start,id,name,area,actors,pack,shutter,samples],i)=>{
 const end=rows[i+1]?.[0]||duration;
 return {i,start,id,name,area,actors,pack,shutter,samples,end,length:end-start,secs:(end-start)/30}
});
export const byId=Object.fromEntries(cuts.map(o=>[o.id,o]));
// Publicity photographs are not editorial frames.
byId.cover={i:40,id:'cover',name:'Key art',start:0,area:'storm',actors:'pb',pack:'storm',shutter:.387,samples:92,end:99,length:99,secs:3.3};
export const byFrame=f=>cuts.find(s=>s.start<=f&&f<s.end);
export const track=['dew pilot rev run notice','swarm dive volley skate','bristles captain return crash','kettle strawberry','boost chase','swell surf','fiesta brass bow salute','brake valve thunder pressure','flood frost clash splinter','charge draw needle crown bloom','wish home gift title'].map(x=>x.split(' '));
