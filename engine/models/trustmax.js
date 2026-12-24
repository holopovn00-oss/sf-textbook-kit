var a=number("a",0.01,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",0,99999999,2);var d=number("d",0,100,2);
if(!isFinite(a+b+c+d))return bad;
if(b<a)return bad;var f1=d*Math.max(0,c-b)/100,f2=d*Math.max(0,c-a)/100;
if(out==="x")return fmt((f1),2);
if(out==="y")return fmt((f2),2);
if(out==="z")return fmt((f2-f1),2);
if(out==="u")return fmt((c-f1),2);
if(out==="v")return fmt((c-f2),2);
return bad;
