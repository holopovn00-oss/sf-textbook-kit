var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0.01,99999999,2);
if(!isFinite(a+b+c))return bad;
if(b>a)return bad;;
if(out==="x")return fmt((a-c),2);
if(out==="y")return fmt((a/c),2);
if(out==="z")return fmt(((a-b)/c),2);
return bad;
