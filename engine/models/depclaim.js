var a=number("a",1,9999999,0);var b=number("b",0,9999999,0);var c=number("c",0,9999999,0);
if(!isFinite(a+b+c))return bad;
if(c>a+b)return bad;var res=c/(a+b);
if(out==="x")return fmt((100*res),2);
if(out==="y")return fmt((a*res),2);
if(out==="z")return fmt((a*(1-res)),2);
return bad;
