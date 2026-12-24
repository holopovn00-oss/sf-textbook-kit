var a=number("a",1,99999999,0);var b=number("b",1,99999999,0);var c=number("c",0.01,100,2);
if(!isFinite(a+b+c))return bad;
var cap=Math.floor(b*Math.round(c*100)/10000);if(cap<1)return bad;var n=Math.ceil(a/cap);
if(out==="x")return fmt((cap),0);
if(out==="y")return fmt((n),0);
if(out==="z")return fmt((a-cap*(n-1)),0);
return bad;
