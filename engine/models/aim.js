var a=number("a",1,99999999,2);var b=number("b",-99,100,2);var c=number("c",-90,100,2);
if(!isFinite(a+b+c))return bad;
var h=(1+b/100)*(1+c/100);
if(out==="x")return fmt((100*(h-1)),3);
if(out==="y")return fmt((a*h),2);
if(out==="z")return fmt((a*(1+b/100)),2);
return bad;
