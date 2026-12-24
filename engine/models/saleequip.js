var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,99999999,2);var d=number("d",0,99999999,2);
if(!isFinite(a+b+c+d))return bad;
if(d>c)return bad;var u=a-b,v=c-d;
if(out==="x")return fmt((u),2);
if(out==="y")return fmt((v),2);
if(out==="z")return fmt((u-v),2);
return bad;
