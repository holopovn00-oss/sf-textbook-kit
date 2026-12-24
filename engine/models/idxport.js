var a=number("a",0.01,99999999,2);var b=number("b",0,100,2);var c=number("c",-100,1000,2);var d=number("d",-100,1000,2);
if(!isFinite(a+b+c+d))return bad;
var p=d+(c-d)*b/100;
if(out==="x")return fmt((p),2);
if(out==="y")return fmt((a*(1+p/100)),2);
return bad;
