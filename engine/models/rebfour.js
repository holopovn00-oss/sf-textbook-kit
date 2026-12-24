var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,99999999,2);var d=number("d",0,99999999,2);var e=number("e",0,100,2);var f=number("f",0,100,2);var g=number("g",0,100,2);var h=number("h",0,100,2);
if(!isFinite(a+b+c+d+e+f+g+h))return bad;
var n=a+b+c+d,m=e+f+g+h;if(n<=0||m<=0)return bad;
if(out==="x")return fmt((n*e/m-a),2);
if(out==="y")return fmt((n*f/m-b),2);
if(out==="z")return fmt((n*g/m-c),2);
if(out==="u")return fmt((n*h/m-d),2);
return bad;
