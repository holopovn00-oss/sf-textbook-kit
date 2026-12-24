var a=number("a",0,10000,2);var b=number("b",0,10000,2);var c=number("c",0,10000,2);
if(!isFinite(a+b+c))return bad;
var r=Math.max(600-a+b,0);
if(out==="x")return fmt((r),2);
if(out==="y")return fmt((Math.max(c-r,0)),2);
if(out==="z")return fmt((Math.max(r-c,0)),2);
return bad;
