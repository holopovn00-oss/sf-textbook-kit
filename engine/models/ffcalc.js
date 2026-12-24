var a=number("a",-1000000,99999999,2);var b=number("b",0,100,2);var c=number("c",0,99999999,2);var d=number("d",0,99999999,2);var e=number("e",-1000000,99999999,2);var f=number("f",0,99999999,2);
if(!isFinite(a+b+c+d+e+f))return bad;
var n=a*(1-b/100),p=n+c-e-d,q=100*p/f;if(!f)q=NaN;
if(out==="x")return fmt((n),2);
if(out==="y")return fmt((p),2);
if(out==="z")return fmt((q),2);
return bad;
