import sharp from 'sharp';
import { writing, seriesName } from '../../library';
import { pen, outline } from '../../signature';

export async function getStaticPaths() {
  return (await writing()).map(post => ({params: {slug:post.id}, props:{post}}));
}

function escape(s: string) {
  return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}

// Use the renderer's own shaping for mixed Latin/CJK line breaks.
export async function GET({props:{post}}) {
  const {title, date, part} = post.data;
  const label = part ? seriesName(post) + '   /   ' + String(part).padStart(2,'0') : 'Field notes';
  const signature = pen.map(([d],i) =>
    '<path d="' + outline(d) + '" fill="' + (i===pen.length-1?'#bf4927':'#171716') + '"/>').join('');
  const backdrop = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <rect width="1200" height="630" fill="#faf9f6"/>
    <g transform="translate(76 54) scale(.85)">${signature}</g>
    <g stroke="#e8e6df" stroke-width="2" fill="none" transform="translate(1010 355) rotate(-40)">
      <ellipse rx="333" ry="120"/><ellipse rx="333" ry="120" transform="rotate(55)"/>
      <circle r="216"/>
    </g>
    <circle cx="1010" cy="139" r="7" fill="#bf4927"/>
    <g fill="#575754" font-family="Noto Sans CJK SC, PingFang SC, sans-serif" font-size="25">
      <text x="80" y="565">${escape(label)}</text>
      <text x="1120" y="565" text-anchor="end">${date.toISOString().slice(0,10)}</text>
    </g>
  </svg>`);
  const input = await sharp({text:{
    text: '<span foreground="#191918">' + escape(title) + '</span>',
    font: 'Noto Serif CJK SC, Songti SC, serif Bold 68', width: 1020, height: 302,
    wrap: 'word-char', rgba:true, spacing:12,
  }}).png().toBuffer({resolveWithObject:true});
  const png = await sharp(backdrop).composite([{input:input.data,left:80,top:Math.round(317-input.info.height/2)}]).png().toBuffer();
  return new Response(png, {headers:{'Content-Type':'image/png'}});
}
