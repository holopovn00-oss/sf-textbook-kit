var a=number("a",1,7,0);var b=number("b",1,6,0);
if(!isFinite(a+b))return bad;
var n=1;if(b==3)n=3;if(b==4||b==5)n=5;if(b==6)n=6;
if(out==="x")return fmt((Math.max(a,n)),0);
return bad;
