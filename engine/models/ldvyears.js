var a=number("a",0,999,2);var b=number("b",0,999,2);var c=number("c",0,1998,2);
if(!isFinite(a+b+c))return bad;
if(a+b<=0||c>a+b)return bad;var k=(4*a+6*b)/(a+b),ld=Math.min(c,k*3);
if(out==="x")return fmt((k),3);
if(out==="y")return fmt((ld),3);
if(out==="z")return fmt((c-ld),3);
return bad;
