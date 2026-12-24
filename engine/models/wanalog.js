var a=number("a",-20,20,3);var b=number("b",0,500,2);var c=number("c",0,500,2);var d=number("d",0,99.99,2);
if(!isFinite(a+b+c+d))return bad;
var t=(1-d/100),q=a/(1+b*t/100);
if(out==="x")return fmt((q),3);
if(out==="y")return fmt((q*(1+c*t/100)),3);
return bad;
