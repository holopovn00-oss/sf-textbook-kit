var a=number("a",1,99999999,2);var b=number("b",0,100,2);var c=number("c",1,366,0);
if(!isFinite(a+b+c))return bad;
var f=Math.pow(1+b/(100*c),c);
if(out==="x")return fmt((b/c),3);
if(out==="y")return fmt((100*(f-1)),3);
if(out==="z")return fmt((a*f),2);
return bad;
