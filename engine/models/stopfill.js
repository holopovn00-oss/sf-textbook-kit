var a=number("a",0.01,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",0.01,99999999,2);var d=number("d",1,1000000,0);
if(!isFinite(a+b+c+d))return bad;
if(b>=a)return bad;
if(out==="x")return fmt(((b-a)*d),2);
if(out==="y")return fmt(((c-a)*d),2);
if(out==="z")return fmt((c-b),2);
if(out==="u")return fmt(((c-b)*d),2);
if(out==="v")return fmt((100*(c/a-1)),2);
return bad;
