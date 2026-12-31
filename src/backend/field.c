/* Plastic Patrol tactical kernels. Freestanding C, compiled into both
   a Canary-adopted native object and a browser WebAssembly module.
   Numeric domains: board coordinates 0..10,0..6, health 0..31. */
typedef unsigned int u32;
typedef unsigned long long u64;

u32 separation(u32 ax,u32 ay,u32 bx,u32 by) {
  u32 x=ax-bx,y=ay-by;
  return (x*x+y*y) | (((ax>bx?ax-bx:bx-ax)+(ay>by?ay-by:by-ay))<<8);
}
/* A seven-row grid is split into four-row and three-row windows.
   Edge bits from the opposite window enter through carry. */
u64 front(u64 seeds,u64 carry,u64 open) {
  const u64 W=1ull+(1ull<<11)+(1ull<<22)+(1ull<<33);
  return (carry|((seeds&~W)>>1)|((seeds&~(W<<10))<<1)|(seeds>>11)|(seeds<<11)) & open;
}
/* Fire-control mask: bit 0 no action, bit 1 fired, bit 2 invalid target,
   bit 3 range failure, bit 4 obscured, bit 5 lobbed. */
u32 refusals(u32 x) {
  if(x&4)return 1;
  if(x&1)return 2;
  if(x&2)return 3;
  if(x&8)return 4;
  return (x&48)==16?5:0;
}
/* Direct and blast damage, with a specific armored class and specialist ammunition. */
u32 impact(u32 power,u32 flags,u32 special) {
  if(special)return special;
  if(flags&1)return (flags&2)?6:(power>2?power-2:1);
  u32 x=power+((flags>>2)&1);
  if((flags&8)&&x>1)x--;
  return x;
}
u32 wounds(u32 health,u32 points) {return health>points?health-points:0;}
u32 aid(u32 health,u32 ceiling,u32 amount) {
  u32 x=health+amount;return x>ceiling?ceiling:x;
}
/* Direct hit, shock ring and peripheral safety zones, respectively. */
u32 shell(u32 distance,u32 strength) {
  if(distance>2)return 0;
  return distance==0?strength:(strength>3?strength-3:0);
}
/* Bazooka priority rewards occupied clusters and lethal hits. */
u32 threat(u32 current,u32 power,u32 onBook) {
  return power ? (power*8+(current<=power?32:0)+(onBook?11:0)):0;
}
/* Per-soldier attack bookkeeping. */
u32 spend(u32 ap,u32 used,u32 attack) {
  return ((ap?ap-1:0)&3)|(((used|attack)&1)<<2);
}

