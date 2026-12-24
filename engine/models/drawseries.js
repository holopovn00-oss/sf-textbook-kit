var a=number("a",0.01,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",0.01,99999999,2);var d=number("d",0.01,99999999,2);
if(!isFinite(a+b+c+d))return bad;
var p=Math.max(a,b),g=Math.max(p,c),h=Math.max(g,d),l=Math.min(1,b/a,c/p,d/g);
if(out==="x")return fmt((h),2);
if(out==="y")return fmt((100*(1-d/h)),2);
if(out==="z")return fmt((100*(1-l)),2);
if(out==="u")return fmt((100*(h/d-1)),2);
if(out==="v")return fmt((100*(d/a-1)),2);
return bad;
