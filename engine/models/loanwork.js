var a=number("a",0.01,99999999,2);var b=number("b",0,100,2);var c=number("c",1,12,0);var d=number("d",0,12,0);var e=number("e",0,12,0);var f=number("f",0,99999999,2);
if(!isFinite(a+b+c+d+e+f))return bad;
if(d>c||e>d)return bad;var p=a*b/1200,s=p*(d-e);if(f>s+0.000001)return bad;
if(out==="x")return fmt((p*c),2);
if(out==="y")return fmt((Math.max(0,s-f)),2);
if(out==="z")return fmt((p*(c-d+e)),2);
return bad;
