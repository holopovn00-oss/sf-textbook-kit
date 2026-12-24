var a=number("a",0.01,999999999,2);var b=number("b",0,100,3);var c=number("c",0,99999999,2);
if(!isFinite(a+b+c))return bad;
var s=a*b/100;
if(out==="x")return fmt((s),2);
if(out==="y")return fmt((Math.max(0,c-s)),2);
if(out==="z")return fmt((c/a*100),3);
return bad;
