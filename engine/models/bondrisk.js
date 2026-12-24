var a=number("a",0,99999999,2);var b=number("b",0,30,3);var c=number("c",0,99999999,2);var d=number("d",0,30,3);var e=number("e",-3,3,3);var f=number("f",-3,3,3);
if(!isFinite(a+b+c+d+e+f))return bad;
if(a+c<=0)return bad;var h=a*b+c*d;
if(out==="x")return fmt((h/(a+c)),3);
if(out==="y")return fmt((h/10000),2);
if(out==="z")return fmt((-(a*b*e+c*d*f)/100),2);
return bad;
