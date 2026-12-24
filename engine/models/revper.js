var a=number("a",0,99999999,2);var b=number("b",1,12,0);var c=number("c",0,12,0);
if(!isFinite(a+b+c))return bad;
if(c>b)return bad;var q=a/b;
if(out==="x")return fmt((q),2);
if(out==="y")return fmt((a*c/b),2);
if(out==="z")return fmt((a*(b-c)/b),2);
return bad;
