/* Excel Lab: the 3D opening and the quiz. The practice Excel window is in excel.js. */
{const {$}=NL2;
/* 15 blocks: sales for five regions and three kinds of product, from the practice data. Heights are to scale. */
const R=['Central','Northern','Southern','East Malaysia','East Coast'],V=[[51.7,22.2,169.8],[38.3,8.8,130.5],[25.5,11.9,80.6],[36.1,6.6,64.1],[4.6,5.1,66.7]],COL=['#4f9d78','#e08a35','#3f78b5'],T=['Furniture','Office supplies','Technology'],k=.024;
NL_SCENES.vizexcel={title:'From rows to a dashboard',shape:'box',n:15,
 states:[['Rows','Sales arrive as a long list, in the order they happened. The answer is in there, but you can’t see it.'],['PivotTable','Drag Region and Category in, and every sale lands in its own cell. Height is the total.'],['PivotChart','Stack the cells of each region. Now you can compare five totals at a glance: Central leads.'],['Slicer','Press East Malaysia on the slicer. Everything else steps back, and the chart shows one region.']],
 at(i,s){const r=i/3|0,c=i%3,h=V[r][c]*k,q=[3,9,14,0,6,11,7,1,12,4,13,8,10,2,5][i];
  if(s===0)return{p:[0,0,(q-7)*.56],s:[8.5,.3,.44],c:COL[c]};
  if(s===1)return{p:[(r-2)*2.15,0,[0,1.9,-1.9][c]],s:[1.7,Math.max(.12,h),1.5],c:COL[c],l:r===(c===2?0:4)?T[c]:''};
  const y=V[r].slice(0,c).reduce((a,b)=>a+b,0)*k,on=s===2||r===3;return{p:[(r-2)*2.15,y,0],s:[1.6,h,1.6],c:on?COL[c]:'neutral',o:on?1:.45,l:c===2&&on?R[r]:''}}};
LAB.page({id:'excel',kinds:['sheet','chart','pivot','chart','sheet','pivot','chart']});
NL2.stage('#open','vizexcel');
NL2.quiz('#q1',[
 {q:'“Which of our 13 states sold the most?”',a:['Clustered bar','Pie','Line'],ok:0,why:'Thirteen long names read easily down the side, and sorted bars show the winner.',no:{1:'Thirteen slices are too many to compare.',2:'States have no order in time, so a line would mean nothing.'}},
 {q:'“How have sales moved over the last 24 months?”',a:['Clustered bar','Line','Treemap'],ok:1,why:'Time goes from left to right, and a line shows the shape of the change.',no:{0:'Months down the side make the reader turn time on its head.',2:'A treemap has no direction, so time gets lost.'}},
 {q:'“Do bigger discounts leave us with less profit?”',a:['Stacked column','Histogram','Scatter'],ok:2,why:'Two numbers for each order: a scatter plot shows how one moves with the other.',no:{0:'That shows totals and their parts.',1:'A histogram shows only one number at a time.'}},
 {q:'“What does a typical order look like? Are there a few huge ones?”',a:['Histogram','Column of totals','Radar'],ok:0,why:'A histogram counts the orders in each size group, so the long tail becomes visible.',no:{1:'A total hides how the orders are spread.',2:'A radar compares a few items on a few measures.'}},
 {q:'“We started the year with RM 40,000. What added to it and what took away?”',a:['Waterfall','Area','Funnel'],ok:0,why:'Each step starts where the last one ended, from the opening value to the closing one.',no:{1:'An area shows a level over time, not the single steps.',2:'A funnel only ever gets smaller.'}},
 {q:'“Show each region’s total, and how much of it is Technology.”',a:['Scatter','Stacked column','Box and whisker'],ok:1,why:'The full height gives the total and the coloured part gives Technology’s share of it.',no:{0:'Region is a label, not a number.',2:'That shows spread, not totals.'}}]);
}
