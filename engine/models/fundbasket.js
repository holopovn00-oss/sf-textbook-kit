var a=number("a",0,100,2);var b=number("b",0,100,2);var c=number("c",0,10,2);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((a*(1-b/100)),2);
if(out==="y")return fmt((a-c),2);
if(out==="z")return fmt((a*b/100-c),2);
return bad;
