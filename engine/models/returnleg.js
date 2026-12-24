var a=number("a",0.01,99999999,2);var b=number("b",-100,999,2);var c=number("c",0,100,2);var d=number("d",-10,100,2);
if(!isFinite(a+b+c+d))return bad;
if(out==="x")return fmt((b+c-d),2);
if(out==="y")return fmt((a*(b+c-d)*10),2);
return bad;
