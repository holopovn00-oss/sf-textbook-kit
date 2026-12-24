var a=number("a",0.01,100000,2);var b=number("b",0,50,2);var c=number("c",1,30,0);var d=number("d",-100,500,2);
if(!isFinite(a+b+c+d))return bad;
var p=Math.pow(1+b/100,c),q=a*(1+d/100);
if(out==="x")return fmt((a*p),2);
if(out==="y")return fmt((q),2);
if(out==="z")return fmt((a*p-q),2);
if(out==="u")return fmt((a*(p-1)),2);
if(out==="v")return fmt((100*(p-1)),2);
return bad;
