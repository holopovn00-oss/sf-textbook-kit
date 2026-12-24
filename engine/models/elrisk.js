var a=number("a",0.01,99999999,2);var b=number("b",0,100,2);var c=number("c",0,100,2);
if(!isFinite(a+b+c))return bad;
var w=a*(1-c/100);
if(out==="x")return fmt((w),2);
if(out==="y")return fmt((b*w/100),2);
if(out==="z")return fmt((b*(1-c/100)),2);
return bad;
