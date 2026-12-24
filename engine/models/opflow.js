var a=number("a",-1000000,99999999,2);var b=number("b",0,99999999,2);var c=number("c",-1000000,99999999,2);var d=number("d",-1000000,99999999,2);var e=number("e",-1000000,99999999,2);var f=number("f",-1000000,99999999,2);
if(!isFinite(a+b+c+d+e+f))return bad;
var t=c+d-e-f,z=a+b-t;
if(out==="x")return fmt((t),2);
if(out==="y")return fmt((z),2);
if(out==="z")return fmt((z-a),2);
return bad;
