var a=number("a",1,99999999,2);var b=number("b",-50,100,3);var c=number("c",-99999999,99999999,2);var d=number("d",-99999999,99999999,2);
if(!isFinite(a+b+c+d))return bad;
var m=1+b/100,v=-a+(c+d/m)/m;
if(out==="x")return fmt((v),2);
if(out==="y")return fmt((v*m*m/(m+1)),2);
return bad;
