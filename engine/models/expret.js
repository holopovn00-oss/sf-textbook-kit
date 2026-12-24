var a=number("a",0,100,2);var b=number("b",-100,500,2);var c=number("c",-100,500,2);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((a*b/100),2);
if(out==="y")return fmt(((100-a)*c/100),2);
if(out==="z")return fmt((c+(b-c)*a/100),2);
return bad;
