var a=number("a",0,100000,2);var b=number("b",0,100000,2);var c=number("c",1,20,0);
if(!isFinite(a+b+c))return bad;
var s=a*Math.min(10,c)+b*Math.max(0,c-10);
if(out==="x")return fmt((s),2);
if(out==="y")return fmt((20-c),0);
if(out==="z")return fmt((10*(a+b)-s),2);
return bad;
