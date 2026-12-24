var a=number("a",0.01,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",1,999999,0);var d=number("d",0,99999999,2);
if(!isFinite(a+b+c+d))return bad;
;
if(out==="x")return fmt((b*c),2);
if(out==="y")return fmt((b*c+d),2);
if(out==="z")return fmt((b+d/c),2);
if(out==="u")return fmt((Math.max(0,b-a)),2);
if(out==="v")return fmt((Math.max(a-b,0)),2);
return bad;
