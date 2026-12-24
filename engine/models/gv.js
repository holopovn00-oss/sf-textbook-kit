var a=number("a",1,999999,2);var b=number("b",0,100,2);var c=number("c",-100,30,2);var d=number("d",1,30,0);
if(!isFinite(a+b+c+d))return bad;
var f=1+b/100,t=1+c/100,p=a*d/f;if(b!==c)p=100*a*(1-Math.pow(t/f,d))/(b-c);
if(out==="x")return fmt((a*Math.pow(t,d-1)),2);
if(out==="y")return fmt((p),2);
return bad;
