/* Galaxy shapes and patterns. Each formula is written once, in the small part of
   the language that GLSL and JavaScript share, and used by both: the far view
   draws it per pixel, and the fly-in scatters its stars by it.
   x, y, r, a: place on the disc. n: arms or points. w: winding. k: 0 to 1. t: time. */
window.Galaxies = (() => {
  const SHAPES = [
    "fade(r,3.1)*(.16+2.*arm(r,a,n,w,2.+k*3.))",                                                    // spiral
    "fade(r,2.6)*(.35+1.1*arm(r,a,n+2.,w,1.2))",                                                    // soft, many arms
    "fade(r,2.8)*(.12+2.2*arm(r,a+w*log(.36),2.,w,2.4)*smoothstep(.22,.36,r))+near(y,14.)*smoothstep(.4,.26,abs(x))*.75", // barred
    "fade(r,4.6)*1.5",                                                                              // elliptical
    "near(r-.62,6.)*.9+fade(r,4.)*.35",                                                             // ring
    "fade(r,2.2)*smoothstep(.35,.75,wave(x*7.+w*3.)*wave(y*6.-w*2.)+.35*wave((x+y)*11.))*2.",       // ragged
    "(.12+pow(wave(r*6.283*(n+1.)),3.))*fade(r,1.5)*1.2",                                           // rings in rings
    "near(r-.72,9.)+near(r-.16,9.)*.8+.8*pow(wave(a*(n+3.)+r*w*.8),6.)*smoothstep(.1,.25,r)*smoothstep(.75,.6,r)", // wheel
    "fade(r,1.2)*smoothstep(.12,0.,r-petal(a,n))*(.35+near(r-petal(a,n)+.04,9.))*1.3",              // flower
    "fade(r,1.8)*pow(abs(cos(a)),3.+k*5.)*(.6+.8*wave(r*24.))*1.6",                                 // butterfly
    "near((r*r*r*r-.72*(x*x-y*y))/(r*1.6+.05),9.)+fade(r,8.)*.5",                                   // infinity
    "smoothstep(.85,.7,r)*smoothstep(.6,.78,sqrt((x-.35)*(x-.35)+y*y))*1.1",                        // crescent
    "smoothstep(.02,-.02,heart(x,y))*(.35+.9*smoothstep(-.35,0.,heart(x,y)))",                                    // heart
    "(.15+pow(wave(poly(r,a+w*r,n+2.)*22.),4.))*fade(r,1.4)*1.4",                                   // twisted polygons
    "swirl(x-.42,y-.12,w)+swirl(x+.42,y+.12,-w)*.9+near(y-.28*x,9.)*fade(r,2.)*.6",                 // two colliding
    "smoothstep(.42,.2,sqrt((x+.42)*(x+.42)+y*y))*.9+smoothstep(-.4,-.2,x)*smoothstep(1.,0.,x)*smoothstep(.42,.3,abs(y))*pow(wave(y*26.+2.*sin(x*7.+w)),2.)*.9", // jellyfish
    "near(y-.3*sin(x*(4.+n)),7.)*smoothstep(1.,.75,abs(x))*1.1",                                    // snake
    "(near(y-.3*sin(x*7.),13.)+near(y+.3*sin(x*7.),13.)+.5*pow(wave(x*42.),8.)*step(abs(y),abs(.3*sin(x*7.))))*smoothstep(1.,.8,abs(x))", // double helix
    "fade(r,1.9)*(pow(abs(cos(a*(n+2.)*.5)),14.)*2.2+.12)",                                         // starburst
    "fade(r,1.5)*smoothstep(0.,-1.2,cos(x*20.)+cos(x*10.+y*17.3)+cos(x*10.-y*17.3))*1.7+fade(r,6.)*.5", // honeycomb
    "near(abs(y)-.5*(1.-x*x),11.)*smoothstep(1.02,.9,abs(x))+near(r-.26,14.)+fade(r,9.)*.8",        // eye
    "pow(wave(r*25.13),3.)*smoothstep(.35,.5,wave(a*(1.+floor(k*2.9))+floor(r*4.+.5)*(w+1.7)))*fade(r,.9)*1.2+fade(r,8.)*.6", // broken arcs
    "near(orbit(x,y,0.),9.)+near(orbit(x,y,1.047),9.)+near(orbit(x,y,2.094),9.)+fade(r,9.)*.8"      // atom
  ];
  const PATTERNS = [
    "1.",                                               // clouds (the far view adds its own noise)
    "1.",                                               // smooth
    ".25+1.9*wave(r*40.)*wave(a*14.)",                  // beads
    ".35+1.2*wave(r*34.-t*1.5)",                        // ripples, moving outwards
    "1.1-pow(wave(a*2.-5.*log(r+.1)+1.),5.)",           // dark dust lanes
    ".3+1.2*step(0.,sin(x*24.)*sin(y*24.))",            // mosaic
    ".3+1.5*pow(wave(a*23.),2.)",                       // rays
    ".35+1.2*wave((x+y*.4)*38.)"                        // stripes
  ];
  const HELPERS = [ // name, arguments, result
    ["wave", "v", ".5+.5*cos(v)"],
    ["fade", "r,s", "exp(-r*s)"],
    ["near", "d,s", "exp(-d*d*s*s)"],
    ["arm", "r,a,n,w,s", "pow(wave(n*(a-w*log(r+.06))),s)"],
    ["petal", "a,n", ".28+.5*pow(abs(cos(a*(n+2.)*.5)),.7)"],
    ["heartof", "x,y", "pow(abs(x*x+y*y-1.),3.)*sign(x*x+y*y-1.)-x*x*y*y*y"],
    ["heart", "x,y", "heartof(x*1.6,y*1.6+.12)"],
    ["poly", "r,a,m", "r*cos(mod(a,6.28318/m)-3.14159/m)"],
    ["swirl", "x,y,w", "fade(sqrt(x*x+y*y),5.5)*(.2+2.*arm(sqrt(x*x+y*y)*2.,atan(y,x+.0001),2.,w,2.4))"],
    ["tilted", "u,v", "sqrt(u*u+v*v*8.)-.85"],
    ["orbit", "x,y,t", "tilted(x*cos(t)+y*sin(t),y*cos(t)-x*sin(t))"]
  ];

  const typed = (args) => args.split(",").map((v) => "float " + v).join(",");
  const chain = (list) => list.map((e, i) => (i < list.length - 1 ? `if(s<${i}.5)` : "") + `return ${e};`).join("\n ");
  const GLSL = HELPERS.map(([name, args, e]) => `float ${name}(${typed(args)}){return ${e};}`).join("\n") +
    `\nfloat shapeOf(float s,${typed("x,y,r,a,n,w,k")}){\n ${chain(SHAPES)}}\nfloat patternOf(float s,${typed("x,y,r,a,t")}){\n ${chain(PATTERNS)}}\n`;

  const JS = "const {sin,cos,exp,log,pow,abs,floor,sqrt,sign}=Math,atan=Math.atan2,mod=(a,b)=>a-b*floor(a/b),step=(e,v)=>v<e?0:1,smoothstep=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};" +
    HELPERS.map(([name, args, e]) => `const ${name}=(${args})=>${e};`).join("");
  const run = (list, args) => new Function(JS + `return [${list.map((e) => `(${args})=>${e}`).join(",")}]`)();
  const shapes = run(SHAPES, "x,y,r,a,n,w,k"), patterns = run(PATTERNS, "x,y,r,a,t");

  /* One star's place on the disc: [x, y, height]. Tries spots until one is bright enough. */
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  function place(g) {
    const luck = Math.random();
    if (luck < .13 * g.core) { // the middle
      const b = Math.random() ** 2 * .2, z = Math.random() * 2 - 1, q = Math.sqrt(1 - z * z), a = Math.random() * 6.283, off = g.extra === 4 ? (Math.random() < .5 ? .17 : -.17) : 0;
      return [Math.cos(a) * b * q + off, Math.sin(a) * b * q, b * z * .8];
    }
    if (luck > .9) {
      const a = Math.random() * 6.283;
      if (g.extra === 1) { const far = Math.random() ** 1.5; return [gauss() * .05 * (.3 + far), gauss() * .05 * (.3 + far), (Math.random() < .5 ? -1 : 1) * far * 1.1]; }
      if (g.extra === 2) { const r = .95 + gauss() * .03; return [Math.cos(a) * r, Math.sin(a) * r, gauss() * .02]; }
      if (g.extra === 3) { const m = Math.floor(Math.random() * 3) * 2.2 + g.turn * 6.283; return [Math.cos(m) * .84 + gauss() * .07, Math.sin(m) * .84 + gauss() * .07, gauss() * .06]; }
      if (g.extra === 7) { const z = Math.random() * 2 - 1, q = Math.sqrt(1 - z * z) * .9; return [Math.cos(a) * q, Math.sin(a) * q, z * .9]; }
    }
    let x = 0, y = 0, r = 0;
    for (let i = 0; i < 60; i++) {
      const a = Math.random() * 6.283 - 3.1416;
      r = Math.random() ** .75; // leans inwards, where most of the light is
      x = Math.cos(a) * r;
      y = Math.sin(a) * r;
      if (Math.random() * 1.1 * Math.max(.35, r ** .67) < shapes[g.shape](x, y, r, a, g.arms, g.wind, g.k) * patterns[g.pattern](x, y, r, a, 0) * r ** .67) break;
    }
    const h = g.shape === 3 ? gauss() * .55 * Math.sqrt(Math.max(0, 1 - r)) * (.3 + r) : gauss() * .035 * (1.3 - r);
    return [x, y, h];
  }
  return { GLSL, place, SHAPES: SHAPES.length, PATTERNS: PATTERNS.length };
})();
