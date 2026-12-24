var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0.01,99999999,2);var d=number("d",1,366,0);
if(!isFinite(a+b+c+d))return bad;
var z=(a+b)/2,u=c/z;if(!z)u=NaN;
if(out==="x")return fmt((u),2);
if(out==="y")return fmt((d*z/c),2);
return bad;
