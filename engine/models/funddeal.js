var a=number("a",0.01,99999999,2);var b=number("b",0,1.5,2);var c=number("c",0,99999999,2);var d=number("d",0,3,2);
if(!isFinite(a+b+c+d))return bad;
var q=a/2000/(1+b/100);
if(out==="x")return fmt((q),3);
if(out==="y")return fmt((q*c*(1-d/100)),2);
return bad;
