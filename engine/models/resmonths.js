var a=number("a",0,99999999,2);var b=number("b",1,99999999,2);var c=number("c",1,120,0);
if(!isFinite(a+b+c))return bad;
var t=b*c;
if(out==="x")return fmt((a/b),2);
if(out==="y")return fmt((t),2);
if(out==="z")return fmt((Math.max(0,t-a)),2);
return bad;
