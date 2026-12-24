var a=number("a",0.01,99999,2);var b=number("b",0,100,2);var c=number("c",-99,100,2);
if(!isFinite(a+b+c))return bad;
var t=a*(1+c/100),g=b-c;if(g<=0)g=NaN;
if(out==="x")return fmt((t),2);
if(out==="y")return fmt((100*t/g),2);
if(out==="z")return fmt((g),2);
return bad;
