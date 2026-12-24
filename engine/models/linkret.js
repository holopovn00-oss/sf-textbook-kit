var a=number("a",1,99999999,2);var b=number("b",-100,999,2);var c=number("c",-100,999,2);
if(!isFinite(a+b+c))return bad;
var g=(1+b/100)*(1+c/100);
if(out==="x")return fmt((a*g),2);
if(out==="y")return fmt((100*(g-1)),3);
if(out==="z")return fmt((100*(Math.sqrt(g)-1)),3);
return bad;
