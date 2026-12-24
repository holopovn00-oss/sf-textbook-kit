var a=number("a",0.01,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",1,36500,0);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((100*(b/a-1)),2);
if(out==="y")return fmt((100*(b/a-1)*365/c),2);
if(out==="z")return fmt((100*(Math.pow(b/a,365/c)-1)),2);
return bad;
