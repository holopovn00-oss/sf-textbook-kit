var a=number("a",0,100,2);var b=number("b",0,100,2);var c=number("c",0,100,2);
if(!isFinite(a+b+c))return bad;
if(a+b>100)return bad;
if(out==="x")return fmt((Math.min(a,c)),2);
if(out==="y")return fmt((Math.min(b,Math.max(0,c-a))),2);
if(out==="z")return fmt((Math.max(c-a-b,0)),2);
return bad;
