var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,99999999,2);
if(!isFinite(a+b+c))return bad;
var sum=a+b+c;
if(out==="x")return fmt((sum),2);
if(out==="y")return fmt((Math.min(sum,30)),2);
if(out==="z")return fmt((Math.max(0,sum-30)),2);
return bad;
