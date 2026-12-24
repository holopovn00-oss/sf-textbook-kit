var a=number("a",-80,100,2);var b=number("b",1,30,0);var c=number("c",0,10,2);var d=number("d",0,10,2);
if(!isFinite(a+b+c+d))return bad;
var g=1+a/100;
if(out==="x")return fmt((1000000*Math.pow(g*(1-c/100),b)),2);
if(out==="y")return fmt((1000000*Math.pow(g*(1-d/100),b)),2);
return bad;
