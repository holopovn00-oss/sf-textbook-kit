var a=number("a",0.01,9999999,2);var b=number("b",0,100,2);var c=number("c",1,3660,0);
if(!isFinite(a+b+c))return bad;
var i=b*c/36500;
if(out==="x")return fmt((a*i),2);
if(out==="y")return fmt((a*(1+i)),2);
if(out==="z")return fmt((100*i),2);
return bad;
