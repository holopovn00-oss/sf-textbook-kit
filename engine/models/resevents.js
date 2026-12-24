var a=number("a",1,99999999,2);var b=number("b",1,120,0);var c=number("c",0,99999999,2);var d=number("d",0,120,0);var e=number("e",0,99999999,2);var f=number("f",0,99999999,2);
if(!isFinite(a+b+c+d+e+f))return bad;
if(d>b||c>a)return bad;var r=c*(b-d),s=a*b+e-r;
if(out==="x")return fmt((r),2);
if(out==="y")return fmt((s),2);
if(out==="z")return fmt((Math.max(0,s-f)),2);
return bad;
