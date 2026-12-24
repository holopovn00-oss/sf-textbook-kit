var a=number("a",0.01,300,2);var b=number("b",0.01,300,2);var c=number("c",-1,1,3);
if(!isFinite(a+b+c))return bad;
var p=a*b*c,n=a*a+b*b-2*p,h=0.5;if(n>0)h=Math.min(1,Math.max(0,(b*b-p)/n));var u=h*a,v=(1-h)*b;
if(out==="x")return fmt((100*h),2);
if(out==="y")return fmt((100*(1-h)),2);
if(out==="z")return fmt((Math.sqrt(Math.max(0,u*u+v*v+2*u*v*c))),2);
return bad;
