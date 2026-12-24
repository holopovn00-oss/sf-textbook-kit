var a=number("a",1,9999999,2);var b=number("b",-10,100,2);var c=number("c",0,30,0);
if(!isFinite(a+b+c))return bad;
var m=Math.pow(1+b/100,c),p=a/m;
if(out==="x")return fmt((p),2);
if(out==="y")return fmt((a-p),2);
if(out==="z")return fmt((p*m),2);
return bad;
