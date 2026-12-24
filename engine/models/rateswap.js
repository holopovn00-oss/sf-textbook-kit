var a=number("a",0.01,99999,2);var b=number("b",-10,100,2);var c=number("c",-10,100,2);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((a*b*10000),2);
if(out==="y")return fmt((a*c*10000),2);
if(out==="z")return fmt((a*(c-b)*10000),2);
return bad;
