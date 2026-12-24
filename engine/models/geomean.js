var a=number("a",0.01,99999999,2);var b=number("b",0,99999999,2);var c=number("c",1,100,0);
if(!isFinite(a+b+c))return bad;
var g=b/a;
if(out==="x")return fmt((100*(g-1)),3);
if(out==="y")return fmt((100*(Math.pow(g,1/c)-1)),3);
if(out==="z")return fmt((100*(g-1)/c),3);
return bad;
