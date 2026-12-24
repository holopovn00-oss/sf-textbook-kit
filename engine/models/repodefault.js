var a=number("a",0.01,99999999,2);var b=number("b",0,99999999,2);
if(!isFinite(a+b))return bad;
if(out==="x")return fmt((Math.max(a-b,0)),2);
return bad;
