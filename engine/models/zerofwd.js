var a=number("a",1,10,0);var b=number("b",2,10,0);var c=number("c",-30,50,3);var d=number("d",-30,50,3);
if(!isFinite(a+b+c+d))return bad;
if(a>=b)return bad;var m=Math.pow(1+d/100,b)/Math.pow(1+c/100,a);
if(out==="x")return fmt((100*(m-1)),3);
if(out==="y")return fmt((100*(Math.pow(m,1/(b-a))-1)),3);
return bad;
