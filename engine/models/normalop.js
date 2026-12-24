var a=number("a",-1000000,1000000,2);var b=number("b",0,1000000,2);var c=number("c",0,1000000,2);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((c-b),2);
if(out==="y")return fmt((a+c-b),2);
if(out==="z")return fmt(((a+c-b)/5),2);
return bad;
