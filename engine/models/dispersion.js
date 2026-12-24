var a=number("a",-100,1000,2);var b=number("b",-100,1000,2);var c=number("c",0,100,2);
if(!isFinite(a+b+c))return bad;
var p=c/100,u=(a-b)*(a-b)*p*(1-p);
if(out==="x")return fmt((a*p+b*(1-p)),2);
if(out==="y")return fmt((u),2);
if(out==="z")return fmt((Math.sqrt(u)),2);
return bad;
