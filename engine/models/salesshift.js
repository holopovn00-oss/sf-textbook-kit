var a=number("a",0.01,10000,2);var b=number("b",0,100000,2);var c=number("c",0,10000,2);var d=number("d",0,100000,2);
if(!isFinite(a+b+c+d))return bad;
if(out==="x")return fmt((a*b/1000),2);
if(out==="y")return fmt(((c-a)*b/1000),2);
if(out==="z")return fmt((c*(d-b)/1000),2);
if(out==="u")return fmt((c*d/1000),2);
if(out==="v")return fmt(((c*d-a*b)/1000),2);
return bad;
