var a=number("a",0.01,99999999,2);var b=number("b",0.01,500,2);var c=number("c",0,99999999,2);var d=number("d",0,366,0);var e=number("e",1,366,0);
if(!isFinite(a+b+c+d+e))return bad;
if(d>e)return bad;
if(out==="x")return fmt((a*b/100+c*d/e),2);
return bad;
