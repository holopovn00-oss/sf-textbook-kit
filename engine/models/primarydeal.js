var a=number("a",0,9999,2);var b=number("b",0,9999,2);var c=number("c",0.01,99999,2);
if(!isFinite(a+b+c))return bad;
if(!a&&!b)return bad;
if(out==="x")return fmt(((a+b)*c/1000),3);
if(out==="y")return fmt((a*c/1000),3);
if(out==="z")return fmt((b*c/1000),3);
return bad;
