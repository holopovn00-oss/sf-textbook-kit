var a=number("a",0,100,2);var b=number("b",1,30,0);var c=number("c",0.01,100,2);
if(!isFinite(a+b+c))return bad;
var t=1000000/Math.pow(1+a/100,b);
if(out==="x")return fmt((t),2);
if(out==="y")return fmt((1000000-t),2);
if(out==="z")return fmt(((1000000-t)/c/100),2);
return bad;
