var a=number("a",1,1000000,2);var b=number("b",0.01,500,2);var c=number("c",0.01,500,2);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((a*b),2);
if(out==="y")return fmt((a*c),2);
if(out==="z")return fmt((a*(c-b)),2);
return bad;
