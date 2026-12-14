// West headland, drawn in the same 320 × 180 pixel space as the rider.
globalThis.island = function island(p) {
  const shade = '#625785', rock = '#92668b', rose = '#ce777c';
  const clay = '#ee946e', sun = '#ffc083', sand = '#ffe09c';
  const deep = '#37637d', teal = '#408880', leaf = '#81b676', lime = '#ced578';
  const red = '#d95363', vermilion = '#fa7355', cream = '#fff1c3', cool = '#cab4bd';
  const shape = (c, ...xy) => p.poly(Array.from({length:xy.length / 2}, (_,i) => xy.slice(i*2,i*2+2)), c);
  const ledges = (c, ...runs) => {
    for (const [x,y,w] of runs) p.rect(x,y,w,1,c);
  };

  // Light strikes the right edges of the terraced rock faces.
  shape(shade, -10,67, 3,67, 10,70, 17,71, 23,75, 37,76, 50,76, 56,80,
    58,86, 63,87, 66,94, 71,96, 74,102, 64,102, 62,104, -10,104);
  shape(rock, -10,71, 8,71, 11,75, 16,76, 22,84, 20,90, 14,91, 9,95,
    10,88, 5,87, 2,80, -10,84);
  shape(rose, 1,70, 9,71, 14,76, 11,80, 6,79, 3,75, -4,74);
  shape(rose, 12,77, 18,77, 22,86, 19,90, 18,85, 14,83);
  shape(clay, 10,73, 16,74, 17,78, 12,76);
  shape(rock, 18,75, 38,77, 42,87, 49,95, 39,95, 30,100, 32,92, 27,90,
    24,97, 18,97, 23,91, 24,84);
  shape(rose, 21,77, 36,77, 37,83, 41,86, 42,90, 37,93, 31,88, 28,82, 25,87);
  shape(clay, 26,78, 37,78, 34,81, 36,87, 32,85, 31,81);
  shape(shade, 37,81, 45,83, 50,98, 41,101, 45,96, 40,89);
  shape(rock, 38,77, 54,78, 59,88, 60,95, 66,101, 55,100, 49,95, 45,85, 40,84);
  shape(rose, 43,77, 53,77, 58,82, 57,89, 61,94, 57,97, 53,94, 50,86, 47,89);
  shape(clay, 45,78, 55,79, 58,86, 54,87, 54,92, 51,84, 48,83);
  shape(sun, 49,78, 54,78, 57,83, 55,85, 53,81, 49,81);
  shape(rose, 57,89, 63,88, 67,96, 71,97, 73,101, 66,101, 61,96);
  shape(clay, 60,89, 64,89, 66,95, 71,97, 72,100, 67,99, 64,96);
  ledges(sun, [12,75,4],[27,79,5],[34,83,2],[49,84,2],[55,86,3],
    [61,89,3],[64,92,2],[66,96,3],[70,98,2]);
  ledges(shade, [3,83,3],[6,89,6],[16,88,2],[26,91,4],[35,95,5],[48,92,2],[52,96,3]);
  ledges(rose, [2,80,3],[7,86,2],[16,93,4],[21,94,2],[35,90,2],[44,88,3],[51,93,2]);

  function foliage(x,y,r) {
    p.oval(x,y,r,Math.ceil(r*.56),deep);
    p.oval(x+1,y-1,r-1,Math.ceil(r*.5),teal);
    p.rect(x,y-Math.ceil(r*.5)-1,r-1,2,leaf);
    p.rect(x+r-2,y-1,2,1,lime);
  }
  for (const bush of [[-5,68,7],[3,68,6],[10,71,5],[16,72,4],[20,74,4],
      [24,75,4],[29,75,4],[49,76,5],[54,78,3],[59,87,4],[62,88,3],
      [11,89,5],[17,91,3],[32,95,4],[37,94,3]]) foliage(...bush);

  function palm(x,y,height,lean,size) {
    const cx=x+lean, cy=y-height;
    const mx=x+Math.round(lean*.26), my=y-Math.round(height*.45);
    for (let i=0;i<=1;i++) {
      p.line(x+i,y,mx+i,my,shade);
      p.line(mx+i,my,cx+i,cy,shade);
    }
    p.line(mx+1,my,cx+1,cy,clay);
    ledges(rock,[x,y-2,2],[mx,my,2]);
    const frond = (c, ...xy) => p.poly(Array.from({length:xy.length/2},(_,i)=>
      [cx+Math.round(xy[2*i]*size), cy+Math.round(xy[2*i+1]*size)]),c);
    frond(deep, 0,1, -4,-1, -8,-1, -11,2, -7,1, -8,3, -4,1);
    frond(teal, 0,0, -3,-4, -6,-5, -9,-4, -6,-3, -4,-1);
    frond(teal, 0,0, 2,-4, 5,-5, 8,-4, 5,-3, 4,-1, 3,-2);
    frond(deep, 0,0, -3,1, -6,5, -6,7, -3,4, -3,5, 0,2);
    frond(deep, 0,1, 3,1, 6,3, 7,7, 4,4, 4,5, 2,3);
    frond(teal, 0,0, 5,-2, 9,0, 11,3, 7,1, 8,3, 4,1, 4,2);
    frond(leaf, 0,0, 4,-2, 8,-1, 5,-1);
    frond(leaf, -1,-1, -4,-4, -6,-4, -3,-2);
    p.dot(cx+1,cy+1,rose);
  }
  palm(3,68,15,6,1);
  palm(15,73,11,4,.71);
  palm(-6,68,19,4,.78);

  // Keeper's cottage and tower share a sunlit foundation.
  p.rect(24,75,28,3,rock);
  p.rect(25,75,27,2,sun);
  p.rect(26,70,12,6,cool);
  shape(cream, 31,71, 34,68, 37,71, 37,75, 31,75);
  shape(shade, 24,71, 28,67, 34,67, 38,71, 35,71, 34,70, 31,72, 24,72);
  shape(red, 24,71, 28,67, 34,67, 30,71);
  p.line(29,67,34,67,vermilion);
  p.line(34,67,38,71,vermilion);
  p.rect(27,73,2,2,shade);
  p.rect(33,72,2,4,rock);
  p.rect(28,65,2,3,rock);
  p.dot(29,65,sun);
  for (let y=59;y<=76;y++) {
    const w=y<64?2:y<71?3:4;
    const stripe=(y>=62 && y<=65)||(y>=70 && y<=73);
    p.rect(40-w-1,y,w*2+2,1,stripe?rock:cool);
    p.rect(40-w+1,y,w*2-1,1,stripe?red:cream);
    p.dot(40+w,y,stripe?vermilion:'#fffbd9');
  }
  p.rect(40,67,1,2,shade);
  p.rect(39,74,2,3,rock);
  p.rect(37,53,7,5,shade);
  p.rect(38,54,5,3,sun);
  p.rect(40,54,2,3,'#ffffde');
  p.line(40,48,40,51,shade);
  p.rect(39,50,3,1,rock);
  p.rect(38,51,5,1,red);
  p.rect(37,52,7,1,red);
  p.rect(36,53,9,1,shade);
  p.rect(41,51,2,1,sun);
  p.rect(35,58,11,2,shade);
  p.rect(38,58,8,1,rock);
  p.rect(35,56,1,2,shade);
  p.rect(45,56,1,2,shade);
  p.rect(37,60,7,1,rock);
  ledges(sand,[35,77,13],[45,75,4],[49,77,3]);
  for(const bush of [[19,76,5],[26,77,4],[31,78,3],[48,77,3],[52,78,3]]) foliage(...bush);

  shape(shade, 49,102, 52,99, 56,99, 59,102);
  shape(rock, 71,102, 75,98, 78,99, 80,102);
  ledges(clay,[54,99,2],[75,98,2],[77,99,2]);
  ledges('#9adae1',[0,103,17],[20,104,9],[26,103,12],[40,104,11],
    [53,103,12],[66,102,15],[73,103,4]);
  ledges(cream,[4,103,6],[21,103,4],[37,104,6],[52,103,4],[61,102,4],
    [67,102,5],[76,102,3],[80,103,2],[57,105,3]);
};
