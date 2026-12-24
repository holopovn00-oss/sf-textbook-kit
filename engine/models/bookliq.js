var a=number("a",1,100,0);var b=number("b",0,100,0);var c=number("c",0.01,99.99,2);
if(!isFinite(a+b+c))return bad;
var v=Math.min(a,b)*100+Math.max(0,a-b)*c;
if(out==="x")return fmt((v),2);
if(out==="y")return fmt((v/a),2);
if(out==="z")return fmt((100*a-v),2);
return bad;
