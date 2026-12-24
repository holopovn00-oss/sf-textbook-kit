var a=number("a",-90,100,2);var b=number("b",0,10,2);var c=number("c",1,25,0);
if(!isFinite(a+b+c))return bad;
var g=100000*Math.pow(1+a/100,c),h=100000*Math.pow(1+(a-b)/100,c);
if(out==="x")return fmt((g),2);
if(out==="y")return fmt((h),2);
if(out==="z")return fmt((g-h),2);
return bad;
