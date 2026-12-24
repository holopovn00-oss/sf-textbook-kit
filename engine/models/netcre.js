var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,99999999,2);var d=number("d",-1000000,99999999,2);var e=number("e",0,999,2);
if(!isFinite(a+b+c+d+e))return bad;
var s=a+b,t=s-c,r=t/d,v=e*d-t;if(d<=0){r=NaN;v=NaN};
if(out==="x")return fmt((s),2);
if(out==="y")return fmt((t),2);
if(out==="z")return fmt((r),2);
if(out==="u")return fmt((v),2);
return bad;
