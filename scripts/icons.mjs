import { logoSVG } from '../src/logo.js';
import { writeFileSync } from 'fs';
writeFileSync('build/icon.svg', logoSVG({ id: 'a' }).replace('class="logo "', 'width="1024" height="1024"'));
// maskable / adaptive: خلفية كاملة والشعار في المنطقة الآمنة
const inner = logoSVG({ id: 'b', bg: false }).replace(/^<svg[^>]*>/, '').replace('</svg>', '');
const defs = inner.match(/<defs>[\s\S]*?<\/defs>/)[0];
writeFileSync('build/maskable.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 200 200"><defs><linearGradient id="mb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f5a43"/><stop offset="1" stop-color="#062a20"/></linearGradient></defs><rect width="200" height="200" fill="url(#mb)"/><g transform="translate(100 100) scale(.66) translate(-100 -100)">${inner}</g></svg>`);
writeFileSync('build/foreground.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 200 200"><g transform="translate(100 100) scale(.62) translate(-100 -100)">${inner}</g></svg>`);
