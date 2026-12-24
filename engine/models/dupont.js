var a=number("a",-100000,100000,3);var b=number("b",0.1,100000,2);var c=number("c",0.1,100000,2);var d=number("d",0.1,100000,2);
if(!isFinite(a+b+c+d))return bad;
if(d>c)return bad;
if(out==="x")return fmt((100*a/b),2);
if(out==="y")return fmt((b/c),3);
if(out==="z")return fmt((c/d),3);
if(out==="u")return fmt((100*a/c),2);
if(out==="v")return fmt((100*a/d),2);
return bad;
