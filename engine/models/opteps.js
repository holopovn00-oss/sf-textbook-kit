var a=number("a",-100000,100000,3);var b=number("b",0.001,100000,3);var c=number("c",0,100000,3);var d=number("d",0,100000,2);var e=number("e",0.01,100000,2);
if(!isFinite(a+b+c+d+e))return bad;
var add=0;if(a>0&&d<e)add=c*(e-d)/e;
if(out==="x")return fmt((a/b),3);
if(out==="y")return fmt((add),3);
if(out==="z")return fmt((b+add),3);
if(out==="u")return fmt((a/(b+add)),3);
return bad;
