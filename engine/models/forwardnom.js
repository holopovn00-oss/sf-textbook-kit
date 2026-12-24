var a=number("a",-50,100,3);var b=number("b",-50,100,3);var c=number("c",1,12,0);
if(!isFinite(a+b+c))return bad;
if(c!==1&&c!==2&&c!==4&&c!==12)return bad;var u=1+a/(100*c),v=1+b/(100*c),f=v*v/u;
if(out==="x")return fmt((f*100-100),3);
if(out==="y")return fmt((100*c*(f-1)),3);
if(out==="z")return fmt((100*(Math.pow(f,c)-1)),3);
return bad;
