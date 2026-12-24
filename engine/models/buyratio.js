var a=number("a",0.01,5000,2);var b=number("b",1,5000000,0);var c=number("c",0.01,100000,2);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((a/10),3);
if(out==="y")return fmt((b*c/1000000),3);
if(out==="z")return fmt((Math.min(100,a*10000000/b/c)),2);
return bad;
