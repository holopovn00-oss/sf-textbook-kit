var a=number("a",-100,1000,2);var b=number("b",0,500,2);var c=number("c",0,500,2);
if(!isFinite(a+b+c))return bad;
var h=Math.max(a,0)*b/100,t=Math.min(h,c);
if(out==="x")return fmt((h),2);
if(out==="y")return fmt((t),2);
if(out==="z")return fmt((100000+1000*t),2);
return bad;
