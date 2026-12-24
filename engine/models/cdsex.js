var a=number("a",0.01,99999999,2);var b=number("b",0,9999,2);var c=number("c",0,99.99,2);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((a*b*100),2);
if(out==="y")return fmt((a*(100-c)*10000),2);
if(out==="z")return fmt((b/(100-c)),2);
return bad;
