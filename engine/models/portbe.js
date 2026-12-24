var a=number("a",0,100,2);var b=number("b",-5,5,3);var c=number("c",-5,5,3);var d=number("d",-10,100,2);var e=number("e",-30,100,2);var f=number("f",-100,500,2);
if(!isFinite(a+b+c+d+e+f))return bad;
var t=c+(b-c)*a/100,v=d+t*e;
if(out==="x")return fmt((t),3);
if(out==="y")return fmt((v),2);
if(out==="z")return fmt((f-v),2);
return bad;
