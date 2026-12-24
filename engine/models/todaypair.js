var a=number("a",-9999999,9999999,2);var b=number("b",-9999999,9999999,2);var c=number("c",-90,100,2);
if(!isFinite(a+b+c))return bad;
var t=1+c/100,x=a/t,y=b/(t*t);
if(out==="x")return fmt((x),2);
if(out==="y")return fmt((y),2);
if(out==="z")return fmt((x+y),2);
return bad;
