export const normalizeEventRegion=value=>typeof value==="string"&&/^(?:[A-Z]{2}|GLOBAL|INTERNATIONAL)$/.test(value)?value==="UK"?"GB":value:"";
export function eventCountryOptions(countries=[],selected=""){
 const names=new Intl.DisplayNames(["en-GB"],{type:"region"});
 const codes=[...new Set((Array.isArray(countries)?countries:[]).map(x=>normalizeEventRegion(x?.code)).filter(x=>/^[A-Z]{2}$/.test(x)))];
 const options=codes.map(code=>[code,names.of(code)]).sort((a,b)=>a[1].localeCompare(b[1],"en-GB"));
 const current=normalizeEventRegion(selected);
 if(current&&!options.some(([v])=>v===current)&&current!=="GLOBAL")options.push([current,current==="INTERNATIONAL"?"Other countries":names.of(current)]);
 return [["","Worldwide"],...options,["GLOBAL","Global online"]];
}
