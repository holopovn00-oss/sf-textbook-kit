var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0.01,99999999,2);var d=number("d",0.01,99999999,2);
if(!isFinite(a+b+c+d))return bad;
if(out==="x")return fmt((a-b),2);
if(out==="y")return fmt(((a-b)*(d-c)),2);
return bad;
