var a=number("a",0.01,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,100,2);var d=number("d",0,99999999,2);
if(!isFinite(a+b+c+d))return bad;
var s=Math.max(0,b*(100-c)/100-d),v=Math.min(s,a);
if(out==="x")return fmt((s),2);
if(out==="y")return fmt((v),2);
if(out==="z")return fmt((a-v),2);
if(out==="u")return fmt((v*100/a),2);
if(out==="v")return fmt((a+d),2);
return bad;
