var a=number("a",1,100000000,2);var b=number("b",0,100,2);var c=number("c",0,99999999,2);
if(!isFinite(a+b+c))return bad;
var m=a*b/100;
if(out==="x")return fmt((m),2);
if(out==="y")return fmt((Math.max(0,c-m)),2);
if(out==="z")return fmt((Math.max(0,m-c)),2);
return bad;
