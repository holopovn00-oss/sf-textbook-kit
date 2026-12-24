var a=number("a",0.01,99999999,2);var b=number("b",0,500,2);var c=number("c",0,100,2);var d=number("d",0,100,2);
if(!isFinite(a+b+c+d))return bad;
var t=a*b/100;if(b>=c)t=a*(1+d/100);
if(out==="x")return fmt((t),2);
if(out==="y")return fmt((a*b/100),2);
return bad;
