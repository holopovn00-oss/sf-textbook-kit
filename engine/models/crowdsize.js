var a=number("a",1,100000000,2);var b=number("b",1,100000,0);var c=number("c",0,100,2);
if(!isFinite(a+b+c))return bad;
if(a<b/100)return bad;
if(out==="x")return fmt((a/b),2);
if(out==="y")return fmt((a*(100-c)/(100*b)),2);
if(out==="z")return fmt(((100-c)/b),3);
return bad;
