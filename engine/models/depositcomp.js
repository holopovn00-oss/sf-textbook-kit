var a=number("a",0.01,99999999,2);var b=number("b",0,100,2);var c=number("c",0,100,2);var d=number("d",0,99999999,2);
if(!isFinite(a+b+c+d))return bad;
var i=a*b/100,j=a*c/100;
if(out==="x")return fmt((i-Math.round(0.13*Math.max(i-d,0)+1e-9)),2);
if(out==="y")return fmt((j-Math.round(0.13*j+1e-9)),2);
return bad;
