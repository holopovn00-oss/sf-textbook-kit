var a=number("a",-1000000,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,99999999,2);var d=number("d",-1000000,99999999,2);var e=number("e",-1000000,99999999,2);
if(!isFinite(a+b+c+d+e))return bad;
var s=a+b-c-d,w=s+e,t=w*100/a;if(a<=0)t=NaN;
if(out==="x")return fmt((s),2);
if(out==="y")return fmt((e),2);
if(out==="z")return fmt((w),2);
if(out==="u")return fmt((t),2);
return bad;
