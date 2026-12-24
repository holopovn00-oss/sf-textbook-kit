var a=number("a",0.01,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0.01,99999999,2);var d=number("d",0,99999999,2);
if(!isFinite(a+b+c+d))return bad;
if(b>=a)return bad;var s=(a-b)*1000/c;
if(out==="x")return fmt((s),2);
if(out==="y")return fmt((100*(d/s-1)),2);
return bad;
