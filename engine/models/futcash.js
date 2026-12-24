var a=number("a",-999999,99999999,2);var b=number("b",-999999,99999999,2);var c=number("c",0.01,99999999,2);var d=number("d",1,99999,0);
if(!isFinite(a+b+c+d))return bad;
if(out==="x")return fmt(((b-a)*c*d),2);
if(out==="y")return fmt(((a-b)*c*d),2);
return bad;
