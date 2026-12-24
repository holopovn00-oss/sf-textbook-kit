var a=number("a",2,1000,0);var b=number("b",0,100,2);
if(!isFinite(a+b))return bad;
if(out==="x")return fmt((10000/(b*b+(100-b)*(100-b)/(a-1))),2);
return bad;
