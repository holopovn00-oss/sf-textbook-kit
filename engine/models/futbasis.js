var a=number("a",0.01,99999999,2);var b=number("b",-50,150,2);var c=number("c",1,730,0);var d=number("d",0,99999999,2);
if(!isFinite(a+b+c+d))return bad;
var k=a*b*c/36500-d;
if(out==="x")return fmt((a+k),2);
if(out==="y")return fmt((k),2);
return bad;
