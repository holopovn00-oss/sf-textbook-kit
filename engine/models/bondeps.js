var a=number("a",-100000,100000,3);var b=number("b",0.001,100000,3);var c=number("c",0,100000,2);var d=number("d",0,100,2);var e=number("e",0.001,100000,3);
if(!isFinite(a+b+c+d+e))return bad;
var corr=c*(100-d)/100,old=a/b,test=(a+corr)/(b+e);
if(out==="x")return fmt((old),3);
if(out==="y")return fmt((corr),2);
if(out==="z")return fmt((test),3);
if(out==="u")return fmt((Math.min(old,test)),3);
return bad;
