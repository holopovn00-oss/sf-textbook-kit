var a=number("a",0,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",0,99999999,2);var d=number("d",0,99999999,2);
if(!isFinite(a+b+c+d))return bad;
if(out==="x")return fmt((Math.max(a-b,0)-c),2);
if(out==="y")return fmt((Math.max(b-a,0)-d),2);
return bad;
