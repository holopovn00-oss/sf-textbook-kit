var a=number("a",0,100,2);var b=number("b",0.01,5,2);var c=number("c",1,60,0);var d=number("d",0.01,5,2);
if(!isFinite(a+b+c+d))return bad;
var p=a/100,m=(b+1)*p-1,j=d/100;
if(out==="x")return fmt((m),2);
if(out==="y")return fmt((m*d),2);
if(out==="z")return fmt((m*c),2);
if(out==="u")return fmt((Math.pow(1+b*j,c*p)*Math.pow(1-j,c*(1-p))),3);
if(out==="v")return fmt((Math.pow(1+m*j,c)),3);
return bad;
