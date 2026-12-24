var a=number("a",0,100,2);var b=number("b",-100,500,2);var c=number("c",0,100,2);var d=number("d",-100,500,2);var e=number("e",0,100,2);var f=number("f",-100,500,2);
if(!isFinite(a+b+c+d+e+f))return bad;
if(Math.abs(a+c+e-100)>1e-6)return bad;var mu=(a*b+c*d+e*f)/100,s2=a*Math.pow(b-mu,2)+c*Math.pow(d-mu,2)+e*Math.pow(f-mu,2),prob=0;if(b<0)prob+=a;if(d<0)prob+=c;if(f<0)prob+=e;
if(out==="x")return fmt((mu),2);
if(out==="y")return fmt((Math.sqrt(s2/100)),2);
if(out==="z")return fmt((prob),2);
return bad;
