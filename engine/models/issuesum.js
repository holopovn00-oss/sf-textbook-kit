var a=number("a",1,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,99999999,2);
if(!isFinite(a+b+c))return bad;
if(b>a)return bad;
if(out==="x")return fmt((a-b),2);
if(out==="y")return fmt((Math.max(b+c-a,0)),2);
if(out==="z")return fmt((Math.max(a-b-c,0)),2);
return bad;
