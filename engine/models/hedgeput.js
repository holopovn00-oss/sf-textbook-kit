var a=number("a",0.01,99999999,2);var b=number("b",1,100,2);var c=number("c",0,100,2);var d=number("d",0,100,2);var e=number("e",-100,500,2);
if(!isFinite(a+b+c+d+e))return bad;
if(out==="x")return fmt((a*e/100),2);
if(out==="y")return fmt((-a*d/100),2);
if(out==="z")return fmt((a*(Math.max(e,b-100)-c)/100),2);
if(out==="u")return fmt((a*(100-b+c)/100),2);
return bad;
