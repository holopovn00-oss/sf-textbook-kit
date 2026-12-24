var a=number("a",-50,200,2);var b=number("b",-10,10,3);var c=number("c",0,100,2);var d=number("d",-50,100,2);
if(!isFinite(a+b+c+d))return bad;
if(out==="x")return fmt((a+b*c),2);
if(out==="y")return fmt((a+b*c+d),2);
return bad;
