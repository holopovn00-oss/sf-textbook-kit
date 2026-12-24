var a=number("a",0.01,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0.01,99999999,2);var d=number("d",0.01,99999999,2);
if(!isFinite(a+b+c+d))return bad;
if(out==="x")return fmt((b*d),2);
if(out==="y")return fmt((100*(b*d/(a*c)-1)),2);
return bad;
