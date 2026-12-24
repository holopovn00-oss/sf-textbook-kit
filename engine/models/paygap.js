var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,100,2);var d=number("d",0,99999999,2);
if(!isFinite(a+b+c+d))return bad;
var total=a+b*(1-c/100);
if(out==="x")return fmt((total),2);
if(out==="y")return fmt((Math.max(d-total,0)),2);
return bad;
