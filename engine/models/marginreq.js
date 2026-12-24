var a=number("a",0,1000,2);var b=number("b",0.01,100,2);var c=number("c",0,100,2);
if(!isFinite(a+b+c))return bad;
if(c>b)return bad;
if(out==="x")return fmt((3000*a-200000),2);
if(out==="y")return fmt((30*a*b),2);
if(out==="z")return fmt((30*a*c),2);
return bad;
