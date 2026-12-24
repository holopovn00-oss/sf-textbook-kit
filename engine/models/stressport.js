var a=number("a",0.01,99999999,2);var b=number("b",0,100,2);var c=number("c",-100,1000,2);var d=number("d",-100,1000,2);var e=number("e",0,100,2);var f=number("f",0,99999999,2);
if(!isFinite(a+b+c+d+e+f))return bad;
var p=d+b*(c-d)/100,t=a*(1+p/100)*(1-e/100)-f;
if(out==="x")return fmt((p),2);
if(out==="y")return fmt((t-a),2);
if(out==="z")return fmt((t),2);
return bad;
