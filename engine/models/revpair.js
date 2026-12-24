var a=number("a",0,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",0.01,99999999,2);var d=number("d",1,12,0);var e=number("e",0,12,0);
if(!isFinite(a+b+c+d+e))return bad;
if(e>d)return bad;var x=a*b/(b+c),y=a-x,r=y*e/d;
if(out==="x")return fmt((x),2);
if(out==="y")return fmt((y),2);
if(out==="z")return fmt((x+r),2);
if(out==="u")return fmt((y-r),2);
return bad;
