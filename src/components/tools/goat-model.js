// MLA Going into Goats module 7, tools 7.10 and 7.11 (Sahlu et al.).
// Rows 91–100 ... 141–150 days. One, two, three kids: MJ ME then g MP, additional only.
const late = {
  2:[[.1,.3,.4,4.1,5.8,8.8],[.7,1.3,1.7,9.8,17.1,23.4],[1.2,2.1,2.8,14.6,25.6,35.1],[1.7,2.8,3.8,19.5,34.3,45.9],[2.1,3.4,4.6,24.2,41.8,55.7],[2.5,3.8,5.1,27.6,45.9,61.3]],
  3:[[.2,.4,.6,6.3,8.5,13.2],[1,1.9,2.6,14.8,25.6,35.1],[1.8,3.1,4.3,22.1,38.4,52.6],[2.5,4.2,5.6,29.3,51.6,68.7],[3.1,5.1,6.9,36.2,62.6,83.5],[3.7,5.7,7.6,41.4,68.7,91.8]],
  4:[[.2,.5,.8,8.2,11.6,17.6],[1.4,2.5,3.5,19.7,34.2,46.9],[2.4,4.1,5.7,29.3,51.2,69.9],[3.3,5.6,7.5,39.2,68.7,91.8],[4.2,6.9,9.2,48.3,83.5,111.5],[4.9,7.6,10.2,55.2,91.8,122.5]],
  5:[[.3,.6,1.1,10.2,14.3,21.8],[1.7,3.2,4.3,24.6,42.7,58.5],[3,5.2,7.1,36.6,64,87.8],[4.2,7,9.4,49,85.9,114.6],[5.2,8.6,11.4,60.3,104.4,139.3],[6.1,9.5,12.7,68.9,114.6,153]]
};

export function goatPlan(mode,v,rows) {
  const kid=mode===0, grow=mode===1||mode===2, milk=mode===3;
  const sum=f=>rows.reduce((t,r)=>t+f(r),0);
  const dry=r=>r.g*r.dm/100;
  const solids=sum(dry), liquid=kid?v.milk*v.solids*10:0;
  const dm=solids+liquid, cp=sum(r=>dry(r)*r.cp/100)+liquid*(v.mcp||0)/100;
  const expense=sum(r=>r.g*r.price/1000)+(kid?v.milk*v.rate:0);
  const adg=grow?1000*(v.target-v.bw)/v.days:kid?v.gain:0;
  const mature=grow&&v.age>18, type=v.type??0, intact=grow&&v.sex===0;
  const maintenance=(kid?485:grow&&!mature?[489,580,489][type]:462)
    *v.bw**.75/1000*(mature&&intact?1.15:1);
  const growth=adg*(kid?13.4:mature?28.5:[19.8,23.1,23.1][type])/1000;
  const growthMP=grow&&!mature?3.07*v.bw**.75+adg*(type===2?.404:.29):null;
  const lactating=milk||mode===4&&v.milk>0;
  const fcm=lactating?v.milk*(.411+.147*v.fat):0;
  const gest=mode===4?v.gest:milk?v.gest:0;
  const inc=gest>=91?late[v.birth][Math.floor((gest-91)/10)]:null;
  const gestME=inc?inc[v.litter-1]:0,gestMP=inc?inc[v.litter+2]:0;
  const me=maintenance+growth+5.224*fcm+gestME;
  const sold=lactating?v.milk-v.kids:0;
  const totalCost=expense*v.days+(v.buy||0)+(v.other||0);
  const ratio=v.p>0?v.ca/v.p:null;
  return {dm,solids,liquid,cp,expense,adg,maintenance,growth,growthMP,fcm,gestME,gestMP,me,sold,
    totalCost,ratio,profit:(v.sale||0)-totalCost,
    income:sold*(v.rate||0),milkMP:lactating?14.5*v.milk*v.protein:0,
    solidCP:solids?sum(r=>dry(r)*r.cp)/solids:null,
    solidTDN:solids&&rows.every(r=>r.g===0||r.tdn>0)?sum(r=>dry(r)*r.tdn)/solids:null,
    dmForEnergy:!kid&&v.density?me/v.density:null};
}
