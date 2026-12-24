var a=number("a",0.01,1000000,2);var b=number("b",-90,100,3);var c=number("c",-90,100,3);
if(!isFinite(a+b+c))return bad;
var u=1+b/100,v=1+c/100;
if(out==="x")return fmt((a*u),2);
if(out==="y")return fmt((a*v*v),2);
if(out==="z")return fmt((100*(v*v/u-1)),3);
return bad;
