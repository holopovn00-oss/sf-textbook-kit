var a=number("a",0.01,99999999,2);var b=number("b",-100,999,2);var c=number("c",-90,999,2);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((a*(1+b/100)),2);
if(out==="y")return fmt((a*(100+b)/(100+c)),2);
if(out==="z")return fmt((100*((100+b)/(100+c)-1)),3);
return bad;
