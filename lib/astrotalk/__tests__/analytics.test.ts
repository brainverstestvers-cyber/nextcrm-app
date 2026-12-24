import { change, departmentAnalysis, exampleReport, orderSummary } from "../analytics";
import type { Work } from "../desks";

test("paid sales use only the selected period, count baskets once and leave missing costs blank",()=>{
  const totals=orderSummary({today:"2026-12-24",goal:null,daily:[
    {day:"2026-12-17",sales:80,paid:1,orders:1,cancelled:0},
    {day:"2026-12-18",sales:200,paid:1,orders:2,cancelled:1},
    {day:"2026-12-24",sales:100,paid:1,orders:2,cancelled:0},
  ],products:[
    {name:"A",sku:"A",id:"a",units:2,cost:75,previous:80,sales:200,cancelled:1},
    {name:"B",sku:"B",id:"b",units:1,cost:null,previous:0,sales:100,cancelled:0}
  ]},7);
  expect(totals).toMatchObject({sales:300,previous:80,paid:2,average:150,cancellations:25});
  expect(totals.products[0]).toMatchObject({margin:25,delta:120});
  expect(totals.products[1].margin).toBeNull();
  expect(change(80,0)).toBe("New");
  expect(change(0,0)).toBe("—");
});

test("department reports split cohorts at IST midnight and keep older open work visible",()=>{
  const row=(createdAt:string,stage:number)=>({createdAt,details:{stage,category:"Chat",amount:120},
    dueAt:"2026-12-19",resolvedAt:stage>=3?"2026-12-23":null}) as Work;
  const stats=departmentAnalysis("support",[
    row("2026-12-17T18:29:59Z",0),row("2026-12-17T18:30:00Z",3),
    row("2026-12-18T20:30:00Z",4),row("2026-12-18T20:31:00Z",1),
  ],Date.parse("2026-12-24T00:00:00Z"),7);
  expect(stats.current).toMatchObject({count:3,rate:50,overdue:1,completed:1});
  expect(stats.previous.count).toBe(1);
  expect(stats.backlog).toBe(1);
});

test.each([7,30,90])("demo product sales reconcile with daily orders over %i days",days=>{
  const stats=orderSummary(exampleReport("2026-12-24",days),days);
  expect(stats.products.reduce((n,p)=>n+p.sales,0)).toBe(stats.sales);
});
