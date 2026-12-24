var a=number("a",0,1000000,0);var b=number("b",3,12,0);var c=number("c",0,99999999,0);
if(!isFinite(a+b+c))return bad;
var va=b*Math.round(13*Math.min(400000,a)/100),vb=Math.round((15*c-2*Math.min(2400000,c))/100);
if(out==="x")return fmt((va),0);
if(out==="y")return fmt((vb),0);
if(out==="z")return fmt((va-vb),0);
return bad;
