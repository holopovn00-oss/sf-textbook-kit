var a=number("a",0.01,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",0,95,2);
if(!isFinite(a+b+c))return bad;
var w=a/(1-c/100);
if(out==="x")return fmt((100*(1-a/b)),2);
if(out==="y")return fmt((w),2);
if(out==="z")return fmt((Math.max(w-b,0)),2);
return bad;
