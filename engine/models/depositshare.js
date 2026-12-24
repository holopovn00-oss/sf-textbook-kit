var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,99999999,2);
if(!isFinite(a+b+c))return bad;
if(a+b+c<=0)return bad;var amt=Math.min(1400,a+b);
if(out==="x")return fmt((amt),2);
if(out==="y")return fmt((a+b-amt),2);
if(out==="z")return fmt((100*amt/(a+b+c)),2);
return bad;
