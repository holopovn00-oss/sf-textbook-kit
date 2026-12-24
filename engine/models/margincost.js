var a=number("a",-100,500,2);var b=number("b",0,100,2);var c=number("c",0,999,0);
if(!isFinite(a+b+c))return bad;
var p=200000*b*c/36500,t=3000*a-p;
if(out==="x")return fmt((p),2);
if(out==="y")return fmt((t),2);
if(out==="z")return fmt((t/1000),2);
return bad;
