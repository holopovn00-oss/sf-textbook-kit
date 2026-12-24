var a=number("a",0.01,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",0,99999999,2);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((100*c/b),2);
if(out==="y")return fmt((100*c/a),2);
if(out==="z")return fmt((100*((b+c)/a-1)),2);
return bad;
