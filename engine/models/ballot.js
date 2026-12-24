q=qty("present",1);
if (out==="major") return fmt(Math.floor(q/2)+1,0);
if (out==="special") return fmt(Math.ceil(q*3/4),0);
return fmt(Math.floor(q/4)+1,0);
