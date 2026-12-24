var a=number("a",1,99999999,2);var b=number("b",0,100,2);var c=number("c",0,3660,0);var d=number("d",360,366,0);
if(!isFinite(a+b+c+d))return bad;
if(d!==365&&d!==366&&d!==360)return bad;var p=a*b*c/(100*d);
if(out==="x")return fmt((p),2);
if(out==="y")return fmt((a+p),2);
return bad;
