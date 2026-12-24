var a=number("a",0.01,99999999,2);var b=number("b",0,100,2);var c=number("c",0,100,2);
if(!isFinite(a+b+c))return bad;
var p=b*c/100;
if(out==="x")return fmt((a*p/100),2);
if(out==="y")return fmt((p),2);
if(out==="z")return fmt((a*(1-p/100)),2);
return bad;
