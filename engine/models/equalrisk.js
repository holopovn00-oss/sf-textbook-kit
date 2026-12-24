var a=number("a",1,10000,0);
if(!isFinite(a))return bad;
if(out==="x")return fmt((30*Math.sqrt(.3+.7/a)),2);
if(out==="y")return fmt((100/Math.sqrt(a)),2);
return bad;
