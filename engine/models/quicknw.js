var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,99999999,2);var d=number("d",0,99999999,2);var e=number("e",0.01,99999999,2);
if(!isFinite(a+b+c+d+e))return bad;
var x=a+b+c,y=x+d;
if(out==="x")return fmt((y),2);
if(out==="y")return fmt((y/e),2);
if(out==="z")return fmt((x/e),2);
if(out==="u")return fmt((y-e),2);
return bad;
