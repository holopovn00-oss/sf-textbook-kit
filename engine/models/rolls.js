var a=number("a",1,9999999,2);var b=number("b",0,30,2);var c=number("c",0,30,0);
if(!isFinite(a+b+c))return bad;
var s=a*(1+b*c/100),t=a*Math.pow(1+b/100,c);
if(out==="x")return fmt((s),2);
if(out==="y")return fmt((t),2);
if(out==="z")return fmt((t-s),2);
return bad;
