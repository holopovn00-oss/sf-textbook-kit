var a=number("a",0.01,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",0.01,99,2);
if(!isFinite(a+b+c))return bad;
if(b<a)return bad;
if(out==="x")return fmt((a*(1-c/100)),2);
if(out==="y")return fmt((b*(1-c/100)),2);
if(out==="z")return fmt((b*(1-c/100)-a),2);
return bad;
