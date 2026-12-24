var a=number("a",0,100,2);var b=number("b",-99.99,250,2);var c=number("c",0,250,2);var d=number("d",0,99.99,2);
if(!isFinite(a+b+c+d))return bad;
var w=a/100,ee=(1-w)*b,dd=c*w,s=dd*d/100;
if(out==="x")return fmt((ee),2);
if(out==="y")return fmt((dd-s),2);
if(out==="z")return fmt((ee+dd),2);
if(out==="u")return fmt((s),2);
if(out==="v")return fmt((ee+dd-s),2);
return bad;
