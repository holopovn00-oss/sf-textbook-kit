var a=number("a",-99999999,99999999,2);var b=number("b",0,100,2);var c=number("c",1,50,0);
if(!isFinite(a+b+c))return bad;
var m=c;if(b!==0)m=(1-Math.pow(1+b/100,-c))*100/b;
if(out==="x")return fmt((m),3);
if(out==="y")return fmt((a/m),2);
if(out==="z")return fmt((a*c/m),2);
return bad;
