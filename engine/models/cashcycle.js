var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,99999999,2);var d=number("d",0.01,99999999,2);var e=number("e",0.01,99999999,2);var f=number("f",0.01,99999999,2);var g=number("g",1,366,0);
if(!isFinite(a+b+c+d+e+f+g))return bad;
var h=g*a/d,i=g*b/e,j=g*c/f;
if(out==="x")return fmt((h),2);
if(out==="y")return fmt((i),2);
if(out==="z")return fmt((j),2);
if(out==="u")return fmt((h+i),2);
if(out==="v")return fmt((h+i-j),2);
return bad;
