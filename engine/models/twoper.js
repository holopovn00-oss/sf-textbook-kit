var a=number("a",1,99999999,2);var b=number("b",-99,100,2);var c=number("c",-99,100,2);var d=number("d",-999999,99999999,2);
if(!isFinite(a+b+c+d))return bad;
var t=1+b/100,z=1+c/100,u=(a*t+d)*z,w=(a*z+d)*t;if(a*t+d<=0||a*z+d<=0)return bad;
if(out==="x")return fmt((u),2);
if(out==="y")return fmt((u-a-d),2);
if(out==="z")return fmt((100*(t*z-1)),3);
if(out==="u")return fmt((w-a-d),2);
if(out==="v")return fmt((u-w),2);
return bad;
