var a=number("a",0.01,99999999,2);var b=number("b",0,99999999,2);var c=number("c",-100,1000,2);var d=number("d",0,99999999,2);
if(!isFinite(a+b+c+d))return bad;
var p=a+b,t=p*(1+c/100);
if(out==="x")return fmt((p),2);
if(out==="y")return fmt((p/a),2);
if(out==="z")return fmt((t),2);
if(out==="u")return fmt((t-b-d),2);
if(out==="v")return fmt(((p*c-100*d)/a),2);
return bad;
