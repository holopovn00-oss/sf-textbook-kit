var a=number("a",1,999999,2);var b=number("b",0,20,2);var c=number("c",1,40,0);
if(!isFinite(a+b+c))return bad;
var f=1+b/100,q=a*c;if(b>0)q=a*(Math.pow(f,c)-1)*100/b;
if(out==="x")return fmt((a*c),2);
if(out==="y")return fmt((q),2);
if(out==="z")return fmt((q*f),2);
return bad;
