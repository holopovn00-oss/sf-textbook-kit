var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",-99.99,250,2);var d=number("d",0,250,2);var e=number("e",0,99.99,2);
if(!isFinite(a+b+c+d+e))return bad;
var z=a+b;if(z<=0)return bad;var w=b/z,k=c*(1-w)+d*w,s=w*d*e/100;
if(out==="x")return fmt((100*w),2);
if(out==="y")return fmt((k),2);
if(out==="z")return fmt((s),2);
if(out==="u")return fmt((k-s),2);
return bad;
