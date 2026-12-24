var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,99999999,2);var d=number("d",1,366,0);
if(!isFinite(a+b+c+d))return bad;
var i=b-c;
if(out==="x")return fmt((a/d*i),2);
if(out==="y")return fmt((i),2);
return bad;
