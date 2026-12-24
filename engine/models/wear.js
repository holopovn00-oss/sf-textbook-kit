var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",1,80,0);var d=number("d",0,80,0);
if(!isFinite(a+b+c+d))return bad;
if(d>c||b>a)return bad;var p=(a-b)/c;
if(out==="x")return fmt((p),2);
if(out==="y")return fmt((p*d),2);
if(out==="z")return fmt((a-p*d),2);
return bad;
