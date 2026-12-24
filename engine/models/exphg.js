var a=number("a",0.01,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0.01,99999999,2);var d=number("d",0.01,99999999,2);var e=number("e",0.01,99999999,2);
if(!isFinite(a+b+c+d+e))return bad;
var h=b*(c-e);
if(out==="x")return fmt((a*d),2);
if(out==="y")return fmt((h),2);
if(out==="z")return fmt((a*d+h),2);
if(out==="u")return fmt((d+h/a),2);
return bad;
