var a=number("a",0.01,99999999,2);var b=number("b",0,100,2);var c=number("c",-20,20,3);
if(!isFinite(a+b+c))return bad;
if(b*c>=100)return bad;
if(out==="x")return fmt((-b*c),2);
if(out==="y")return fmt((-a*b*c/100),2);
if(out==="z")return fmt((a*(1-b*c/100)),2);
return bad;
