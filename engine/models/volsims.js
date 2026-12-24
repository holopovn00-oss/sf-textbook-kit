var a=number("a",-100,500,2);var b=number("b",-100,500,2);var c=number("c",-100,500,2);var d=number("d",-100,500,2);var e=number("e",-100,500,2);var f=number("f",-100,500,2);
if(!isFinite(a+b+c+d+e+f))return bad;
var h=(a-b)*(d-e)+(a-c)*(d-f)+(b-c)*(e-f),u=(a-b)*(a-b)+(a-c)*(a-c)+(b-c)*(b-c),v=(d-e)*(d-e)+(d-f)*(d-f)+(e-f)*(e-f),t=Math.sqrt(u*v);
if(out==="x")return fmt((h/6),2);
if(out==="y")return fmt((t/6),2);
if(out==="z")return fmt((h/t),3);
return bad;
