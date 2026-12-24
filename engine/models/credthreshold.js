var a=number("a",0,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",0,9999,0);
if(!isFinite(a+b+c))return bad;
;
if(out==="x")return fmt((Math.max(b-a,0)),2);
if(out==="y")return fmt((Math.max(6-c,0)),0);
if(out==="z")return fmt((Number(a>=b&&c>5)),0);
return bad;
