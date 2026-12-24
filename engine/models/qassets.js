var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,99999999,2);var d=number("d",0,99999999,2);
if(!isFinite(a+b+c+d))return bad;
var sum=a+b+c+d;
if(out==="x")return fmt((sum),2);
if(out==="y")return fmt((Math.max(24-sum,0)),2);
if(out==="z")return fmt((Math.max(12-sum,0)),2);
if(out==="u")return fmt((Math.max(sum-24,0)),2);
if(out==="v")return fmt((Math.max(sum-12,0)),2);
return bad;
