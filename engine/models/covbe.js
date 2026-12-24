var a=number("a",0,500,2);var b=number("b",0.01,500,2);var c=number("c",-1,1,3);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((a*b*c),2);
if(out==="y")return fmt((b*b),2);
if(out==="z")return fmt((a/b*c),3);
return bad;
