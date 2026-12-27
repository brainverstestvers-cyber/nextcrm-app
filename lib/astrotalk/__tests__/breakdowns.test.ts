import { breakdownInput, dimensions, isoWeek, sampleBreakdown, upload, type Slice } from "../breakdowns";
import { exampleReport, orderSummary } from "../analytics";

const query:Slice={team:"store",dimension:"month",iso:"INR",from:"2026-11-25",to:"2026-12-24",filters:{}};
test("calendar weeks follow ISO at year boundaries",()=>{
  expect(isoWeek("2021-01-01")).toBe("2020-W53");
  expect(isoWeek("2021-01-04")).toBe("2021-W01");
});
test.each(dimensions)("sample sales reconcile by %s",dimension=>{
  const rows=sampleBreakdown({...query,dimension},query.to,30);
  expect(rows.reduce((n,r)=>n+r.sales,0)).toBe(orderSummary(exampleReport(query.to,30),30).sales);
});
test("city, area and product filters intersect",()=>{
  const byArea=sampleBreakdown({...query,dimension:"area",filters:{city:"Mumbai"}},query.to,30);
  expect(byArea.map(b=>b.key).sort()).toEqual(["Andheri","Bandra"]);
  const none=sampleBreakdown({...query,filters:{city:"Delhi",area:"Bandra"}},query.to,30);
  expect(none).toEqual([]);
  expect(breakdownInput.safeParse({...query,from:"2020-01-01"}).success).toBe(false);
});
test("optional dimensions reject inferred gender and duplicate orders",()=>{
  const sample={order_number:"ORDER1",city:"Mumbai",area:"Andheri",gender:"Woman",self_reported:"yes"};
  expect(upload.safeParse([sample]).success).toBe(true);
  expect(upload.safeParse([{...sample,self_reported:""}]).success).toBe(false);
  expect(upload.safeParse([sample,sample]).success).toBe(false);
});
