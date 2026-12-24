var a=number("a",0.01,99999999,2);var b=number("b",0,99.99,2);var c=number("c",-100,100,2);var d=number("d",1,365,0);
if(!isFinite(a+b+c+d))return bad;
var u=a*(1-b/100);
if(out==="x")return fmt((u),2);
if(out==="y")return fmt((u*(1+c*d/36500)),2);
return bad;
