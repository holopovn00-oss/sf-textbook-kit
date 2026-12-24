var a=number("a",0,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",0.01,99999999,2);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((a-100),2);
if(out==="y")return fmt((Math.min(a,b)-97),2);
if(out==="z")return fmt((Math.max(a,c)-102),2);
return bad;
