var a=number("a",-1000000,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0.01,1000,2);
if(!isFinite(a+b+c))return bad;
var t=a/b,v=b*c;if(!b)t=NaN;
if(out==="x")return fmt((t),2);
if(out==="y")return fmt((v),2);
if(out==="z")return fmt((a-v),2);
return bad;
